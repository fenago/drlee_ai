import { NextRequest, NextResponse } from "next/server";
import { fail, staffOnly } from "@/lib/adminAuth";
import { googleEmail, googlePass } from "@/lib/googlePass";
import type { Search, SearchSide } from "@/lib/admin";

export const dynamic = "force-dynamic";

const DAYS = [7, 28, 90];
const SITE = "https://drlee.ai/"; // written exactly as it was added in both Search Console and Bing
const TIMEOUT = 8500;

/** Both count days in Pacific time. */
const pacific = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
/** The last n days as 2026-12-22, oldest first. */
const lastDays = (n: number) => {
  const today = Date.parse(pacific(new Date()));
  return Array.from({ length: n }, (_, i) => new Date(today - (n - 1 - i) * 864e5).toISOString().slice(0, 10));
};
const label = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
/** Page addresses are easier to read without the site in front. */
const short = (u: string) => u.replace(/^https?:\/\/(www\.)?drlee\.ai/i, "") || "/";

// ---- Google Search Console

interface Row {
  keys?: string[];
  clicks: number;
  impressions: number;
  position: number;
}

async function google(days: number): Promise<SearchSide> {
  let pass: Awaited<ReturnType<typeof googlePass>>;
  try {
    pass = await googlePass("https://www.googleapis.com/auth/webmasters.readonly");
  } catch (e) {
    // JSON.parse can quote the key back in its message, so only Google's own short answer is ever logged.
    console.error("search console:", e instanceof Error && /^\d{3} /.test(e.message) ? e.message : "the saved key couldn't be used");
    return { state: "error", text: "Google didn't accept the site's saved key. Check GOOGLE_SERVICE_ACCOUNT in Netlify." };
  }
  if (!pass) return { state: "key" };
  const ask = async <T>(path: string, body?: object): Promise<T> => {
    const r = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}/${path}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${pass!.value}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const out = await r.json().catch((): null => null);
    if (!r.ok) throw Object.assign(new Error(`${r.status} ${String(out?.error?.message ?? "").slice(0, 200)}`), { status: r.status });
    return out;
  };
  const range = lastDays(days);
  const rows = (dimensions: string[], rowLimit = 10) => ask<{ rows?: Row[] }>("searchAnalytics/query", { startDate: range[0], endDate: range[days - 1], dimensions, rowLimit }).then((x) => x.rows ?? []);
  try {
    const [all, daily, queries, pages, maps] = await Promise.all([
      rows([], 1),
      rows(["date"], days),
      rows(["query"]),
      rows(["page"]),
      ask<{ sitemap?: { path: string; lastDownloaded?: string; isPending?: boolean; errors?: string; warnings?: string; contents?: { submitted?: string }[] }[] }>("sitemaps"),
    ]);
    const seen = new Map(daily.map((r) => [r.keys![0], r]));
    return {
      state: "ready",
      clicks: all[0]?.clicks ?? 0,
      shown: all[0]?.impressions ?? 0,
      place: all[0]?.position ?? null,
      daily: range.map((d) => [label(d), seen.get(d)?.clicks ?? 0, seen.get(d)?.impressions ?? 0]),
      queries: queries.map((r) => [r.keys![0], r.clicks, r.impressions]),
      pages: pages.map((r) => [short(r.keys![0]), r.clicks, r.impressions]),
      sitemaps: (maps.sitemap ?? []).map((m) => ({
        url: m.path,
        status: m.isPending ? "Waiting" : Number(m.errors) ? "Has errors" : Number(m.warnings) ? "Has warnings" : "Good",
        read: m.lastDownloaded ?? null,
        pages: (m.contents ?? []).reduce((n, c) => n + Number(c.submitted ?? 0), 0),
      })),
    };
  } catch (e) {
    const said = e instanceof Error ? e.message : String(e);
    console.error("search console:", said);
    if (/has not been used|is disabled/i.test(said)) return { state: "off" };
    if ((e as { status?: number }).status === 403) return { state: "access", email: googleEmail() ?? "" };
    return { state: "error", text: "Google Search Console didn't answer. Please try again." };
  }
}

// ---- Bing Webmaster Tools

interface Stat {
  Date: string;
  Clicks: number;
  Impressions: number;
  Query?: string;
  AvgImpressionPosition?: number;
}
/** Bing writes dates like /Date(1316156400000-0700)/. The first number is the exact moment. */
const bingTime = (t: string) => Number(t.match(/-?\d+/)?.[0] ?? 0);

