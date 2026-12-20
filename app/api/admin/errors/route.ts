import { NextRequest, NextResponse } from "next/server";
import { asCaller, fail, staffOnly } from "@/lib/adminAuth";
import type { Errors } from "@/lib/admin";

export const dynamic = "force-dynamic";

const DAYS = [7, 28, 90];

interface Issue {
  id: string;
  title: string;
  culprit: string;
  count: string;
  userCount: number;
  firstSeen: string;
  lastSeen: string;
  permalink: string;
}

// Reads what broke from Sentry. The key stays on the server, and only this site's own project is ever asked for.
export async function GET(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  const days = Number(req.nextUrl.searchParams.get("days"));
  if (!DAYS.includes(days)) return fail(400, "Pick 7, 28 or 90 days.");
  const r = await asCaller(req, "admin_settings").catch((): null => null);
  const s: Record<string, string> | null = r?.ok ? await r.json() : null;
  if (!s) return fail(502, "Couldn't load your settings. Please try again.");
  const key = process.env.SENTRY_TOKEN?.trim();
  if (!key || !s.sentry_dsn || !s.sentry_org) return NextResponse.json({ ready: false });

  const project = new URL(s.sentry_dsn).pathname.slice(1);
  const region = s.sentry_dsn.includes(".de.sentry.io") ? "de" : "us";
  const ask = async <T>(path: string, q: Record<string, string>): Promise<T> => {
    const x = await fetch(`https://${region}.sentry.io/api/0/organizations/${s.sentry_org}/${path}/?${new URLSearchParams({ project, statsPeriod: `${days}d`, ...q })}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8500),
    });
    if (!x.ok) throw Object.assign(new Error(`${path} ${x.status} ${(await x.text()).slice(0, 200)}`), { status: x.status });
    return x.json();
  };
  // The extra charts can fail on their own without taking the page down.
  const extra = <T>(go: Promise<T>, none: T) =>
    go.catch((e): T => {
      console.error("sentry:", e instanceof Error ? e.message : e);
      return none;
    });
  try {
    const [issues, counts, browsers] = await Promise.all([
      ask<Issue[]>("issues", { query: "is:unresolved", sort: "freq", limit: "50" }),
      extra(ask<{ intervals: string[]; groups: { series: Record<string, number[]> }[] }>("stats_v2", { field: "sum(quantity)", groupBy: "outcome", outcome: "accepted", category: "error", interval: "1d" }), { intervals: [], groups: [] }),
      extra(ask<{ value: string; name?: string; count: number }[]>("tags/browser.name/values", {}), []),
    ]);
    const seen = new Map(counts.intervals.map((t, i) => [t.slice(0, 10), counts.groups.reduce((n, g) => n + (g.series["sum(quantity)"]?.[i] ?? 0), 0)]));
    const since = Date.now() - days * 864e5;
    const out: Errors = {
      ready: true,
      daily: Array.from({ length: days }, (_, i) => {
        const d = new Date(Date.now() - (days - 1 - i) * 864e5);
        return [d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }), seen.get(d.toISOString().slice(0, 10)) ?? 0];
      }),
      more: issues.length === 50,
      issues: issues.map((x) => ({ id: x.id, title: x.title, where: x.culprit, times: Number(x.count), people: x.userCount, last: x.lastSeen, fresh: Date.parse(x.firstSeen) > since, url: x.permalink })),
      browsers: browsers.slice(0, 4).map((b) => [b.name || b.value || "Unknown", b.count]),
    };
    return NextResponse.json(out);
  } catch (e) {
    console.error("sentry:", e instanceof Error ? e.message : e);
    const status = (e as { status?: number }).status;
    return fail(502, status === 401 || status === 403 ? "Sentry didn't accept the key. Check that SENTRY_TOKEN in Netlify can read issues and the organization." : status === 404 ? "Sentry can't find that organization. Check it in Connections." : "Sentry didn't answer. Please try again.");
  }
}
