import { NextRequest, NextResponse } from "next/server";
import { asCaller, fail, staffOnly } from "@/lib/adminAuth";
import type { Behavior } from "@/lib/admin";

export const dynamic = "force-dynamic";

const DAYS = [7, 28, 90];

// Asks PostHog a few fixed questions. The key stays on the server and can only read.
export async function GET(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  const days = Number(req.nextUrl.searchParams.get("days"));
  if (!DAYS.includes(days)) return fail(400, "Pick 7, 28 or 90 days.");
  const r = await asCaller(req, "admin_settings").catch((): null => null);
  const s: Record<string, string> | null = r?.ok ? await r.json() : null;
  if (!s) return fail(502, "Couldn't load your settings. Please try again.");
  const key = process.env.POSTHOG_KEY?.trim();
  if (!key || !s.posthog_project) return NextResponse.json({ ready: false });

  const ask = async (name: string, query: string): Promise<(string | number)[][]> => {
    const x = await fetch(`https://${s.posthog_host === "eu" ? "eu" : "us"}.posthog.com/api/projects/${s.posthog_project}/query/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ name, query: { kind: "HogQLQuery", query } }),
      cache: "no-store",
      signal: AbortSignal.timeout(8500),
    });
    if (!x.ok) throw Object.assign(new Error((await x.text()).slice(0, 300)), { status: x.status });
    return (await x.json()).results ?? [];
  };
  const since = `timestamp > now() - interval ${days} day`;
  try {
    const [steps, clicks, pages] = await Promise.all([
      ask(
        "admin funnel",
        `select uniq(person_id), uniqIf(person_id, event = '$pageview' and properties.$pathname like '/courses/%'), uniqIf(person_id, event = 'begin_checkout'), uniqIf(person_id, event = 'purchase'), uniqIf(person_id, event = 'generate_lead'), countIf(event = '$rageclick') from events where ${since}`
      ),
      ask("admin clicks", `select properties.$el_text as label, count() as n from events where event = '$autocapture' and properties.$event_type = 'click' and length(properties.$el_text) > 1 and ${since} group by label order by n desc limit 10`),
      ask("admin annoyed clicks", `select properties.$pathname as page, count() as n from events where event = '$rageclick' and ${since} group by page order by n desc limit 5`),
    ]);
    const [visitors = 0, looked = 0, checkout = 0, bought = 0, signedUp = 0, rage = 0] = (steps[0] ?? []).map(Number);
    const pairs = (rows: (string | number)[][]) => rows.map(([a, b]) => [String(a ?? ""), Number(b)] as [string, number]);
    const out: Behavior = { ready: true, visitors, looked, checkout, bought, signedUp, rage, clicks: pairs(clicks), ragePages: pairs(pages) };
    return NextResponse.json(out);
  } catch (e) {
    console.error("posthog:", e instanceof Error ? e.message : e);
    const status = (e as { status?: number }).status;
    return fail(502, status === 401 || status === 403 ? "PostHog didn't accept the key. Check that POSTHOG_KEY in Netlify can read queries for this project." : status === 404 ? "PostHog can't find that project. Check the project number in Connections." : "PostHog didn't answer. Please try again.");
  }
}
