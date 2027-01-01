import { NextRequest, NextResponse } from "next/server";
import { asCaller } from "@/lib/adminAuth";
import { ARXIV_URLS, parseArxiv, relevant, triage, type Paper } from "@/lib/research/triage";
import { report } from "@/lib/report";

export const dynamic = "force-dynamic";
export const maxDuration = 26;

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });
const signedIn = (req: NextRequest) => /^Bearer \S+$/.test(req.headers.get("authorization") ?? "");

/** The saved radar, for anyone signed in. */
export async function GET(req: NextRequest) {
  if (!signedIn(req)) return fail(401, "Please sign in to see the research.");
  const r = await asCaller(req, "research_feed").catch((): null => null);
  if (!r) return fail(502, "The research feed didn't load. Please try again.");
  if (r.status === 401 || r.status === 403) return fail(401, "Please sign in again.");
  if (!r.ok) return fail(502, "The research feed didn't load. Please try again.");
  return NextResponse.json({ papers: await r.json() });
}

// One press at a time per person, so nobody hammers arXiv. Good enough for one server; arXiv is the real limit.
const last = new Map<string, number>();
const who = (req: NextRequest) => {
  try {
    return JSON.parse(Buffer.from((req.headers.get("authorization") ?? "").split(".")[1], "base64url").toString()).sub as string;
  } catch {
    return "";
  }
};
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Goes out to arXiv, runs every new paper through the loop, and saves the results if the person is staff. */
export async function POST(req: NextRequest) {
  if (!signedIn(req)) return fail(401, "Please sign in to look for new research.");
  const check = await asCaller(req, "my_site_role").catch((): null => null);
  if (!check || check.status === 401 || check.status === 403) return fail(401, "Please sign in again.");
  const role = check.ok ? await check.json().catch((): null => null) : null;
  const id = who(req);
  if (Date.now() - (last.get(id) ?? 0) < 30_000) return fail(429, "Give it half a minute between searches.");
  last.set(id, Date.now());

  // arXiv asks for a gap between requests, so the three lanes go out a second apart.
  const feeds = await Promise.all(
    ARXIV_URLS.map(async (url, i) => {
      await wait(i * 1100);
      const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(12_000), headers: { "User-Agent": "DrLee.ai research radar (drlee.ai/research)" } });
      if (!r.ok) throw new Error(`arXiv ${r.status}`);
      return r.text();
    }).map((p) => p.catch((e: unknown) => (report("research radar arxiv", e), ""))),
  );
  if (feeds.every((f) => !f)) return fail(502, "arXiv didn't answer. Please try again in a minute.");

  const seen = new Set<string>();
  const papers: Paper[] = [];
  for (const xml of feeds)
    for (const p of parseArxiv(xml).filter(relevant)) {
      if (seen.has(p.id)) continue;
      seen.add(p.id);
      papers.push(triage(p));
    }

  let added: number | null = null;
  const staff = role === "manager" || role === "admin" || role === "super_admin";
  if (staff && papers.length) {
    const r = await asCaller(req, "research_save", { list: papers.slice(0, 80).map(({ url, summary, ...rest }) => rest) }).catch((): null => null);
    if (r?.ok) added = await r.json();
    else await report("research radar save", new Error(`${r?.status} ${(await r?.text())?.slice(0, 200)}`));
  }
  return NextResponse.json({ papers, added, saved: staff && added !== null, missed: feeds.filter((f) => !f).length });
}