async function bing(days: number): Promise<SearchSide> {
  const key = process.env.BING_WEBMASTER_KEY?.trim();
  if (!key) return { state: "key" };
  const ask = async <T>(what: string): Promise<T[]> => {
    const r = await fetch(`https://ssl.bing.com/webmaster/api.svc/json/${what}?${new URLSearchParams({ siteUrl: SITE, apikey: key })}`, { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT) });
    const out = await r.json().catch((): null => null);
    if (!r.ok || !out) throw Object.assign(new Error(`${what} ${r.status} ${String(out?.Message ?? "").slice(0, 200)}`), { code: out?.ErrorCode });
    return out.d ?? [];
  };
  try {
    const [traffic, queries, pages, feeds] = await Promise.all([
      ask<Stat>("GetRankAndTrafficStats"),
      ask<Stat>("GetQueryStats"),
      ask<Stat>("GetPageStats"),
      ask<{ Url: string; Status: string; LastCrawled: string; UrlCount: number }>("GetFeeds"),
    ]);
    const range = lastDays(days);
    const inside = (x: Stat) => pacific(new Date(bingTime(x.Date))) >= range[0];
    const seen = new Map<string, [number, number]>();
    traffic.forEach((x) => seen.set(pacific(new Date(bingTime(x.Date))), [x.Clicks, x.Impressions]));
    const daily = range.map((d): [string, number, number] => [label(d), ...(seen.get(d) ?? ([0, 0] as [number, number]))]);
    // Bing hands back one line per week for each search and page, so add them up.
    const top = (list: Stat[], name: (s: string) => string) => {
      const sums = new Map<string, [number, number]>();
      list.filter(inside).forEach((x) => {
        const k = name(x.Query ?? "");
        const was = sums.get(k) ?? [0, 0];
        sums.set(k, [was[0] + x.Clicks, was[1] + x.Impressions]);
      });
      return Array.from(sums, ([k, v]): [string, number, number] => [k, ...v]).sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, 10);
    };
    const placed = queries.filter((x) => inside(x) && x.Impressions > 0 && (x.AvgImpressionPosition ?? 0) > 0);
    const weight = placed.reduce((n, x) => n + x.Impressions, 0);
    return {
      state: "ready",
      clicks: daily.reduce((n, d) => n + d[1], 0),
      shown: daily.reduce((n, d) => n + d[2], 0),
      place: weight ? placed.reduce((n, x) => n + x.AvgImpressionPosition! * x.Impressions, 0) / weight : null,
      daily,
      queries: top(queries, (q) => q),
      pages: top(pages, short),
      sitemaps: feeds.map((f) => ({ url: f.Url, status: f.Status === "Success" ? "Good" : f.Status || "Waiting", read: bingTime(f.LastCrawled) > 0 ? new Date(bingTime(f.LastCrawled)).toISOString() : null, pages: f.UrlCount })),
    };
  } catch (e) {
    const { message, code } = e as { message?: string; code?: number };
    console.error("bing:", message);
    return { state: "error", text: code === 3 || /InvalidApiKey/i.test(message ?? "") ? "Bing didn't accept the key. Check BING_WEBMASTER_KEY in Netlify." : /NotAuthorized/i.test(message ?? "") ? "That Bing key belongs to an account that doesn't have drlee.ai in it." : "Bing didn't answer. Please try again." };
  }
}

// How people find the site in Google and Bing. One can fail without taking the other down. Both keys stay on the server.
export async function GET(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  const days = Number(req.nextUrl.searchParams.get("days"));
  if (!DAYS.includes(days)) return fail(400, "Pick 7, 28 or 90 days.");
  const [g, b] = await Promise.all([google(days), bing(days)]);
  const out: Search = { google: g, bing: b };
  return NextResponse.json(out);
}

/** Turns what someone typed into full addresses on this site, or null if one isn't ours. */
const ours = (list: string[]) => {
  const urls = list.map((x) => {
    try {
      const u = new URL(x.trim(), SITE);
      return u.origin === new URL(SITE).origin && !/^\/(admin|api)(\/|$)/.test(u.pathname) ? u.origin + u.pathname : null;
    } catch {
      return null;
    }
  });
  return urls.includes(null) ? null : Array.from(new Set(urls as string[]));
};

// Asks Bing to come and read some pages. Google has no way to do this from here, only by hand in Search Console.
export async function POST(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  if (me.role === "manager") return fail(403, "Only an admin can send pages to Bing.");
  const b = await req.json().catch((): null => null);
  const typed: string[] = (Array.isArray(b?.pages) ? b.pages : []).filter((x: unknown) => typeof x === "string" && x.trim());
  if (!typed.length || typed.length > 100) return fail(400, "Add between 1 and 100 pages, one on each line.");
  const urls = ours(typed);
  if (!urls) return fail(400, "Every page has to be a public page on drlee.ai.");
  const key = process.env.BING_WEBMASTER_KEY?.trim();
  if (!key) return fail(503, "Bing isn't connected here.");
  try {
    const r = await fetch(`https://ssl.bing.com/webmaster/api.svc/json/SubmitUrlbatch?${new URLSearchParams({ apikey: key })}`, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ siteUrl: SITE, urlList: urls }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const out = await r.json().catch((): null => null);
    if (!r.ok || out?.ErrorCode) {
      console.error("bing submit:", r.status, String(out?.Message ?? "").slice(0, 200));
      return fail(502, /quota/i.test(out?.Message ?? "") ? "Bing's limit for today is used up. Try again tomorrow." : "Bing didn't take the pages. Please try again.");
    }
  } catch (e) {
    console.error("bing submit:", e instanceof Error ? e.name : "failed");
    return fail(502, "Bing didn't answer. Please try again.");
  }
  await me.log("Sent pages to Bing", urls.map(short).join(", ").slice(0, 500));
  return NextResponse.json({ sent: urls.length });
}
