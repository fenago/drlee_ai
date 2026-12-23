"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Behavior as BehaviorData, Errors as ErrorData } from "@/lib/admin";
import { eventGroups, keyEvents } from "@/lib/events";
import { Card, Columns, Flow, Funnel, Gauge, Goal, Heat, Lines, RankBars, scoreZones, Split, Stat } from "@/components/charts/charts";
import { google, useGoogle } from "./google";
import { SearchCards } from "./Search";
import { dayNames, hourNames, longHours, sampleBehavior, sampleChecks, sampleErrors, sampleEvents, sampleTraffic } from "./sample";
import { api, Empty, field, Problem, rpc, small, Table, Tag, useLoad, useMe, Wait, when } from "./shared";

type Settings = Partial<Record<"ga_id" | "ga_property" | "posthog_token" | "posthog_project" | "posthog_host" | "posthog_replay" | "sentry_dsn" | "sentry_org", string>>;
const getSettings = () => rpc<Settings>("admin_settings");
export const out = { target: "_blank", rel: "noopener noreferrer" };
export const link = "font-semibold text-accent underline underline-offset-4";

export const Days = ({ days, set }: { days: number; set: (n: number) => void }) => (
  <div role="group" aria-label="How far back" className="flex gap-2">
    {[7, 28, 90].map((n) => (
      <button key={n} type="button" aria-pressed={days === n} onClick={() => set(n)} className={`min-h-[44px] rounded-xl px-4 font-semibold ${days === n ? "bg-iris text-white" : "border border-line hover:bg-card"}`}>
        {n} days
      </button>
    ))}
  </div>
);

/** Switches a page to made-up numbers, so the charts can be seen before there are visitors. */
export const SampleSwitch = ({ on, set }: { on: boolean; set: (b: boolean) => void }) => (
  <button type="button" aria-pressed={on} onClick={() => set(!on)} className="min-h-[44px] font-semibold text-accent underline underline-offset-4">
    {on ? "Back to my real numbers" : "Show me with sample numbers"}
  </button>
);
export const SampleNote = () => (
  <p role="status" className="rounded-2xl border-2 border-dashed border-accent p-4 text-lg">
    <strong>These are sample numbers.</strong> They&apos;re made up to show you the charts. None of them are yours.
  </p>
);

const NeedsGoogle = ({ g, why }: { g: ReturnType<typeof useGoogle>; why: string }) => g.checking ? <Wait /> : (
  <div className="max-w-[640px] rounded-2xl border border-line p-6">
    <p className="text-lg">{why}</p>
    {g.error && (
      <p role="alert" className="mt-4 font-semibold">
        {g.error}
      </p>
    )}
    <button type="button" onClick={() => void g.connect()} disabled={g.busy} className="btn-iris mt-5">
      {g.busy ? "Waiting for Google..." : "Connect Google"}
    </button>
    <p className="mt-4 text-mute">
      Tired of this?{" "}
      <Link href="/admin/connections#google" className={link}>
        Connect it once and it stays connected
      </Link>
      .
    </p>
  </div>
);

// ---------------------------------------------------------------- Traffic (Google Analytics)

interface Report {
  rows?: { dimensionValues?: { value: string }[]; metricValues: { value: string }[] }[];
}
export interface TrafficData {
  now: number;
  minutes: [string, number][];
  visitors: number;
  before: number;
  fresh: number;
  views: number;
  seconds: number;
  engaged: number;
  leads: number;
  checkouts: number;
  sales: number;
  labels: string[];
  daily: number[];
  dailyBefore: number[];
  dailyViews: number[];
  pages: [string, number][];
  from: [string, number][];
  places: [string, number][];
  devices: [string, number][];
  hours: number[][];
  paths: [string, string, number][];
}

const pairs = (r?: Report) => (r?.rows ?? []).map((x) => [x.dimensionValues![0].value, Number(x.metricValues[0].value)] as [string, number]);
const sourceName = (n: string) => (n === "(direct) / (none)" || n === "(direct)" ? "Typed it in, or unknown" : n === "(not set)" ? "Unknown" : n);
const dateKey = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
/** The last n days, oldest first, as Google writes them and as people read them. */
export const lastDays = (n: number, skip = 0) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - skip - (n - 1 - i));
    return { key: dateKey(d), label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) };
  });

async function getNow(property: string): Promise<Pick<TrafficData, "now" | "minutes">> {
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${property}:runRealtimeReport`;
  const metrics = [{ name: "activeUsers" }];
  const [all, each] = await Promise.all([google<Report>(url, { metrics }), google<Report>(url, { metrics, dimensions: [{ name: "minutesAgo" }] })]);
  const seen = new Map(pairs(each).map(([m, n]) => [Number(m), n]));
  return {
    now: Number(all.rows?.[0]?.metricValues[0]?.value ?? 0),
    minutes: Array.from({ length: 30 }, (_, i) => [29 - i ? `${29 - i} min ago` : "now", seen.get(29 - i) ?? 0]),
  };
}

async function getTraffic(property: string, days: number): Promise<TrafficData> {
  const base = `https://analyticsdata.googleapis.com/v1beta/properties/${property}`;
  const range = [{ startDate: `${days - 1}daysAgo`, endDate: "today" }];
  const list = (dimension: string, metric: string, limit = 8) => ({ dateRanges: range, dimensions: [{ name: dimension }], metrics: [{ name: metric }], orderBys: [{ metric: { metricName: metric }, desc: true }], limit });
  const [a, b, live] = await Promise.all([
    google<{ reports: Report[] }>(`${base}:batchRunReports`, {
      requests: [
        { dateRanges: range, metrics: ["activeUsers", "newUsers", "screenPageViews", "averageSessionDuration", "engagementRate"].map((name) => ({ name })) },
        { dateRanges: [{ startDate: `${days * 2 - 1}daysAgo`, endDate: `${days}daysAgo` }], metrics: [{ name: "activeUsers" }] },
        { dateRanges: [{ startDate: `${days * 2 - 1}daysAgo`, endDate: "today" }], dimensions: [{ name: "date" }], metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }], limit: 200 },
        list("pagePath", "screenPageViews", 10),
        list("eventName", "eventCount", 100),
      ],
    }),
    google<{ reports: Report[] }>(`${base}:batchRunReports`, {
      requests: [
        list("sessionSourceMedium", "sessions"),
        list("country", "activeUsers"),
        list("deviceCategory", "activeUsers", 4),
        { dateRanges: range, dimensions: [{ name: "dayOfWeek" }, { name: "hour" }], metrics: [{ name: "sessions" }], limit: 200 },
        { dateRanges: range, dimensions: [{ name: "sessionSource" }, { name: "landingPage" }], metrics: [{ name: "sessions" }], orderBys: [{ metric: { metricName: "sessions" }, desc: true }], limit: 60 },
      ],
    }),
    getNow(property),
  ]);
  const num = (r: Report | undefined, i = 0) => Number(r?.rows?.[0]?.metricValues[i]?.value ?? 0);
  const events = new Map(pairs(a.reports[4]));
  const seen = new Map((a.reports[2].rows ?? []).map((x) => [x.dimensionValues![0].value, x.metricValues.map((m) => Number(m.value))]));
  const cur = lastDays(days);
  const hours = dayNames.map(() => Array<number>(24).fill(0));
  (b.reports[3].rows ?? []).forEach((x) => {
    const [d, h] = x.dimensionValues!.map((v) => Number(v.value));
    if (hours[d] && h < 24) hours[d][h] = Number(x.metricValues[0].value);
  });
  return {
    ...live,
    visitors: num(a.reports[0]),
    fresh: num(a.reports[0], 1),
    views: num(a.reports[0], 2),
    seconds: num(a.reports[0], 3),
    engaged: num(a.reports[0], 4) * 100,
    before: num(a.reports[1]),
    leads: events.get("generate_lead") ?? 0,
    checkouts: events.get("begin_checkout") ?? 0,
    sales: events.get("purchase") ?? 0,
    labels: cur.map((d) => d.label),
    daily: cur.map((d) => seen.get(d.key)?.[0] ?? 0),
    dailyViews: cur.map((d) => seen.get(d.key)?.[1] ?? 0),
    dailyBefore: lastDays(days, days).map((d) => seen.get(d.key)?.[0] ?? 0),
    pages: pairs(a.reports[3]),
    from: pairs(b.reports[0]).map(([n, x]) => [sourceName(n), x]),
    places: pairs(b.reports[1]),
    devices: pairs(b.reports[2]).map(([n, x]) => [n === "desktop" ? "Computer" : n === "mobile" ? "Phone" : n === "tablet" ? "Tablet" : n, x]),
    hours,
    paths: topPaths((b.reports[4].rows ?? []).map((x) => [sourceName(x.dimensionValues![0].value), x.dimensionValues![1].value || "/", Number(x.metricValues[0].value)])),
  };
}

