import { NextRequest, NextResponse } from "next/server";
import { fail, staffOnly } from "@/lib/adminAuth";
import { AdPlan, Place, planProblem } from "@/lib/ads";
import { getClass } from "@/lib/catalog";
import { account, block, create, flip, NotReady, places, report } from "@/lib/googleAds";

export const dynamic = "force-dynamic";

const DAYS = [7, 28, 90];
/** Runs something against Google Ads. A step that isn't done yet is an answer, not a crash. */
async function withAds(run: () => Promise<object>, asPage = false) {
  try {
    return NextResponse.json(await run());
  } catch (e) {
    if (!(e instanceof NotReady)) throw e;
    if (asPage) return NextResponse.json(e.why);
    return fail(e.why.state === "error" ? 400 : 503, e.why.state === "error" ? e.why.text : "Google Ads isn't connected yet. The steps are at the top of this page.");
  }
}

export async function GET(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  const place = req.nextUrl.searchParams.get("place")?.trim();
  if (place) return place.length > 80 ? fail(400, "That's too long for a place.") : withAds(async () => ({ places: await places(await account(), place) }));
  const days = Number(req.nextUrl.searchParams.get("days"));
  if (!DAYS.includes(days)) return fail(400, "Pick 7, 28 or 90 days.");
  return withAds(async () => report(await account(), days), true);
}

const list = (x: unknown) => (Array.isArray(x) ? x.slice(0, 100).map((t) => (typeof t === "string" ? t.trim() : "")) : []);
/** Only what a place should have. planProblem checks the numbers. */
const where = (x: unknown): Place[] =>
  (Array.isArray(x) ? x.slice(0, 50) : []).map((p) => ({ name: String(p?.name ?? "").slice(0, 100), ...(p?.id ? { id: String(p.id) } : {}), ...(Array.isArray(p?.at) ? { at: p.at.map(Number) as Place["at"] } : {}) }));

// Makes a campaign. It's always made switched off, so making one never spends anything.
export async function POST(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  if (me.role === "manager") return fail(403, "Only an admin can make ads.");
  const b = await req.json().catch((): null => null);
  const c = typeof b?.slug === "string" ? getClass(b.slug) : undefined;
  if (!c) return fail(400, "Pick a masterclass.");
  const p: AdPlan = { slug: c.slug, headlines: list(b.headlines), descriptions: list(b.descriptions), keywords: list(b.keywords), blocked: list(b.blocked), total: Number(b.total), days: Number(b.days), maxClick: Number(b.maxClick), places: where(b.places) };
  const wrong = planProblem(p);
  if (wrong) return fail(400, wrong);
  // Google refuses two campaigns with one name, so pressing the button twice in a minute can't make two.
  const name = `${c.name.split(":")[0]}, ${new Date().toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}`;
  return withAds(async () => {
    const id = await create(await account(), p, name);
    await me.log("Made an ad campaign", `${name}: up to $${p.total} over ${p.days} days in ${p.places.map((x) => x.name).join("; ").slice(0, 200)}, switched off`);
    return { id, name };
  });
}

// Turns a campaign on or off, or blocks a search.
export async function PATCH(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  if (me.role === "manager") return fail(403, "Only an admin can change ads.");
  const b = await req.json().catch((): null => null);
  const id = String(b?.id ?? "");
  if (!/^\d{1,20}$/.test(id)) return fail(400, "Pick a campaign.");
  if (typeof b.on === "boolean")
    return withAds(async () => {
      const x = await flip(await account(), id, b.on, Number(b.total));
      await me.log(b.on ? "Turned an ad on" : "Turned an ad off", b.on ? `${x.name}: up to $${x.total} in total, until ${x.end}` : x.name);
      return { ok: true };
    });
  const text = typeof b.block === "string" ? b.block.trim().replace(/[!@%,*(){}~`<>?;=^|"[\]\\]/g, " ").replace(/\s+/g, " ").trim() : "";
  if (!text || text.length > 80 || text.split(" ").length > 10) return fail(400, "That search can't be blocked from here.");
  return withAds(async () => {
    const name = await block(await account(), id, text);
    await me.log("Blocked a search", `${name}: ${text}`);
    return { ok: true };
  });
}
