"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Behavior as BehaviorData } from "@/lib/admin";
import { eventGroups, keyEvents } from "@/lib/events";
import { google, useGoogle } from "./google";
import { api, Empty, field, Problem, rpc, small, Table, Tag, useLoad, useMe, Wait, when } from "./shared";

type Settings = Partial<Record<"ga_id" | "ga_property" | "posthog_token" | "posthog_project" | "posthog_host" | "posthog_replay", string>>;
const getSettings = () => rpc<Settings>("admin_settings");
const out = { target: "_blank", rel: "noopener noreferrer" };
const link = "font-semibold text-accent underline underline-offset-4";

const Days = ({ days, set }: { days: number; set: (n: number) => void }) => (
  <div role="group" aria-label="How far back" className="flex gap-2">
    {[7, 28, 90].map((n) => (
      <button key={n} type="button" aria-pressed={days === n} onClick={() => set(n)} className={`min-h-[44px] rounded-xl px-4 font-semibold ${days === n ? "bg-iris text-white" : "border border-line hover:bg-card"}`}>
        {n} days
      </button>
    ))}
  </div>
);

const Stats = ({ rows }: { rows: [string, string, string][] }) => (
  <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
    {rows.map(([n, what, means]) => (
      <div key={what} className="bg-paper p-6">
        <dt className="font-semibold">
          <span className="block text-4xl font-extrabold tracking-tight">{n}</span> {what}
        </dt>
        <dd className="mt-1 text-mute">{means}</dd>
      </div>
    ))}
  </dl>
);