/** Keeps the 4 biggest sources and 5 biggest pages, and folds the rest into "Others". */
export function topPaths(rows: [string, string, number][]) {
  const keep = (k: 0 | 1, n: number) => {
    const m = new Map<string, number>();
    rows.forEach((r) => m.set(r[k], (m.get(r[k]) ?? 0) + r[2]));
    const list = Array.from(m).sort((a, b) => b[1] - a[1]);
    return new Set(list.slice(0, list.length > n ? n - 1 : n).map((x) => x[0]));
  };
  const from = keep(0, 4);
  const to = keep(1, 5);
  const out = new Map<string, [string, string, number]>();
  rows.forEach(([a, b, n]) => {
    if (!n) return;
    const x = from.has(a) ? a : "Others";
    const y = to.has(b) ? b : "Other pages";
    const was = out.get(`${x}|${y}`);
    out.set(`${x}|${y}`, [x, y, (was?.[2] ?? 0) + n]);
  });
  return Array.from(out.values());
}

const NotSetUp = ({ what }: { what: string }) => (
  <div className="max-w-[640px] rounded-2xl border border-line p-6 text-lg">
    <p>{what} isn&apos;t set up yet. It takes a few minutes, one time.</p>
    <Link href="/admin/connections" className="btn-iris mt-5 text-base">
      Set it up
    </Link>
  </div>
);

const time = (n: number) => (n >= 60 ? `${Math.floor(n / 60)} min ${Math.round(n % 60)} sec` : `${Math.round(n)} sec`);

