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
    // The extra charts can fail on their own without taking the page down.
    const extra = (name: string, query: string) =>
      ask(name, query).catch((e): (string | number)[][] => {
        console.error("posthog:", name, e instanceof Error ? e.message : e);
        return [];
      });
    const [steps, clicks, pages, daily, weeks, chapter] = await Promise.all([
      ask(
        "admin funnel",
        `select uniq(person_id), uniqIf(person_id, event = '$pageview' and properties.$pathname like '/courses/%'), uniqIf(person_id, event = 'begin_checkout'), uniqIf(person_id, event = 'purchase'), uniqIf(person_id, event = 'generate_lead'), countIf(event = '$rageclick') from events where ${since}`
      ),
      ask("admin clicks", `select properties.$el_text as label, count() as n from events where event = '$autocapture' and properties.$event_type = 'click' and length(properties.$el_text) > 1 and ${since} group by label order by n desc limit 10`),
      ask("admin annoyed clicks", `select properties.$pathname as page, count() as n from events where event = '$rageclick' and ${since} group by page order by n desc limit 5`),
      extra("admin daily", `select toString(toDate(timestamp)) as day, uniq(person_id), uniqIf(person_id, event = 'generate_lead') from events where ${since} group by day order by day limit 100`),
      extra(
        "admin weeks",
        `select toString(toDate(first)) as f, dateDiff('week', first, week) as n, uniq(person) from (select a.person_id as person, toStartOfWeek(a.timestamp) as week, b.first as first from events a join (select person_id, toStartOfWeek(min(timestamp)) as first from events where event = '$pageview' and timestamp > now() - interval 42 day group by person_id) b on a.person_id = b.person_id where a.event = '$pageview' and a.timestamp > now() - interval 42 day) group by f, n order by f, n limit 100`
      ),
      extra("admin chapter", `select toInt(properties.percent) as p, uniq(person_id) from events where event = 'chapter_progress' and ${since} group by p order by p limit 10`),
    ]);
    const [visitors = 0, looked = 0, checkout = 0, bought = 0, signedUp = 0, rage = 0] = (steps[0] ?? []).map(Number);
    const pairs = (rows: (string | number)[][]) => rows.map(([a, b]) => [String(a ?? ""), Number(b)] as [string, number]);
    const label = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    const byDay = new Map(daily.map(([d, a, b]) => [String(d), [Number(a), Number(b)]]));
    const groups = new Map<string, number[]>();
    weeks.forEach(([f, n, people]) => {
      const key = String(f);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)![Number(n)] = Number(people);
    });
    const thisWeek = new Date();
    thisWeek.setUTCDate(thisWeek.getUTCDate() - thisWeek.getUTCDay());
    const read = new Map(chapter.map(([p, n]) => [Number(p), Number(n)]));
    const out: Behavior = {
      ready: true,
      visitors,
      looked,
      checkout,
      bought,
      signedUp,
      rage,
      clicks: pairs(clicks),
      ragePages: pairs(pages),
      daily: Array.from({ length: days }, (_, i) => {
        const d = new Date(Date.now() - (days - 1 - i) * 864e5).toISOString().slice(0, 10);
        return [label(d), byDay.get(d)?.[0] ?? 0, byDay.get(d)?.[1] ?? 0];
      }),
      // A week with nobody back is a real zero. Weeks that haven't happened yet are left out.
      weeks: Array.from(groups).map(([f, kept]) => ({
        name: label(f),
        kept: Array.from({ length: Math.round((Date.parse(thisWeek.toISOString().slice(0, 10)) - Date.parse(f)) / (7 * 864e5)) + 1 }, (_, i) => kept[i] ?? 0),
      })),
      chapter: ([[25, "A quarter"], [50, "Half"], [75, "Three quarters"], [100, "The end"]] as [number, string][]).map(([p, n]) => [n, read.get(p) ?? 0]),
    };
    return NextResponse.json(out);
  } catch (e) {
    console.error("posthog:", e instanceof Error ? e.message : e);
    const status = (e as { status?: number }).status;
    return fail(502, status === 401 || status === 403 ? "PostHog didn't accept the key. Check that POSTHOG_KEY in Netlify can read queries for this project." : status === 404 ? "PostHog can't find that project. Check the project number in Connections." : "PostHog didn't answer. Please try again.");
  }
}