/** A short ranked list with bars. The number is always written out. */
const Bars = ({ title, rows, none }: { title: string; rows: [string, number][]; none: string }) => {
  const top = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      {rows.length ? (
        <ol className="space-y-3">
          {rows.map(([name, n]) => (
            <li key={name}>
              <div className="flex justify-between gap-4">
                <span className="min-w-0 [overflow-wrap:anywhere]">{name || "Unknown"}</span>
                <span className="font-semibold tabular-nums">{n.toLocaleString("en-US")}</span>
              </div>
              <div aria-hidden className="mt-1 h-2 rounded-full bg-line">
                <div className="h-2 rounded-full bg-iris" style={{ width: `${Math.max(1, (n / top) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-mute">{none}</p>
      )}
    </section>
  );
};

const NeedsGoogle = ({ g, why }: { g: ReturnType<typeof useGoogle>; why: string }) => (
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
  </div>
);

// ---------------------------------------------------------------- Traffic (Google Analytics)

interface Report {
  rows?: { dimensionValues?: { value: string }[]; metricValues: { value: string }[] }[];
}
interface TrafficData {
  now: number;
  visitors: number;
  before: number;
  fresh: number;
  views: number;
  seconds: number;
  leads: number;
  checkouts: number;
  sales: number;
  days: [string, number][];
  pages: [string, number][];
  from: [string, number][];
  places: [string, number][];
  devices: [string, number][];
}

async function getTraffic(property: string, days: number): Promise<TrafficData> {
  const base = `https://analyticsdata.googleapis.com/v1beta/properties/${property}`;
  const range = [{ startDate: `${days - 1}daysAgo`, endDate: "today" }];
  const list = (dimension: string, metric: string, limit = 8) => ({ dateRanges: range, dimensions: [{ name: dimension }], metrics: [{ name: metric }], orderBys: [{ metric: { metricName: metric }, desc: true }], limit });
  const [a, b, live] = await Promise.all([
    google<{ reports: Report[] }>(`${base}:batchRunReports`, {
      requests: [
        { dateRanges: range, metrics: ["activeUsers", "newUsers", "screenPageViews", "averageSessionDuration"].map((name) => ({ name })) },
        { dateRanges: [{ startDate: `${days * 2 - 1}daysAgo`, endDate: `${days}daysAgo` }], metrics: [{ name: "activeUsers" }] },
        { dateRanges: range, dimensions: [{ name: "date" }], metrics: [{ name: "activeUsers" }], orderBys: [{ dimension: { dimensionName: "date" } }], keepEmptyRows: true, limit: 100 },
        list("pagePath", "screenPageViews", 10),
        list("eventName", "eventCount", 50),
      ],
    }),
    google<{ reports: Report[] }>(`${base}:batchRunReports`, { requests: [list("sessionSourceMedium", "sessions"), list("country", "activeUsers"), list("deviceCategory", "activeUsers", 4)] }),
    google<Report>(`${base}:runRealtimeReport`, { metrics: [{ name: "activeUsers" }] }),
  ]);
  const num = (r: Report | undefined, i = 0) => Number(r?.rows?.[0]?.metricValues[i]?.value ?? 0);
  const pairs = (r?: Report) => (r?.rows ?? []).map((x) => [x.dimensionValues![0].value, Number(x.metricValues[0].value)] as [string, number]);
  const events = new Map(pairs(a.reports[4]));
  const seen = new Map(pairs(a.reports[2]));
  // Google leaves out days with no visits, so fill them in as zero.
  const each: [string, number][] = Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 864e5);
    const key = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    return [d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), seen.get(key) ?? 0];
  });
  return {
    now: num(live),
    visitors: num(a.reports[0]),
    fresh: num(a.reports[0], 1),
    views: num(a.reports[0], 2),
    seconds: num(a.reports[0], 3),
    before: num(a.reports[1]),
    leads: events.get("generate_lead") ?? 0,
    checkouts: events.get("begin_checkout") ?? 0,
    sales: events.get("purchase") ?? 0,
    days: each,
    pages: pairs(a.reports[3]),
    from: pairs(b.reports[0]).map(([n, x]) => [n === "(direct) / (none)" ? "Typed it in, or unknown" : n, x]),
    places: pairs(b.reports[1]),
    devices: pairs(b.reports[2]).map(([n, x]) => [n === "desktop" ? "Computer" : n === "mobile" ? "Phone" : n === "tablet" ? "Tablet" : n, x]),
  };
}

const NotSetUp = ({ what }: { what: string }) => (
  <div className="max-w-[640px] rounded-2xl border border-line p-6 text-lg">
    <p>{what} isn&apos;t set up yet. It takes a few minutes, one time.</p>
    <Link href="/admin/connections" className="btn-iris mt-5 text-base">
      Set it up
    </Link>
  </div>
);

export function Traffic() {
  const g = useGoogle();
  const { data: s, error, load } = useLoad(getSettings);
  const [days, setDays] = useState(28);
  const [t, setT] = useState<TrafficData | null>(null);
  const [wrong, setWrong] = useState("");
  const property = s?.ga_property;

  const get = useCallback(() => {
    if (!property || !g.connected) return;
    let here = true;
    setWrong("");
    setT(null);
    getTraffic(property, days)
      .then((x) => here && setT(x))
      .catch((e) => here && setWrong(e.message));
    return () => {
      here = false;
    };
  }, [property, days, g.connected]);
  useEffect(() => get(), [get]);

  if (error) return <Problem text={error} retry={() => void load()} />;
  if (!s) return <Wait />;
  if (!property) return <NotSetUp what="Google Analytics" />;
  if (!g.connected) return <NeedsGoogle g={g} why="Connect your Google account to see your numbers here. Google asks for this about once an hour, to keep them private." />;

  const peak = Math.max(1, ...(t?.days ?? []).map((d) => d[1]));
  const diff = t && t.before ? Math.round(((t.visitors - t.before) / t.before) * 100) : null;
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Days days={days} set={setDays} />
        <a href="https://analytics.google.com/" {...out} className={link}>
          Open Google Analytics
        </a>
      </div>
      {wrong ? (
        <Problem text={wrong} retry={() => void get()} />
      ) : !t ? (
        <Wait />
      ) : (
        <>
          <p role="status" className="text-lg">
            <strong>{t.now === 0 ? "Nobody is" : t.now === 1 ? "1 person is" : `${t.now} people are`} on the site right now</strong> (the last 30 minutes).
          </p>
          <Stats
            rows={[
              [t.visitors.toLocaleString("en-US"), t.visitors === 1 ? "visitor" : "visitors", diff === null ? `People who came in the last ${days} days.` : diff === 0 ? `Same as the ${days} days before.` : `${Math.abs(diff)}% ${diff > 0 ? "more" : "fewer"} than the ${days} days before.`],
              [t.fresh.toLocaleString("en-US"), "came for the first time", "New people finding you."],
              [t.views.toLocaleString("en-US"), "pages opened", t.visitors ? `About ${(t.views / t.visitors).toFixed(1)} per person. More means they're looking around.` : "How much people look around."],
              [t.seconds >= 60 ? `${Math.floor(t.seconds / 60)} min ${Math.round(t.seconds % 60)} sec` : `${Math.round(t.seconds)} sec`, "in an average visit", "Longer usually means they're reading."],
            ]}
          />
          <section>
            <h2 className="mb-3 text-xl font-bold">Visitors each day</h2>
            <div role="img" aria-label={`Visitors each day. The busiest had ${peak}.`} className="flex h-44 items-end gap-[2px] border-b border-line">
              {t.days.map(([d, n]) => (
                <div key={d} title={`${d}: ${n}`} className="flex h-full min-w-0 flex-1 items-end hover:bg-card">
                  <div className="w-full rounded-t bg-iris" style={{ height: `${(n / peak) * 100}%` }} />
                </div>
              ))}
            </div>
            <p className="mt-2 flex justify-between text-sm text-mute">
              <span>{t.days[0][0]}</span>
              <span>Busiest day: {peak === 1 && !t.visitors ? 0 : peak}</span>
              <span>Today</span>
            </p>
          </section>
          <section>
            <h2 className="mb-3 text-xl font-bold">What they did</h2>
            <p className="text-lg">
              {t.leads} signed up for the newsletter, {t.checkouts} started checkout and {t.sales} bought. Your exact sales are on the{" "}
              <Link href="/admin/sales" className={link}>
                Sales page
              </Link>
              .
            </p>
          </section>
          <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
            <Bars title="Most opened pages" rows={t.pages} none="No pages yet." />
            <Bars title="How they found you" rows={t.from} none="Nothing yet." />
            <Bars title="Where they are" rows={t.places} none="Nothing yet." />
            <Bars title="What they're on" rows={t.devices} none="Nothing yet." />
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Events (Google Analytics)

async function getEvents(property: string, days: number) {
  const r = await google<Report>(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`, {
    dateRanges: [{ startDate: `${days - 1}daysAgo`, endDate: "today" }],
    dimensions: [{ name: "eventName" }],
    metrics: [{ name: "eventCount" }, { name: "totalUsers" }],
    limit: 250,
  });
  return new Map((r.rows ?? []).map((x) => [x.dimensionValues![0].value, { times: Number(x.metricValues[0].value), people: Number(x.metricValues[1].value) }]));
}

export function Events() {
  const g = useGoogle();
  const { data: s, error, load } = useLoad(getSettings);
  const [days, setDays] = useState(28);
  const [seen, setSeen] = useState<Awaited<ReturnType<typeof getEvents>> | null>(null);
  const [wrong, setWrong] = useState("");
  const property = s?.ga_property;
  const get = useCallback(() => {
    if (!property || !g.connected) return;
    let here = true;
    setWrong("");
    setSeen(null);
    getEvents(property, days)
      .then((x) => here && setSeen(x))
      .catch((e) => here && setWrong(e.message));
    return () => {
      here = false;
    };
  }, [property, days, g.connected]);
  useEffect(() => get(), [get]);

  if (error) return <Problem text={error} retry={() => void load()} />;
  if (!s) return <Wait />;
  const known = new Set(eventGroups.flatMap((x) => x.events.map((e) => e[0])));
  const extra = Array.from(seen?.keys() ?? []).filter((n) => !known.has(n));
  const count = (name: string, k: "times" | "people") => (seen ? (seen.get(name)?.[k] ?? 0).toLocaleString("en-US") : "");
  const all = extra.length ? [...eventGroups, { name: "Others Google counts by itself", events: extra.map((n) => [n, n.replace(/_/g, " "), ""] as [string, string, string]) }] : eventGroups;
  return (
    <div className="space-y-10">
      {!property ? <NotSetUp what="Google Analytics" /> : !g.connected ? <NeedsGoogle g={g} why="Connect your Google account to see the counts. The list below is everything being recorded." /> : <Days days={days} set={setDays} />}
      {wrong && <Problem text={wrong} retry={() => void get()} />}
      {all.map((x) => (
        <section key={x.name}>
          <h2 className="mb-3 text-xl font-bold">{x.name}</h2>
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
  const [d, setD] = useState<BehaviorData | null>(null);
  const [wrong, setWrong] = useState("");
  const token = s?.posthog_token;
  const get = useCallback(() => {
    if (!token) return;
    let here = true;
    setD(null);
    setWrong("");
    api<BehaviorData>(`behavior?days=${days}`)
      .then((x) => here && setD(x))
      .catch((e) => here && setWrong(e.message));
    return () => {
      here = false;
    };
  }, [days, token]);
  useEffect(() => get(), [get]);

  if (e1) return <Problem text={e1} retry={() => void load()} />;
  if (!s) return <Wait />;
  if (!token) return <NotSetUp what="PostHog" />;
  const home = `https://${s.posthog_host === "eu" ? "eu" : "us"}.posthog.com${s.posthog_project ? `/project/${s.posthog_project}` : ""}`;
  const more: [string, string, string][] = [
    ["Recordings", s.posthog_replay === "on" ? "Watch real visits like a video. What people type is hidden." : "Off right now. You can turn them on in Connections.", `${home}/replay`],
    ["Heatmaps", "See where people click and how far they scroll.", `${home}/heatmaps`],
    ["Feature flags and experiments", "Show a new headline to half your visitors and see which one wins.", `${home}/experiments`],
    ["Surveys", "Ask visitors one quick question.", `${home}/surveys`],
  ];
  const steps: [string, number][] = d?.ready ? [["Came to the site", d.visitors], ["Opened a masterclass", d.looked], ["Started checkout", d.checkout], ["Bought", d.bought]] : [];
  return (
    <div className="space-y-10">
      <Days days={days} set={setDays} />
      {wrong ? (
        <Problem text={wrong} retry={() => void get()} />
      ) : !d ? (
        <Wait />
      ) : !d.ready ? (
        <div className="max-w-[640px] rounded-2xl border border-line p-6 text-lg">
          <p>PostHog is collecting visits. To show the numbers here, it needs one more key.</p>
          <Link href="/admin/connections#posthog" className="btn-iris mt-5 text-base">
            Add the key
          </Link>
        </div>
      ) : (
        <>
          <section>
            <h2 className="mb-3 text-xl font-bold">From visitor to buyer</h2>
            <ol className="divide-y divide-line border-y border-line">
              {steps.map(([what, n], i) => {
                const prev = i ? steps[i - 1][1] : 0;
                return (
                  <li key={what} className="grid gap-x-6 py-4 sm:grid-cols-[220px_90px_1fr] sm:items-center">
                    <span className="font-semibold">{what}</span>
                    <span className="text-2xl font-extrabold tabular-nums">{n.toLocaleString("en-US")}</span>
                    <span className="text-mute">{i && prev ? `${Math.round((n / prev) * 100)} of every 100 people from the step before` : i ? "" : `People in the last ${days} days`}</span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-mute">The biggest drop is the place to fix first.</p>
          </section>
          <Stats
            rows={[
              [d.signedUp.toLocaleString("en-US"), "joined the newsletter", "From any of the sign-up forms."],
              [d.rage.toLocaleString("en-US"), "annoyed clicks", "Someone clicked the same spot over and over. Usually something looks clickable and isn't."],
            ]}
          />
          <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
            <Bars title="What people click most" rows={d.clicks} none="No clicks yet." />
            <Bars title="Pages with annoyed clicks" rows={d.ragePages} none="None. That's good." />
          </div>
        </>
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

// ---------------------------------------------------------------- Site health (Lighthouse)

type Device = "mobile" | "desktop";
interface Health {
  scores: { performance: number; accessibility: number; "best-practices": number; seo: number };
  lcp: number;
  cls: number;
  tbt: number;
  fixes: { title: string; note: string; kind: string }[];
}
interface Check {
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
const grade = (n: number) => (n >= 90 ? "Good" : n >= 50 ? "Needs work" : "Poor");
const healthPages: [string, string][] = [
  ["/", "Front page"],
  ["/catalog", "All masterclasses"],
  ["/courses/the-10x-developer", "A masterclass page (Say It, Ship It)"],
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
  const last = data?.find((c) => c.path === path && c.device === device);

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
  return (
    <div className="space-y-10">
      {!g.connected && <NeedsGoogle g={g} why="Connect your Google account to run a check. It's free, and Google asks again about once an hour." />}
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
          <section>
            <h2 className="mb-4 text-xl font-bold">
              {nameOf(path)}, {device === "mobile" ? "phone" : "computer"} <span className="font-normal text-mute">{when(last.at)}</span>
            </h2>
            <Stats rows={(Object.keys(kinds) as Kind[]).map((k) => [String(last.result.scores[k]), `${kinds[k]}: ${grade(last.result.scores[k]).toLowerCase()}`, meaning[k]])} />
          </section>
          <section>
            <h2 className="mb-3 text-xl font-bold">What a visitor feels</h2>
            <Table
              head={["What", "Result", "Goal", "Status"]}
              rows={[
                ["The main thing shows up", `${(last.result.lcp / 1000).toFixed(1)} seconds`, "2.5 seconds or less", last.result.lcp <= 2500],
                ["The page freezes while loading", `${Math.round(last.result.tbt)} milliseconds`, "200 or less", last.result.tbt <= 200],
                ["Things jump around", last.result.cls.toFixed(2), "0.10 or less", last.result.cls <= 0.1],
              ].map(([a, b, c, ok]) => ({ key: String(a), cells: [a, b, c, <Tag key="t" on={!!ok}>{ok ? "Good" : "Needs work"}</Tag>] }))}
            />
          </section>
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
      {data.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Past checks, out of 100</h2>
          <Table
            head={["When", "Page", "On", "Speed", "Easy to use", "Built safely", "Found by Google"]}
            rows={data.slice(0, 20).map((c) => ({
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

const Step = ({ n, children }: { n: number; children: React.ReactNode }) => (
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
      <PostHogCard s={s} save={save} />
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
