import { NextRequest, NextResponse } from "next/server";
import { asCaller, fail, staffOnly } from "@/lib/adminAuth";
import { draft, fitScore, rank, seeds, summary } from "@/lib/adKeywords";
import type { Keyword, KeywordSet } from "@/lib/ads";
import { getClass } from "@/lib/catalog";
import { account, ideas, NotReady, shares } from "@/lib/googleAds";

export const dynamic = "force-dynamic";

const KEEP = 300;
type Saved = { slug: string; source: "google" | "file"; at: string; rows: Keyword[] };
const read = async (req: NextRequest, slug?: string): Promise<Saved[] | null> => {
  const r = await asCaller(req, "admin_keywords", slug ? { only_slug: slug } : {}).catch((): null => null);
  return r?.ok ? r.json() : null;
};
const save = async (req: NextRequest, slug: string, src: "google" | "file", rows: Keyword[], asked: string[] = []) => {
  // Words someone typed in stay, even if they look like a loose fit. Then the best fits, so a cut never loses one that matters.
  const own = new Set(asked.map((t) => t.trim().toLowerCase()));
  const list = rows.map((r) => ({ r, s: own.has(r.text) ? 101 : fitScore(r.text, slug) })).sort((a, b) => b.s - a.s || (b.r.avg ?? 0) - (a.r.avg ?? 0)).slice(0, KEEP).map((x) => x.r);
  const r = await asCaller(req, "admin_save_keywords", { slug, src, list }).catch((): null => null);
  return r?.ok ? list : null;
};

// Without a class: one line for each class that has numbers. With one: every keyword, best fit first, and a first draft of its ad.
export async function GET(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  const slug = req.nextUrl.searchParams.get("class") ?? "";
  const c = slug ? getClass(slug) : undefined;
  if (slug && !c) return fail(400, "Pick a masterclass.");
  const saved = await read(req, slug || undefined);
  if (!saved) return fail(502, "Couldn't load the keywords. Please try again.");
  if (!c) return NextResponse.json({ list: saved.filter((s) => getClass(s.slug)).map((s) => summary(rank(s.rows, s.slug), s.slug, s.at)) });
  const s = saved[0];
  const set: KeywordSet = { slug, source: s?.source ?? null, at: s?.at ?? null, rows: s ? rank(s.rows, slug) : [] };
  return NextResponse.json({ set, draft: draft(c), asks: seeds(c) });
}

const num = (x: unknown, max: number, min = 0) => (typeof x === "number" && Number.isFinite(x) && x >= min && x <= max ? x : null);
/** Keeps only what a keyword should have, so an odd file can't store anything else. */
function tidy(x: Record<string, unknown>): Keyword | null {
  const text = typeof x?.text === "string" ? x.text.trim().toLowerCase().slice(0, 80) : "";
  if (!text) return null;
  const comp = (["Low", "Medium", "High"] as const).find((k) => k === x.competition) ?? null;
  return { text, avg: num(x.avg, 1e10), m3: num(x.m3, 1e7, -100), yoy: num(x.yoy, 1e7, -100), competition: comp, share: num(x.share, 100), low: num(x.low, 1e4), high: num(x.high, 1e4), months: (Array.isArray(x.months) ? x.months : []).slice(-13).map((m) => num(m, 1e10) ?? 0) };
}

// Gets fresh numbers from Google, or saves the ones from a Keyword Planner file.
export async function POST(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  if (me.role === "manager") return fail(403, "Only an admin can get new numbers.");
  const b = await req.json().catch((): null => null);
  const c = typeof b?.slug === "string" ? getClass(b.slug) : undefined;
  if (!c) return fail(400, "Pick a masterclass.");
  let rows: Keyword[];
  const extra: string[] = (Array.isArray(b.extra) ? b.extra : []).filter((x: unknown) => typeof x === "string").slice(0, 12);
  const file = Array.isArray(b.rows);
  if (file) {
    rows = b.rows.slice(0, 5000).map(tidy).filter(Boolean);
    if (!rows.length) return fail(400, "That file has no keywords in it.");
  } else {
    try {
      const a = await account();
      const [found, mine] = await Promise.all([ideas(a, seeds(c, extra), `https://drlee.ai/courses/${c.slug}`), shares(a).catch(() => new Map<string, number>())]);
      rows = found.map((r) => ({ ...r, share: mine.get(r.text) ?? null }));
    } catch (e) {
      if (e instanceof NotReady) return NextResponse.json({ missing: e.why });
      throw e;
    }
    if (!rows.length) return fail(502, "Google had no ideas for this one. Add a few words of your own and try again.");
  }
  const kept = await save(req, c.slug, file ? "file" : "google", rows, extra);
  if (!kept) return fail(502, "The numbers didn't save. Please try again.");
  await me.log(file ? "Added a keyword file" : "Got keyword numbers", `${c.name}: ${kept.length} keywords`);
  const set: KeywordSet = { slug: c.slug, source: file ? "file" : "google", at: new Date().toISOString(), rows: rank(kept, c.slug) };
  return NextResponse.json({ set });
}