export function Traffic() {
  const g = useGoogle();
  const { data: s, error, load } = useLoad(getSettings);
  const [days, setDays] = useState(28);
  const [real, setReal] = useState<TrafficData | null>(null);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");
  const [sample, setSample] = useState(false);
  const property = s?.ga_property;

  const get = useCallback(() => {
    if (!property || !g.connected || sample) return;
    let here = true;
    setWrong("");
    setBusy(true);
    getTraffic(property, days)
      .then((x) => here && setReal(x))
      .catch((e) => here && setWrong(e.message))
      .finally(() => here && setBusy(false));
    // The live part keeps itself fresh while the page is in front of you.
    const tick = setInterval(() => {
      if (document.visibilityState === "visible") void getNow(property).then((x) => here && setReal((old) => old && { ...old, ...x })).catch((): void => undefined);
    }, 30000);
    return () => {
      here = false;
      clearInterval(tick);
    };
  }, [property, days, g.connected, sample]);
  useEffect(() => get(), [get]);

  if (error) return <Problem text={error} retry={() => void load()} />;
  if (!s) return <Wait />;
  const t = sample ? sampleTraffic(days) : real;
  const ready = !!property && g.connected;

  const diff = t && t.before ? Math.round(((t.visitors - t.before) / t.before) * 100) : null;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Days days={days} set={setDays} />
        <div className="flex flex-wrap items-center gap-x-6">
          <SampleSwitch on={sample} set={setSample} />
          <a href="https://analytics.google.com/" {...out} className={link}>
            Open Google Analytics
          </a>
        </div>
      </div>
      {sample && <SampleNote />}
      {!sample && !property && <NotSetUp what="Google Analytics" />}
      {!sample && property && !g.connected && <NeedsGoogle g={g} why="Connect your Google account to see your numbers here. Google asks for this about once an hour, to keep them private." />}
      {!sample && wrong && <Problem text={wrong} retry={() => void get()} />}
      {!t ? (
        ready && !wrong && <Wait />
      ) : (
        <div className={`space-y-6 transition-opacity ${busy && !sample ? "opacity-60" : ""}`}>
          <div className="grid gap-6 sm:grid-cols-2 2xl:grid-cols-4">
            <Stat label="Visitors" value={t.visitors.toLocaleString("en-US")} trend={t.daily} change={diff === null ? null : { pct: diff, than: `the ${days} days before` }} means={diff === null ? `People who came in the last ${days} days.` : undefined} />
            <Stat label="Came for the first time" value={t.fresh.toLocaleString("en-US")} means="New people finding you." />
            <Stat label="Pages opened" value={t.views.toLocaleString("en-US")} trend={t.dailyViews} means={t.visitors ? `About ${(t.views / t.visitors).toFixed(1)} per person.` : "How much people look around."} />
            <Stat label="Average visit" value={time(t.seconds)} means="Longer usually means they're reading." />
          </div>
          <div className="grid gap-6 xl:grid-cols-[1fr_2fr]">
            <Card title="On the site right now" note={`${t.now === 1 ? "1 person" : `${t.now} people`} in the last 30 minutes. This updates by itself.`} head={["When", "People"]} rows={t.minutes}>
              <Columns data={t.minutes} color={2} unit="people" height={190} />
            </Card>
            <Card title="Visitors each day" note="The gray line is the same number of days just before, so you can see if you're growing." head={["Day", "Visitors", "Before"]} rows={t.labels.map((l, i) => [l, t.daily[i], t.dailyBefore[i]])}>
              <Lines name="Visitors each day" labels={t.labels} series={[{ name: `Last ${days} days`, values: t.daily }, { name: "Before", values: t.dailyBefore, old: true }]} />
            </Card>
          </div>
          <Card title="How well the site is working" note="Three quick dials. Higher is better on all of them.">
            <div className="grid gap-8 sm:grid-cols-3">
              <Gauge value={t.visitors ? t.engaged : null} label="Stuck around" show={(n) => `${Math.round(n)}%`} means="Visits where they stayed 10 seconds, opened a second page or did something important." />
              <Gauge value={t.visitors ? Math.min(100, (t.leads / t.visitors) * 100) : null} max={10} label="Joined your list" show={(n) => `${n.toFixed(1)}%`} means={`${t.leads} sign-ups. The dial tops out at 10%.`} />
              <Gauge value={t.checkouts ? Math.min(100, (t.sales / t.checkouts) * 100) : null} label="Finished paying" show={(n) => `${Math.round(n)}%`} means={`${t.sales} of the ${t.checkouts} times someone started checkout.`} />
            </div>
          </Card>
          <Card title="How people get to you, and where they land" note="Follow a ribbon from left to right." head={["From", "Landed on", "Visits"]} rows={t.paths}>
            <Flow links={t.paths} left="They came from" right="They landed on" />
          </Card>
          <Card title="The busiest times" note="When people visit, in your time zone. Good times to post or send an email." head={["Day", ...hourNames]} rows={t.hours.map((r, i) => [dayNames[i], ...r])}>
            <Heat rows={dayNames} cols={longHours} values={t.hours} unit="visits" colEvery={6} />
          </Card>
          <div className="grid gap-6 xl:grid-cols-2">
            <Card title="Most opened pages">
              <RankBars rows={t.pages} none="No pages yet." />
            </Card>
            <Card title="How they found you">
              <RankBars rows={t.from} color={3} />
            </Card>
            <Card title="Where they are">
              <RankBars rows={t.places} color={3} />
            </Card>
            <Card className="xl:col-span-2" title="What they're on" note="If most are on phones, check your pages on a phone first.">
              <Split parts={t.devices} />
            </Card>
          </div>
          <p className="text-mute">
            Your exact sales are on the{" "}
            <Link href="/admin/sales" className={link}>
              Sales page
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Events (Google Analytics)

export interface EventData {
  seen: Map<string, { times: number; people: number }>;
  labels: string[];
  keys: Record<string, number[]>;
}

async function getEvents(property: string, days: number): Promise<EventData> {
  const dateRanges = [{ startDate: `${days - 1}daysAgo`, endDate: "today" }];
  const { reports } = await google<{ reports: Report[] }>(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:batchRunReports`, {
    requests: [
      { dateRanges, dimensions: [{ name: "eventName" }], metrics: [{ name: "eventCount" }, { name: "totalUsers" }], limit: 250 },
      { dateRanges, dimensions: [{ name: "eventName" }, { name: "date" }], metrics: [{ name: "eventCount" }], dimensionFilter: { filter: { fieldName: "eventName", inListFilter: { values: keyEvents } } }, limit: 1000 },
    ],
  });
  const each = new Map((reports[1].rows ?? []).map((x) => [x.dimensionValues!.map((v) => v.value).join("|"), Number(x.metricValues[0].value)]));
  const list = lastDays(days);
  return {
    seen: new Map((reports[0].rows ?? []).map((x) => [x.dimensionValues![0].value, { times: Number(x.metricValues[0].value), people: Number(x.metricValues[1].value) }])),
    labels: list.map((d) => d.label),
    keys: Object.fromEntries(keyEvents.map((k) => [k, list.map((d) => each.get(`${k}|${d.key}`) ?? 0)])),
  };
}

const eventName = new Map(eventGroups.flatMap((x) => x.events.map((e) => [e[0], e[1]] as const)));

export function Events() {
  const g = useGoogle();
  const { data: s, error, load } = useLoad(getSettings);
  const [days, setDays] = useState(28);
  const [real, setReal] = useState<EventData | null>(null);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");
  const [sample, setSample] = useState(false);
  const property = s?.ga_property;
  const get = useCallback(() => {
    if (!property || !g.connected || sample) return;
    let here = true;
    setWrong("");
    setBusy(true);
    getEvents(property, days)
      .then((x) => here && setReal(x))
      .catch((e) => here && setWrong(e.message))
      .finally(() => here && setBusy(false));
    return () => {
      here = false;
    };
  }, [property, days, g.connected, sample]);
  useEffect(() => get(), [get]);

  if (error) return <Problem text={error} retry={() => void load()} />;
  if (!s) return <Wait />;
  const d = sample ? sampleEvents(days) : real;
  const seen = d?.seen;
  const extra = Array.from(seen?.keys() ?? []).filter((n) => !eventName.has(n));
  const count = (name: string, k: "times" | "people") => (seen ? (seen.get(name)?.[k] ?? 0).toLocaleString("en-US") : "");
  const all = extra.length ? [...eventGroups, { name: "Others Google counts by itself", events: extra.map((n) => [n, n.replace(/_/g, " "), ""] as [string, string, string]) }] : eventGroups;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Days days={days} set={setDays} />
        <SampleSwitch on={sample} set={setSample} />
      </div>
      {sample && <SampleNote />}
      {!sample && !property && <NotSetUp what="Google Analytics" />}
      {!sample && property && !g.connected && <NeedsGoogle g={g} why="Connect your Google account to see the counts. The list below is everything being recorded." />}
      {!sample && wrong && <Problem text={wrong} retry={() => void get()} />}
      {!d && property && g.connected && !wrong && <Wait />}
      {d && seen && (
        <div className={`space-y-6 transition-opacity ${busy && !sample ? "opacity-60" : ""}`}>
          <h2 className="pt-2 text-xl font-bold">The five that matter most, day by day</h2>
          <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
            {keyEvents.map((k) => (
              <Card key={k} title={eventName.get(k) ?? k} note={`${(seen.get(k)?.times ?? 0).toLocaleString("en-US")} in ${days} days`} head={["Day", "Times"]} rows={d.labels.map((l, i) => [l, d.keys[k][i]])}>
                <Lines name={eventName.get(k) ?? k} labels={d.labels} series={[{ name: "times", values: d.keys[k] }]} height={150} />
              </Card>
            ))}
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            {eventGroups
              .filter((x) => x.name !== "Trouble")
              .map((x, i) => (
                <Card key={x.name} title={x.name}>
                  <RankBars color={(i % 4) + 1} rows={x.events.map((e) => [e[1], seen.get(e[0])?.times ?? 0] as [string, number]).filter((e) => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 8)} none="None of these yet." />
                </Card>
              ))}
          </div>
        </div>
      )}
      <h2 className="pt-4 text-2xl font-bold">Everything being recorded</h2>
      {all.map((x) => (
        <section key={x.name}>
          <h3 className="mb-3 text-xl font-bold">{x.name}</h3>
          <Table
            head={seen ? ["What happened", "Times", "People", "What it tells you"] : ["What happened", "What it tells you"]}
            rows={x.events.map(([id, name, about]) => ({
              key: id,
              cells: [
                <div key="n">
                  <strong>{name}</strong> {keyEvents.includes(id) && <Tag>Key</Tag>}
                  <p className="text-sm text-mute">{id}</p>
                </div>,
                ...(seen ? [count(id, "times"), count(id, "people")] : []),
                about,
              ],
            }))}
          />
        </section>
      ))}
      <p className="text-mute">Google can take a day to finish counting. For one visitor&apos;s steps in order, open Behavior and go to PostHog.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Behavior (PostHog)

export function Behavior() {
  const { data: s, error: e1, load } = useLoad(getSettings);
  const [days, setDays] = useState(28);
  const [real, setReal] = useState<BehaviorData | null>(null);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");
  const [sample, setSample] = useState(false);
  const token = s?.posthog_token;
  const get = useCallback(() => {
    if (!token || sample) return;
    let here = true;
    setWrong("");
    setBusy(true);
    api<BehaviorData>(`behavior?days=${days}`)
      .then((x) => here && setReal(x))
      .catch((e) => here && setWrong(e.message))
      .finally(() => here && setBusy(false));
    return () => {
      here = false;
    };
  }, [days, token, sample]);
  useEffect(() => get(), [get]);

  if (e1) return <Problem text={e1} retry={() => void load()} />;
  if (!s) return <Wait />;
  const d = sample ? sampleBehavior(days) : real;
  const home = `https://${s.posthog_host === "eu" ? "eu" : "us"}.posthog.com${s.posthog_project ? `/project/${s.posthog_project}` : ""}`;
  const more: [string, string, string][] = [
    ["Recordings", s.posthog_replay === "on" ? "Watch real visits like a video. What people type is hidden." : "Off right now. You can turn them on in Connections.", `${home}/replay`],
    ["Heatmaps", "See where people click and how far they scroll.", `${home}/heatmaps`],
    ["Feature flags and experiments", "Show a new headline to half your visitors and see which one wins.", `${home}/experiments`],
    ["Surveys", "Ask visitors one quick question.", `${home}/surveys`],
  ];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Days days={days} set={setDays} />
        <SampleSwitch on={sample} set={setSample} />
      </div>
      {sample && <SampleNote />}
      {!sample && !token && <NotSetUp what="PostHog" />}
      {!sample && wrong && <Problem text={wrong} retry={() => void get()} />}
      {!d ? (
        token && !wrong && <Wait />
      ) : !d.ready ? (
        <div className="max-w-[640px] rounded-2xl border border-line p-6 text-lg">
          <p>PostHog is collecting visits. To show the numbers here, it needs one more key.</p>
          <Link href="/admin/connections#posthog" className="btn-iris mt-5 text-base">
            Add the key
          </Link>
        </div>
      ) : (
        <div className={`space-y-6 transition-opacity ${busy && !sample ? "opacity-60" : ""}`}>
          <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
            <Card title="From visitor to buyer" note="The biggest drop is the place to fix first.">
              <Funnel steps={[["Came to the site", d.visitors], ["Opened a masterclass", d.looked], ["Started checkout", d.checkout], ["Bought", d.bought]]} />
            </Card>
            <Card title="Frustration" note="Annoyed clicks for every 100 visitors. An annoyed click is someone hitting the same spot over and over. Usually something looks clickable and isn't.">
              <Gauge
                value={d.visitors ? (d.rage / d.visitors) * 100 : null}
                max={10}
                label="Annoyed clicks per 100 people"
                show={(n) => n.toFixed(1)}
                zones={[
                  { to: 2, name: "Calm", color: "good" },
                  { to: 5, name: "Worth a look", color: "ok" },
                  { to: 10, name: "Fix this", color: "bad" },
                ]}
              />
              <h4 className="mb-3 mt-8 font-semibold">Where it happens</h4>
              <RankBars rows={d.ragePages} color={2} none="Nowhere. That's good." />
            </Card>
          </div>
          <Card title="Visitors each day" head={["Day", "Visitors", "Joined the newsletter"]} rows={d.daily.map((x) => [x[0], x[1], x[2]])}>
            <Lines
              name="Visitors each day"
              labels={d.daily.map((x) => x[0])}
              series={[
                { name: "Visitors", values: d.daily.map((x) => x[1]) },
                { name: "Joined the newsletter", values: d.daily.map((x) => x[2]), color: 2 },
              ]}
            />
          </Card>
          <Card title="Do they come back?" note="Each row is a group of people who first came that week. Read across to see how many came back 1, 2 or 3 weeks later." head={["First came", "People", ...d.weeks.map((_, i) => `Week ${i}`)]} rows={d.weeks.map((w) => [w.name, w.kept[0] ?? 0, ...w.kept.map((n) => `${w.kept[0] ? Math.round((n / w.kept[0]) * 100) : 0}%`)])}>
            {d.weeks.length ? (
              <Heat big rows={d.weeks.map((w) => `${w.name} (${w.kept[0]})`)} cols={d.weeks.map((_, i) => (i ? `+${i}` : "Week 0"))} values={d.weeks.map((w) => d.weeks.map((_, i) => (w.kept[0] && w.kept[i] !== undefined ? (w.kept[i] / w.kept[0]) * 100 : null)))} show={(n) => `${Math.round(n)}%`} unit="came back" />
            ) : (
              <p className="viz-note">This fills in after your first full week of visitors.</p>
            )}
          </Card>
          <div className="grid gap-6 xl:grid-cols-2">
            <Card title="What people click most">
              <RankBars rows={d.clicks} none="No clicks yet." />
            </Card>
            <Card title="How far readers get in the free chapter" note="How many people reached each point.">
              <Columns data={d.chapter} color={3} unit="people" height={240} />
            </Card>
          </div>
        </div>
      )}
      <section>
        <h2 className="mb-2 text-xl font-bold">Go deeper in PostHog</h2>
        <ul className="divide-y divide-line border-y border-line">
          {more.map(([name, what, url]) => (
            <li key={name}>
              <a href={url} {...out} className="group flex flex-wrap items-baseline gap-x-4 py-4">
                <strong className="min-w-[240px] text-accent group-hover:underline">{name}</strong>
                <span className="text-mute">{what}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------- Errors (Sentry)

export function Errors() {
  const { data: s, error: e1, load } = useLoad(getSettings);
  const [days, setDays] = useState(28);
  const [real, setReal] = useState<ErrorData | null>(null);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");
  const [sample, setSample] = useState(false);
  const on = !!s?.sentry_dsn;
  const get = useCallback(() => {
    if (!on || sample) return;
    let here = true;
    setWrong("");
    setBusy(true);
    api<ErrorData>(`errors?days=${days}`)
      .then((x) => here && setReal(x))
      .catch((e) => here && setWrong(e.message))
      .finally(() => here && setBusy(false));
    return () => {
      here = false;
    };
  }, [days, on, sample]);
  useEffect(() => get(), [get]);

  if (e1) return <Problem text={e1} retry={() => void load()} />;
  if (!s) return <Wait />;
  const d = sample ? sampleErrors(days) : real;
  const total = d?.ready ? d.daily.reduce((n, x) => n + x[1], 0) : 0;
  const today = d?.ready ? d.daily[d.daily.length - 1][1] : 0;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Days days={days} set={setDays} />
        <div className="flex flex-wrap items-center gap-x-6">
          <SampleSwitch on={sample} set={setSample} />
          <a href={`https://${s.sentry_org ? `${s.sentry_org}.` : ""}sentry.io/issues/`} {...out} className={link}>
            Open Sentry
          </a>
        </div>
      </div>
      {sample && <SampleNote />}
      {!sample && !on && <NotSetUp what="Sentry" />}
      {!sample && wrong && <Problem text={wrong} retry={() => void get()} />}
      {!d ? (
        on && !wrong && <Wait />
      ) : !d.ready ? (
        <div className="max-w-[640px] rounded-2xl border border-line p-6 text-lg">
          <p>Sentry is watching for errors. To show them here, it needs one more key.</p>
          <Link href="/admin/connections#sentry" className="btn-iris mt-5 text-base">
            Add the key
          </Link>
        </div>
      ) : (
        <div className={`space-y-6 transition-opacity ${busy && !sample ? "opacity-60" : ""}`}>
          <div className="grid gap-6 xl:grid-cols-[1fr_2fr]">
            <Card title="Right now">
              <Gauge
                value={today}
                max={50}
                label="Errors today"
                zones={[
                  { to: 5, name: "Calm", color: "good" },
                  { to: 25, name: "Worth a look", color: "ok" },
                  { to: 50, name: "Fix this now", color: "bad" },
                ]}
              />
            </Card>
            <Card title="Errors each day" note={`${total.toLocaleString("en-US")} in the last ${days} days. A sudden jump usually means the last change broke something.`} head={["Day", "Errors"]} rows={d.daily}>
              <Columns data={d.daily} color={2} unit="errors" height={220} />
            </Card>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            <Stat label="Problems to fix" value={`${d.issues.length}${d.more ? "+" : ""}`} means="The same error over and over counts once." />
            <Stat label="New ones" value={String(d.issues.filter((x) => x.fresh).length)} means={`First seen in the last ${days} days.`} />
            <Stat label="Worst one hit" value={`${Math.max(0, ...d.issues.map((x) => x.people)).toLocaleString("en-US")} people`} means="Fix the one that hits the most people first." />
          </div>
          <section>
            <h2 className="mb-3 text-xl font-bold">What to fix first</h2>
            {d.issues.length ? (
              <>
                <Table
                  head={["What broke", "Times", "People", "Last seen"]}
                  rows={d.issues.slice(0, 20).map((x) => ({
                    key: x.id,
                    cells: [
                      <div key="t">
                        <a href={x.url} {...out} className={link}>
                          {x.title}
                        </a>{" "}
                        {x.fresh && <Tag>New</Tag>}
                        <p className="text-sm text-mute">{x.where}</p>
                      </div>,
                      x.times.toLocaleString("en-US"),
                      x.people.toLocaleString("en-US"),
                      when(x.last),
                    ],
                  }))}
                />
                <p className="mt-3 text-mute">Copy the link to any of these, give it to Claude, and ask for the fix.</p>
              </>
            ) : (
              <Empty>Nothing is broken. Nice.</Empty>
            )}
          </section>
          <div className="grid gap-6 xl:grid-cols-2">
            <Card title="Which browsers">
              <Split parts={d.browsers} none="No errors to split up." />
            </Card>
            <Card title="Biggest repeat offenders">
              <RankBars rows={d.issues.slice(0, 5).map((x) => [x.title, x.times] as [string, number])} color={2} none="None." />
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Site health (Lighthouse)

type Device = "mobile" | "desktop";
export interface Health {
  scores: { performance: number; accessibility: number; "best-practices": number; seo: number };
  lcp: number;
  cls: number;
  tbt: number;
  fixes: { title: string; note: string; kind: string }[];
}
export interface Check {
  id: number;
  at: string;
  path: string;
  device: Device;
  result: Health;
}
const kinds = { performance: "Speed", accessibility: "Easy for everyone to use", "best-practices": "Built safely", seo: "Easy for Google to find" } as const;
type Kind = keyof typeof kinds;
const meaning: Record<Kind, string> = {
  performance: "How fast the page shows up and reacts.",
  accessibility: "Whether people with poor eyesight, or who use a keyboard, can use it.",
  "best-practices": "Security and code quality.",
  seo: "Whether search engines can read the page.",
};
const healthPages: [string, string][] = [
  ["/", "Front page"],
  ["/catalog", "All masterclasses"],
  ["/courses/the-10x-developer", "A masterclass page (Build Professional Software with Claude Code)"],
  ["/books/bring-it-to-life/chapter-1", "Free chapter 1"],
];
const nameOf = (p: string) => healthPages.find((x) => x[0] === p)?.[1] ?? p;

interface Lighthouse {
  lighthouseResult: {
    runtimeError?: { message?: string };
    categories: Record<Kind, { score: number | null; auditRefs: { id: string; group?: string }[] }>;
    audits: Record<string, { title: string; score: number | null; scoreDisplayMode: string; displayValue?: string; numericValue?: number }>;
  };
}

async function runCheck(path: string, device: Device): Promise<Health> {
  const q = new URLSearchParams({ url: `https://drlee.ai${path}`, strategy: device });
  (Object.keys(kinds) as Kind[]).forEach((k) => q.append("category", k));
  const { lighthouseResult: l } = await google<Lighthouse>(`https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`);
  if (!l?.categories?.performance || l.categories.performance.score === null) throw new Error("Lighthouse couldn't finish that check. Please try again.");
  const value = (id: string) => l.audits[id]?.numericValue ?? 0;
  const fixes = (Object.keys(kinds) as Kind[]).flatMap((k) =>
    (l.categories[k]?.auditRefs ?? [])
      .filter((r) => r.group !== "metrics" && r.group !== "hidden")
      .map((r) => l.audits[r.id])
      .filter((a) => a && a.score !== null && a.score < 0.9 && ["binary", "numeric", "metricSavings"].includes(a.scoreDisplayMode))
      .map((a) => ({ title: a.title.replace(/`/g, "").slice(0, 200), note: (a.displayValue ?? "").slice(0, 120), kind: k as string, score: a.score! }))
  );
  return {
    scores: Object.fromEntries((Object.keys(kinds) as Kind[]).map((k) => [k, Math.round((l.categories[k]?.score ?? 0) * 100)])) as Health["scores"],
    lcp: value("largest-contentful-paint"),
    cls: value("cumulative-layout-shift"),
    tbt: value("total-blocking-time"),
    fixes: fixes.sort((a, b) => a.score - b.score).slice(0, 12).map(({ title, note, kind }) => ({ title, note, kind })),
  };
}

export function Health() {
  const g = useGoogle();
  const { data, setData, error, load } = useLoad(() => rpc<Check[]>("admin_lighthouse"));
  const [path, setPath] = useState("/");
  const [device, setDevice] = useState<Device>("mobile");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");
  const [sample, setSample] = useState(false);

  const go = async () => {
    setBusy(true);
    setWrong("");
    try {
      const result = await runCheck(path, device);
      setData((old) => [{ id: Date.now(), at: new Date().toISOString(), path, device, result }, ...(old ?? [])]);
      await rpc("admin_save_lighthouse", { page: path, kind: device, data: result }).catch(() => setWrong("Here's the result, but it didn't save to your history."));
    } catch (e) {
      setWrong(e instanceof Error ? e.message : String(e));
    }
    setBusy(false);
  };

  if (error) return <Problem text={error} retry={() => void load()} />;
  if (!data) return <Wait />;
  const shown = sample ? sampleChecks(path, device) : data;
  const past = shown.filter((c) => c.path === path && c.device === device);
  const last = past[0];
  const line = past.slice(0, 20).reverse();
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <SampleSwitch on={sample} set={setSample} />
      </div>
      {sample && <SampleNote />}
      {!g.connected && !sample && <NeedsGoogle g={g} why="Connect your Google account to run a check. It's free, and Google asks again about once an hour." />}
      <div className={g.connected ? "flex flex-wrap items-end gap-4" : "hidden"}>
        <label className="min-w-[240px] flex-1 font-semibold sm:max-w-[380px]">
          Page
          <select value={path} disabled={busy} onChange={(e) => setPath(e.target.value)} className={field}>
            {healthPages.map(([p, n]) => (
              <option key={p} value={p}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="font-semibold">
          On a
          <select value={device} disabled={busy} onChange={(e) => setDevice(e.target.value as Device)} className={field}>
            <option value="mobile">Phone</option>
            <option value="desktop">Computer</option>
          </select>
        </label>
        <button type="button" onClick={() => void go()} disabled={busy} className="btn-iris">
          {busy ? "Checking..." : "Check it now"}
        </button>
      </div>
      <p role="status" className="text-mute">
        {busy ? "Google is opening the page and testing it. This can take up to a minute." : "Phone scores run lower, because Google pretends to be a slow phone on a slow connection."}
      </p>
      {wrong && <Problem text={wrong} />}
      {last ? (
        <>
          <Card title={`${nameOf(path)}, on a ${device === "mobile" ? "phone" : "computer"}`} note={`Checked ${when(last.at)}. Scores are out of 100, and 90 or more is good.`}>
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 2xl:grid-cols-4">
              {(Object.keys(kinds) as Kind[]).map((k) => (
                <Gauge key={k} value={last.result.scores[k]} zones={scoreZones} label={kinds[k]} means={meaning[k]} />
              ))}
            </div>
          </Card>
          <div className="grid gap-6 xl:grid-cols-2">
            <Card title="What a visitor feels" note="The marker is your page. Keep it in the green.">
              <div className="space-y-6">
                <Goal label="The main thing shows up" value={last.result.lcp} good={2500} ok={4000} show={(n) => `${(n / 1000).toFixed(1)} seconds`} />
                <Goal label="The page freezes while loading" value={last.result.tbt} good={200} ok={600} show={(n) => `${Math.round(n)} milliseconds`} />
                <Goal label="Things jump around" value={last.result.cls} good={0.1} ok={0.25} show={(n) => n.toFixed(2)} />
              </div>
            </Card>
            <Card title="Scores over time" note="One point for each check of this page." head={["When", ...Object.values(kinds)]} rows={line.map((c) => [when(c.at), ...(Object.keys(kinds) as Kind[]).map((k) => c.result.scores[k])])}>
              <Lines name="Scores over time" max={100} labels={line.map((c) => new Date(c.at).toLocaleDateString("en-US", { month: "short", day: "numeric" }))} series={(Object.keys(kinds) as Kind[]).map((k) => ({ name: kinds[k], values: line.map((c) => c.result.scores[k]) }))} />
            </Card>
          </div>
          <section>
            <h2 className="mb-3 text-xl font-bold">What to fix</h2>
            {last.result.fixes.length ? (
              <>
                <Table head={["Fix", "Helps", "Details"]} rows={last.result.fixes.map((f, i) => ({ key: f.title + i, cells: [f.title, kinds[f.kind as Kind] ?? f.kind, f.note || "See the full report"] }))} />
                <p className="mt-3 text-mute">Copy any of these to Claude and ask for the fix.</p>
              </>
            ) : (
              <Empty>Nothing to fix. Nice.</Empty>
            )}
            <a href={`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(`https://drlee.ai${path}`)}&form_factor=${device}`} {...out} className={`mt-4 inline-block ${link}`}>
              Open Google&apos;s full report
            </a>
          </section>
        </>
      ) : (
        !busy && <Empty>This page hasn&apos;t been checked yet on a {device === "mobile" ? "phone" : "computer"}.</Empty>
      )}
      {shown.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Past checks, out of 100</h2>
          <Table
            head={["When", "Page", "On", "Speed", "Easy to use", "Built safely", "Found by Google"]}
            rows={shown.slice(0, 20).map((c) => ({
              key: String(c.id),
              cells: [when(c.at), nameOf(c.path), c.device === "mobile" ? "Phone" : "Computer", c.result.scores.performance, c.result.scores.accessibility, c.result.scores["best-practices"], c.result.scores.seo],
            }))}
          />
        </section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Connections

interface Summaries {
  accountSummaries?: { displayName: string; propertySummaries?: { property: string; displayName: string }[] }[];
}
interface Streams {
  dataStreams?: { webStreamData?: { measurementId: string; defaultUri: string } }[];
}

export const Step = ({ n, children }: { n: number; children: React.ReactNode }) => (
  <li className="grid grid-cols-[32px_1fr] gap-3">
    <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full border border-line font-bold">
      {n}
    </span>
    <div className="min-w-0 pt-0.5">{children}</div>
  </li>
);

export function Connections() {
  const me = useMe();
  const { data: s, setData, error, load } = useLoad(getSettings);
  if (error) return <Problem text={error} retry={() => void load()} />;
  if (!s) return <Wait />;
  if (me.role === "manager") return <Empty>Only an admin can change connections.</Empty>;
  const save = async (changes: Settings) => {
    for (const [name, val] of Object.entries(changes)) await rpc("admin_set_setting", { name, val });
    setData({ ...s, ...changes });
  };
  return (
    <div className="max-w-[760px] space-y-12">
      <GoogleCard s={s} save={save} />
      <SearchCards />
      <PostHogCard s={s} save={save} />
      <SentryCard s={s} save={save} />
      <section className="rounded-2xl border border-line p-6 md:p-8">
        <h2 className="flex flex-wrap items-center gap-3 text-2xl font-bold">
          Lighthouse
        </h2>
        <p className="mt-2 text-lg text-mute">Scores your pages for speed, ease of use, safety and search. It uses the same Google connection, so there&apos;s nothing else to set up.</p>
        <Link href="/admin/health" className="btn-line mt-5">
          Check a page
        </Link>
      </section>
      <p className="text-mute">Your own visits aren&apos;t counted. Neither are other staff, the admin, the sign-in page, or anyone who turns measuring off.</p>
    </div>
  );
}

type CardProps = { s: Settings; save: (x: Settings) => Promise<void> };

function GoogleCard({ s, save }: CardProps) {
  const g = useGoogle();
  const [list, setList] = useState<[string, string][] | null>(null);
  const [pick, setPick] = useState("");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");
  const on = !!(s.ga_id && s.ga_property);

  const find = useCallback(() => {
    setWrong("");
    setList(null);
    return google<Summaries>("https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200")
      .then((r) => {
        const all = (r.accountSummaries ?? []).flatMap((a) => (a.propertySummaries ?? []).map((p) => [p.property.replace("properties/", ""), `${p.displayName} (${a.displayName})`] as [string, string]));
        const mine = (n: string) => (/dr\.?\s?lee/i.test(n) ? 0 : 1);
        all.sort((a, b) => mine(a[1]) - mine(b[1]) || a[1].localeCompare(b[1]));
        setList(all);
        setPick(all[0] && !mine(all[0][1]) ? all[0][0] : "");
      })
      .catch((e) => setWrong(e.message));
  }, []);
  useEffect(() => {
    if (g.connected && !on) void find();
  }, [g.connected, on, find]);

  const use = async () => {
    setBusy(true);
    setWrong("");
    try {
      const r = await google<Streams>(`https://analyticsadmin.googleapis.com/v1beta/properties/${pick}/dataStreams`);
      const webs = (r.dataStreams ?? []).map((x) => x.webStreamData).filter(Boolean) as { measurementId: string; defaultUri: string }[];
      const web = webs.find((w) => /drlee\.ai/i.test(w.defaultUri));
      if (!web) throw new Error("That property doesn't have a web stream for drlee.ai. Pick another one, or add https://drlee.ai as a web stream in Google Analytics.");
      await save({ ga_id: web.measurementId, ga_property: pick });
    } catch (e) {
      setWrong(e instanceof Error ? e.message : String(e));
    }
    setBusy(false);
  };

  return (
    <section id="google" className="rounded-2xl border border-line p-6 md:p-8">
      <h2 className="flex flex-wrap items-center gap-3 text-2xl font-bold">
        Google Analytics <Tag on={on}>{on ? "On" : "Not set up"}</Tag>
      </h2>
      <p className="mt-2 text-lg text-mute">Counts your visitors and shows how they found you.</p>
      {on ? (
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Link href="/admin/traffic" className="btn-iris">
            See your traffic
          </Link>
          <span className="text-mute">Sending to {s.ga_id}</span>
          {!g.checking && <Tag on={g.kept}>{g.kept ? "Stays connected" : "Asks every hour"}</Tag>}
          <button type="button" onClick={() => window.confirm("Stop sending visits to Google Analytics?") && void save({ ga_id: "", ga_property: "" }).catch((e) => setWrong(e.message))} className="min-h-[44px] font-semibold underline underline-offset-4">
            Turn off
          </button>
        </div>
      ) : (
        <ol className="mt-6 space-y-6">
          <Step n={1}>
            <p>
              <a href="https://analytics.google.com/analytics/web/#/provision" {...out} className={link}>
                Make an account in Google Analytics
              </a>
              . Use these answers:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-mute">
              <li>Account name: Learning Science Inc.</li>
              <li>Property name: DrLee.ai, Eastern time, US dollars</li>
              <li>Platform: Web, with the address https://drlee.ai</li>
            </ul>
            <p className="mt-2 text-mute">Accept Google&apos;s terms. You can skip the part about adding a tag. This site already does that.</p>
          </Step>
          <Step n={2}>
            <p>Connect the same Google account here.</p>
            <p className="mt-1 text-mute">The first time, Google may say it hasn&apos;t verified this app. It&apos;s your own site, so choose Advanced, then Go to DrLee.ai. Leave the Analytics box checked.</p>
            {g.connected ? (
              <p className="mt-3 font-semibold">Connected.</p>
            ) : (
              <button type="button" onClick={() => void g.connect()} disabled={g.busy} className={`btn-iris mt-3 ${small}`}>
                {g.busy ? "Waiting for Google..." : "Connect Google"}
              </button>
            )}
            {g.error && (
              <p role="alert" className="mt-3 font-semibold">
                {g.error}
              </p>
            )}
          </Step>
          <Step n={3}>
            <p>Pick DrLee.ai. That&apos;s it, and counting starts within a couple of minutes.</p>
            {g.connected && !wrong && !list && <Wait />}
            {list && (
              <div className="mt-2 flex flex-wrap items-end gap-3">
                <label className="min-w-[220px] flex-1 font-semibold">
                  Property
                  <select value={pick} onChange={(e) => setPick(e.target.value)} className={field}>
                    <option value="">{list.length ? "Choose one" : "None found. Do step 1 first"}</option>
                    {list.map(([id, n]) => (
                      <option key={id} value={id}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" disabled={!pick || busy} onClick={() => void use()} className={`btn-iris ${small}`}>
                  {busy ? "Saving..." : "Use this one"}
                </button>
                <button type="button" onClick={() => void find()} className={`btn-line ${small}`}>
                  Look again
                </button>
              </div>
            )}
          </Step>
        </ol>
      )}
      {on && !g.checking && !g.kept && (
        <div className="mt-6">
          {g.error && (
            <p role="alert" className="mb-4 font-semibold">
              {g.error}
            </p>
          )}
          <p className="font-semibold">To connect once and be done:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-mute">
            <li>
              In{" "}
              <a href="https://console.cloud.google.com/iam-admin/serviceaccounts?project=drlee-ai-website" {...out} className={link}>
                Google Cloud
              </a>
              , make a service account for the site, then add its email as a <strong className="text-ink">Viewer</strong> in Google Analytics.
            </li>
            <li>
              Make a JSON key for it. Paste everything in that file into Netlify as <strong className="text-ink">GOOGLE_SERVICE_ACCOUNT</strong>. It&apos;s secret, so paste it only there, then delete the file.
            </li>
            <li>In Netlify, open Deploys and choose Trigger deploy.</li>
          </ul>
        </div>
      )}
      {wrong && (
        <p role="alert" className="mt-5 font-semibold">
          {wrong}
        </p>
      )}
    </section>
  );
}

function PostHogCard({ s, save }: CardProps) {
  const on = !!s.posthog_token;
  const base = `https://${s.posthog_host === "eu" ? "eu" : "us"}.posthog.com`;
  const { data: st } = useLoad(() => api<{ posthog: boolean }>("status"));
  const [token, setToken] = useState(s.posthog_token ?? "");
  const [project, setProject] = useState(s.posthog_project ?? "");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");
  const go = async (x: Settings) => {
    setBusy(true);
    setWrong("");
    await save(x).catch((e) => setWrong(e.message));
    setBusy(false);
  };
  return (
    <section id="posthog" className="scroll-mt-6 rounded-2xl border border-line p-6 md:p-8">
      <h2 className="flex flex-wrap items-center gap-3 text-2xl font-bold">
        PostHog <Tag on={on}>{on ? "On" : "Not set up"}</Tag>
      </h2>
      <p className="mt-2 text-lg text-mute">Shows what people do on the site: what they click, where they stop, and recordings of visits.</p>
      <ol className="mt-6 space-y-6">
        <Step n={1}>
          <p>
            <a href="https://us.posthog.com/signup" {...out} className={link}>
              Make a PostHog account
            </a>{" "}
            in the US region, with a project named DrLee.ai. Skip the install steps. This site already has it.
          </p>
        </Step>
        <Step n={2}>
          <p>
            Open{" "}
            <a href={`${base}/settings/project#variables`} {...out} className={link}>
              your project settings
            </a>{" "}
            and copy these two things here. Neither one is secret.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void go({ posthog_token: token.trim(), posthog_project: project.trim() });
            }}
            className="mt-3 space-y-3"
          >
            <label className="block font-semibold">
              Project token (starts with phc_)
              <input value={token} onChange={(e) => setToken(e.target.value)} required pattern="\s*phc_[A-Za-z0-9]+\s*" title="It starts with phc_" autoComplete="off" spellCheck={false} className={field} />
            </label>
            <label className="block font-semibold">
              Project ID (a number)
              <input value={project} onChange={(e) => setProject(e.target.value)} required pattern="\s*\d+\s*" title="Just the number" inputMode="numeric" autoComplete="off" className={field} />
            </label>
            <button type="submit" disabled={busy || (token.trim() === s.posthog_token && project.trim() === s.posthog_project)} className={`btn-iris disabled:opacity-50 ${small}`}>
              {busy ? "Saving..." : on ? "Save changes" : "Turn on PostHog"}
            </button>
          </form>
        </Step>
        <Step n={3}>
          <p className="flex flex-wrap items-center gap-3">
            To see the numbers in this admin, PostHog needs a read-only key. {st && <Tag on={st.posthog}>{st.posthog ? "Key added" : "Not added"}</Tag>}
          </p>
          {st && !st.posthog && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-mute">
              <li>
                In PostHog, open{" "}
                <a href={`${base}/settings/user-api-keys`} {...out} className={link}>
                  Personal API keys
                </a>{" "}
                and make one with only <strong className="text-ink">Query: Read</strong>.
              </li>
              <li>
                In Netlify, add it as an environment variable named <strong className="text-ink">POSTHOG_KEY</strong>. This one is secret, so paste it only there.
              </li>
              <li>In Netlify, open Deploys and choose Trigger deploy.</li>
            </ul>
          )}
        </Step>
        {on && (
          <Step n={4}>
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={s.posthog_replay === "on"} disabled={busy} onChange={(e) => void go({ posthog_replay: e.target.checked ? "on" : "off" })} className="mt-1 h-5 w-5 shrink-0 accent-iris" />
              <span>
                Record visits, so you can watch them like a video.
                <span className="block text-mute">What people type is hidden. Also turn on Session replay in PostHog. Some states have strict rules about recording visitors, so ask a lawyer before you turn this on.</span>
              </span>
            </label>
          </Step>
        )}
      </ol>
      {wrong && (
        <p role="alert" className="mt-5 font-semibold">
          {wrong}
        </p>
      )}
      {on && (
        <button type="button" onClick={() => window.confirm("Stop sending visits to PostHog?") && void go({ posthog_token: "", posthog_project: "", posthog_replay: "" })} className="mt-6 min-h-[44px] font-semibold underline underline-offset-4">
          Turn off PostHog
        </button>
      )}
    </section>
  );
}

function SentryCard({ s, save }: CardProps) {
  const on = !!s.sentry_dsn;
  const { data: st } = useLoad(() => api<{ sentry: boolean }>("status"));
  const [dsn, setDsn] = useState(s.sentry_dsn ?? "");
  const [org, setOrg] = useState(s.sentry_org ?? "");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");
  const go = async (x: Settings) => {
    setBusy(true);
    setWrong("");
    await save(x).catch((e) => setWrong(e.message));
    setBusy(false);
  };
  return (
    <section id="sentry" className="scroll-mt-6 rounded-2xl border border-line p-6 md:p-8">
      <h2 className="flex flex-wrap items-center gap-3 text-2xl font-bold">
        Sentry <Tag on={on}>{on ? "On" : "Not set up"}</Tag>
      </h2>
      <p className="mt-2 text-lg text-mute">Tells you when something breaks for a visitor, before they write to you about it.</p>
      <ol className="mt-6 space-y-6">
        <Step n={1}>
          <p>
            In{" "}
            <a href="https://sentry.io/" {...out} className={link}>
              Sentry
            </a>
            , make a project for this site. Copy its DSN and your organization&apos;s short name here. Neither one is secret.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void go({ sentry_dsn: dsn.trim(), sentry_org: org.trim() });
            }}
            className="mt-3 space-y-3"
          >
            <label className="block font-semibold">
              DSN (starts with https://)
              <input value={dsn} onChange={(e) => setDsn(e.target.value)} required pattern="\s*https://[a-f0-9]{32}@o\d+\.ingest\.(us|de)\.sentry\.io/\d+\s*" title="It looks like https://...ingest.us.sentry.io/123" autoComplete="off" spellCheck={false} className={field} />
            </label>
            <label className="block font-semibold">
              Organization (the word before .sentry.io)
              <input value={org} onChange={(e) => setOrg(e.target.value)} required pattern="\s*[a-z0-9][a-z0-9\-]*\s*" title="Small letters, numbers and dashes" autoComplete="off" spellCheck={false} className={field} />
            </label>
            <button type="submit" disabled={busy || (dsn.trim() === s.sentry_dsn && org.trim() === s.sentry_org)} className={`btn-iris disabled:opacity-50 ${small}`}>
              {busy ? "Saving..." : on ? "Save changes" : "Turn on Sentry"}
            </button>
          </form>
        </Step>
        <Step n={2}>
          <p className="flex flex-wrap items-center gap-3">
            To see the errors in this admin, Sentry needs a read-only key. {st && <Tag on={st.sentry}>{st.sentry ? "Key added" : "Not added"}</Tag>}
          </p>
          {st && !st.sentry && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-mute">
              <li>
                In Sentry, open{" "}
                <a href="https://sentry.io/settings/account/api/auth-tokens/" {...out} className={link}>
                  Personal Tokens
                </a>{" "}
                and make one with <strong className="text-ink">Issue &amp; Event: Read</strong> and <strong className="text-ink">Organization: Read</strong>.
              </li>
              <li>
                In Netlify, add it as an environment variable named <strong className="text-ink">SENTRY_TOKEN</strong>. This one is secret, so paste it only there.
              </li>
              <li>In Netlify, open Deploys and choose Trigger deploy.</li>
            </ul>
          )}
        </Step>
      </ol>
      {wrong && (
        <p role="alert" className="mt-5 font-semibold">
          {wrong}
        </p>
      )}
      {on && (
        <button type="button" onClick={() => window.confirm("Stop telling Sentry about errors?") && void go({ sentry_dsn: "", sentry_org: "" })} className="mt-6 min-h-[44px] font-semibold underline underline-offset-4">
          Turn off Sentry
        </button>
      )}
    </section>
  );
}
