"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdDraft, AdPlan, AdsData, BLOCKED, Campaign, CAMPUSES, EVERYWHERE, KeywordSet, LIMITS, Place, placeKey, plainReview, plainStatus, planProblem, sharePct, Slice, TAG, typicalBid } from "@/lib/ads";
import type { Sale } from "@/lib/admin";
import { Card, Columns, Funnel, RankBars, Split, Stat } from "@/components/charts/charts";
import { AdsSetup, adsUrl } from "./AdsSetup";
import { google, useGoogle } from "./google";
import { Days, link, out } from "./insights";
import { PLAN_KEY } from "./Keywords";
import { api, Empty, field, getSales, Problem, rpc, small, Table, Tag, useMe, Wait } from "./shared";

type Ready = Extract<AdsData, { state: "ready" }>;
type Visits = Map<string, { visits: number; leads: number; checkouts: number }>;
const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const num = (n: number) => n.toLocaleString("en-US");
/** Out of every 100 people who saw it, how many clicked. */
const rate = (clicks: number, shown: number) => (shown ? `${((clicks / shown) * 100).toFixed(1)}%` : "-");
const nice = (iso: string) => (iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) : "-");

/** What people did after the click, from Google Analytics, by campaign number. */
async function getVisits(property: string, days: number): Promise<Visits> {
  type R = { rows?: { dimensionValues: { value: string }[]; metricValues: { value: string }[] }[] };
  const dateRanges = [{ startDate: `${days - 1}daysAgo`, endDate: "today" }];
  const ours = { filter: { fieldName: "sessionManualSourceMedium", stringFilter: { value: "google / cpc" } } };
  const { reports } = await google<{ reports: R[] }>(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:batchRunReports`, {
    requests: [
      { dateRanges, dimensions: [{ name: "sessionManualCampaignName" }], metrics: [{ name: "sessions" }], dimensionFilter: ours, limit: 200 },
      { dateRanges, dimensions: [{ name: "sessionManualCampaignName" }, { name: "eventName" }], metrics: [{ name: "eventCount" }], dimensionFilter: { andGroup: { expressions: [ours, { filter: { fieldName: "eventName", inListFilter: { values: ["generate_lead", "join_waitlist", "begin_checkout"] } } }] } }, limit: 500 },
    ],
  });
  const map: Visits = new Map();
  const at = (campaign: string) => {
    const id = campaign.match(TAG)?.[2];
    if (!id) return null;
    if (!map.has(id)) map.set(id, { visits: 0, leads: 0, checkouts: 0 });
    return map.get(id)!;
  };
  reports[0].rows?.forEach((r) => {
    const x = at(r.dimensionValues[0].value);
    if (x) x.visits += Number(r.metricValues[0].value);
  });
  reports[1].rows?.forEach((r) => {
    const x = at(r.dimensionValues[0].value);
    if (x) x[r.dimensionValues[1].value === "begin_checkout" ? "checkouts" : "leads"] += Number(r.metricValues[0].value);
  });
  return map;
}

export default function Ads() {
  const me = useMe();
  const g = useGoogle();
  const [days, setDays] = useState(28);
  const [d, setD] = useState<AdsData | null>(null);
  const [visits, setVisits] = useState<Visits | null>(null);
  const [sales, setSales] = useState<Sale[] | null>(null);
  const [property, setProperty] = useState("");
  const [wrong, setWrong] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const boss = me.role !== "manager";

  const load = useCallback((): (() => void) => {
    let here = true;
    setWrong("");
    api<AdsData>(`ads?days=${days}`).then((x) => here && setD(x)).catch((e) => here && setWrong(e.message));
    return () => {
      here = false;
    };
  }, [days]);
  useEffect(() => load(), [load]);
  useEffect(() => {
    getSales().then((x) => setSales(x.sales)).catch((): void => undefined);
    rpc<{ ga_property?: string }>("admin_settings").then((s) => setProperty(s.ga_property ?? "")).catch((): void => undefined);
  }, []);
  useEffect(() => {
    if (!property || !g.connected) return;
    let here = true;
    getVisits(property, days).then((x) => here && setVisits(x)).catch(() => here && setVisits(null));
    return () => {
      here = false;
    };
  }, [property, g.connected, days]);

  const act = async (body: object, done: string) => {
    setBusy(true);
    setNote("");
    try {
      await api("ads", { method: "PATCH", body });
      setNote(done);
      load();
    } catch (e) {
      setNote((e as Error).message);
    }
    setBusy(false);
  };
  const flip = (c: Campaign): void => {
    if (c.on) return void act({ id: c.id, on: false }, `${c.name} is off. It can take Google a few minutes.`);
    if (window.confirm(`Turn on "${c.name}"?\n\nGoogle will charge your card, up to ${usd(c.total ?? 0)} in total. You can turn it off any time, but clicks you've already had are yours to pay for.`)) void act({ id: c.id, on: true, total: c.total }, `${c.name} is on. Google usually reviews a new ad within a day before it shows.`);
  };

  const since = Date.now() / 1000 - days * 86400;
  const paid = (sales ?? []).filter((s) => s.status === "paid" && s.ad && s.at >= since);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Days days={days} set={setDays} />
        <div className="flex flex-wrap items-center gap-x-6">
          <a href={adsUrl} {...out} className={link}>
            Open Google Ads
          </a>
        </div>
      </div>
      {wrong && <Problem text={wrong} retry={() => void load()} />}
      {note && (
        <p role="status" className="rounded-2xl border border-line bg-card p-4 font-semibold">
          {note}
        </p>
      )}
      {!d ? !wrong && <Wait /> : d.state !== "ready" ? <AdsSetup why={d} /> : <Results d={d} days={days} visits={visits} paid={paid} hasSales={!!sales} act={boss && !busy ? { flip, block: (id, text) => void act({ id, block: text }, `Your ad won't show for "${text}" anymore.`) } : null} />}
      {boss && <Builder ready={d?.state === "ready"} made={(name) => { setNote(`${name} is ready and switched off. Look it over, then turn it on when you want it to start.`); load(); }} />}
    </div>
  );
}

/** One ad that's on: where it is between "switched on" and "people are clicking", in plain words. */
function Progress({ c, days }: { c: Campaign; days: number }) {
  const r = c.review?.is;
  const steps: [string, "done" | "now" | "bad" | "next", string][] = [
    ["Switched on", "done", plainStatus(c)],
    ["Checked by Google", r === "approved" || r === "limited" ? "done" : r === "refused" || r === "none" ? "bad" : "now", plainReview(c.review)],
    ["Shown to people", c.shown ? "done" : "next", c.shown ? `${num(c.shown)} ${c.shown === 1 ? "time" : "times"} in the last ${days} days.` : "Not yet."],
    ["Clicked", c.clicks ? "done" : "next", c.clicks ? `${num(c.clicks)} ${c.clicks === 1 ? "click" : "clicks"}, ${rate(c.clicks, c.shown)} of the times it was shown.` : "Not yet. You only pay when someone clicks."],
  ];
  const { shown, budget, rank } = c.reach ?? { shown: null, budget: null, rank: null };
  const big = (budget ?? 0) > (rank ?? 0);
  return (
    <section className="rounded-2xl border border-line p-5 md:p-6">
      <h3 className="text-xl font-bold">{c.name}</h3>
      <ol className="mt-5 grid gap-5 md:grid-cols-4">
        {steps.map(([name, is, say], i) => (
          <li key={name} className="flex gap-3 md:block">
            <span aria-hidden className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-bold ${is === "done" ? "bg-iris text-white" : is === "next" ? "border border-line text-mute" : "border-2 border-accent text-accent"}`}>{is === "done" ? "✓" : is === "bad" ? "!" : i + 1}</span>
            <div className="min-w-0 md:mt-3">
              <p className="font-semibold">
                {name}
                <span className="sr-only">{is === "done" ? " (done)" : is === "bad" ? " (problem)" : is === "now" ? " (happening now)" : " (not yet)"}</span>
              </p>
              <p className="text-mute">{say}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-6 border-t border-line pt-5">
        <h4 className="font-semibold">Out of every 100 searches you could have shown for</h4>
        {shown === null ? (
          <p className="mt-1 text-mute">{c.reach ? "Google fills this in after enough searches, often a day or two later." : "Google didn't answer this one. Try again in a few minutes."}</p>
        ) : (
          <div className="mt-3">
            <Split parts={[["You showed", Math.round(shown)], ["Missed, budget too small", Math.round(budget ?? 0)], ["Missed, ranked too low", Math.round(rank ?? 0)]]} />
            {!!(budget || rank) && <p className="mt-3 text-mute">{big ? "Budget is the bigger reason: the money runs out before the searches do." : "Ranking is the bigger reason: others bid more, or Google likes their ad or page better."}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

const slow = "Google didn't answer this one. Try again in a few minutes.";
function Who({ title, note, head, rows, children }: { title: string; note: string; head: string; rows: Slice[] | null; children: (rows: Slice[]) => React.ReactNode }) {
  return (
    <Card title={title} note={note} head={[head, "Shown", "Clicks", "Click rate", "Spent"]} rows={(rows ?? []).filter((x) => x[1]).map(([name, shown, clicks, spent]) => [name, shown, clicks, rate(clicks, shown), usd(spent)])}>
      {!rows ? <p className="viz-note">{slow}</p> : rows.some((x) => x[1]) ? children(rows) : <p className="viz-note">Nothing yet. This fills in once your ad has been shown.</p>}
    </Card>
  );
}

function Results({ d, days, visits, paid, hasSales, act }: { d: Ready; days: number; visits: Visits | null; paid: Sale[]; hasSales: boolean; act: { flip: (c: Campaign) => void; block: (id: string, text: string) => void } | null }) {
  const idOf = (s: Sale) => s.ad!.campaign.match(TAG)?.[2];
  const sum = (f: (c: Campaign) => number) => d.campaigns.reduce((n, c) => n + f(c), 0);
  const spent = sum((c) => c.spent), clicks = sum((c) => c.clicks), shown = sum((c) => c.shown);
  const all = Array.from(visits?.values() ?? []);
  const seen = (k: "visits" | "leads" | "checkouts") => all.reduce((n, x) => n + x[k], 0);
  const earned = paid.reduce((n, s) => n + s.cents, 0) / 100;
  const nameOf = (id: string) => d.campaigns.find((c) => c.id === id)?.name ?? "An older campaign";
  if (!d.campaigns.length) return <Empty>Connected to {d.account.name} ({d.account.id}). No ads yet. Make your first one below.</Empty>;
  return (
    <div className="space-y-6">
      {d.account.test && <p className="rounded-2xl border border-line p-4">This is a Google test account, so its ads never really show.</p>}
      {d.campaigns.filter((c) => c.on).map((c) => (
        <Progress key={c.id} c={c} days={days} />
      ))}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Spent" value={usd(spent)} trend={d.daily.map((x) => x[1])} means="What Google has charged for clicks." />
        <Stat label="Clicks" value={num(clicks)} trend={d.daily.map((x) => x[2])} means="People who came to your page from the ad." />
        <Stat label="Times shown" value={num(shown)} means="How often your ad was on someone's screen. Free." />
        <Stat label="Click rate" value={rate(clicks, shown)} means={shown ? `${((clicks / shown) * 100).toFixed(1)} clicks for every 100 times it was shown. Higher means the ad fits the search.` : "Nobody has seen it yet."} />
        <Stat label="Each click cost" value={clicks ? usd(spent / clicks) : "-"} means="Lower is better, if they're the right people." />
        <Stat label="Sales from ads" value={hasSales ? usd(earned) : "-"} means={spent && earned ? `${usd(earned / spent)} back for every $1 spent.` : "From Stripe, matched to the ad that brought them."} />
      </div>
      <section>
        <h2 className="mb-4 text-2xl font-bold">Your ads</h2>
        <Table
          head={["Campaign", "Status", "Spent of budget", "Runs", "Shown", "Clicks", "Click rate", "Visits", "Leads", "Sales", ""]}
          rows={d.campaigns.map((c) => {
            const v = visits?.get(c.id), s = paid.filter((x) => idOf(x) === c.id);
            return {
              key: c.id,
              cells: [
                <strong key="n">{c.name}</strong>,
                <Tag key="s" on={c.on}>{c.on ? c.status : "Off"}</Tag>,
                <span key="b">{usd(c.spentEver)} of {c.total !== null ? usd(c.total) : `${usd(c.daily ?? 0)} a day`}
                  {!!c.total && <span aria-hidden className="mt-1 block h-2 w-full min-w-[90px] rounded bg-card"><span className="block h-2 rounded bg-iris" style={{ width: `${Math.min(100, (c.spentEver / c.total) * 100)}%` }} /></span>}
                </span>,
                `${nice(c.start)} to ${c.end ? nice(c.end) : "no end"}`,
                num(c.shown),
                num(c.clicks),
                rate(c.clicks, c.shown),
                visits ? num(v?.visits ?? 0) : "-",
                visits ? num(v?.leads ?? 0) : "-",
                hasSales ? (s.length ? `${s.length}, ${usd(s.reduce((n, x) => n + x.cents, 0) / 100)}` : "0") : "-",
                c.on || (c.total !== null && c.slug) ? (
                  <button key="f" type="button" disabled={!act} onClick={() => act?.flip(c)} className={`${c.on ? "btn-line" : "btn-iris"} ${small}`}>
                    {c.on ? "Turn off" : "Turn on"}
                  </button>
                ) : (
                  <span key="g" className="text-mute">Made in Google Ads</span>
                ),
              ],
            };
          })}
        />
        <p className="mt-3 text-mute">Visits and leads come from Google Analytics, so they miss people who turned measuring off.</p>
      </section>
      <section>
        <h2 className="mb-1 text-2xl font-bold">Your keywords</h2>
        <p className="mb-4 text-mute">When someone searches one of these, your ad can show. Impression share is how often it did, out of all the times it could have.</p>
        {d.keywords.length ? (
          <>
            <div className="hidden md:block">
              <Table
                head={["Keyword", "Right now", "Shown", "Clicks", "Click rate", "Spent", "Each click", "Impression share", "Top of page share", "Sales"]}
                rows={d.keywords.map((k) => ({ key: k.campaign + k.text, cells: [<strong key="k" title={nameOf(k.campaign)}>{k.text}</strong>, k.note, num(k.shown), num(k.clicks), rate(k.clicks, k.shown), <span key="m" className="whitespace-nowrap">{usd(k.spent)}</span>, k.clicks ? usd(k.spent / k.clicks) : "-", sharePct(k.share), sharePct(k.top), hasSales ? num(paid.filter((s) => idOf(s) === k.campaign && s.ad!.term.toLowerCase() === k.text.toLowerCase()).length) : "-"] }))}
              />
            </div>
            <ul className="divide-y divide-line rounded-2xl border border-line md:hidden">
              {d.keywords.map((k) => (
                <li key={k.campaign + k.text} className="px-4 py-3">
                  <p className="flex items-baseline justify-between gap-4">
                    <strong className="min-w-0 [overflow-wrap:anywhere]">{k.text}</strong>
                    <span className="shrink-0">{usd(k.spent)}</span>
                  </p>
                  <p className="text-mute">{k.shown ? `Shown ${num(k.shown)}, clicked ${num(k.clicks)} (${rate(k.clicks, k.shown)})${k.clicks ? `, ${usd(k.spent / k.clicks)} a click` : ""}` : `${k.note}. Not shown yet.`}</p>
                  {k.share !== null && <p className="text-mute">Impression share: {sharePct(k.share).toLowerCase()}</p>}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Empty>No keywords in an ad that&apos;s on.</Empty>
        )}
      </section>
      <section>
        <h2 className="mb-1 text-2xl font-bold">What they really typed</h2>
        <p className="mb-4 text-mute">See one that would never buy? Block it, and your money goes to the others.</p>
        {d.searches.length ? (
          <Table
            head={["Search", "Shown", "Clicks", "Click rate", "Spent", ""]}
            rows={d.searches.map((s) => ({
              key: s.campaign + s.text,
              cells: [<strong key="s">{s.text}</strong>, num(s.shown), num(s.clicks), rate(s.clicks, s.shown), usd(s.spent), /EXCLUDED/.test(s.state) ? <Tag key="x">Blocked</Tag> : <button key="b" type="button" disabled={!act} onClick={() => act?.block(s.campaign, s.text)} aria-label={`Block ${s.text}`} className={`btn-line ${small}`}>Block</button>],
            }))}
          />
        ) : (
          <Empty>Nothing yet. Google lists a search once enough people have typed it.</Empty>
        )}
      </section>
      <section>
        <h2 className="mb-4 text-2xl font-bold">Who sees it, and when</h2>
        <div className="grid gap-6 xl:grid-cols-3">
          <Who title="Phone or computer" note="Times shown on each." head="Device" rows={d.devices}>
            {(rows) => <RankBars rows={rows.map((x) => [x[0], x[1]])} />}
          </Who>
          <Who title="Where they were" note="Times shown, top 10 states." head="Place" rows={d.places}>
            {(rows) => <RankBars rows={rows.map((x) => [x[0], x[1]])} />}
          </Who>
          <Who title="Time of day" note="Times shown in each hour, in your ads account's time." head="Hour" rows={d.hours}>
            {(rows) => <Columns data={rows.map((x) => [x[0], x[1]])} unit="times shown" />}
          </Who>
        </div>
      </section>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="From seeing the ad to buying" note="The biggest drop is the part to work on first." head={["Step", "People"]} rows={[["Saw the ad", shown], ["Clicked", clicks], ["Started checkout", seen("checkouts")], ["Bought", paid.length]]}>
          <Funnel steps={[["Saw the ad", shown], ["Clicked", clicks], ["Started checkout", seen("checkouts")], ["Bought", paid.length]]} />
        </Card>
        <Card title="Spent each day" note="Google can spend more on one day and less on the next, but never more than the campaign's total." head={["Day", "Spent", "Clicks"]} rows={d.daily.map(([l, a, b]) => [l, usd(a), b])}>
          <Columns data={d.daily.map((x) => [x[0], x[1]])} show={(n) => `$${n}`} />
        </Card>
      </div>
    </div>
  );
}

/** Picks where the ad shows: the whole country, or places from Google's own list. */
function Where({ places, set, ready }: { places: Place[]; set: (p: Place[]) => void; ready: boolean }) {
  const [find, setFind] = useState("");
  const [found, setFound] = useState<Place[] | null>(null);
  const [say, setSay] = useState("");
  const all = placeKey(EVERYWHERE);
  // A smaller place inside the whole country changes nothing, so picking one takes the country out.
  const add = (more: Place[]) => set([...places.filter((p) => placeKey(p) !== all && !more.some((m) => placeKey(m) === placeKey(p))), ...more]);
  const look = async () => {
    if (!find.trim()) return;
    setSay("Looking...");
    setFound(null);
    try {
      const r = await api<{ places: Place[] }>(`ads?place=${encodeURIComponent(find.trim())}`);
      setFound(r.places);
      setSay(r.places.length ? "" : "Google doesn't have that one. Try the city or ZIP code.");
    } catch (e) {
      setSay((e as Error).message);
    }
  };
  return (
    <fieldset>
      <legend className="font-semibold">Where it shows</legend>
      <ul className="mt-2 flex flex-wrap gap-2">
        {places.map((p) => (
          <li key={placeKey(p)} className="flex items-center gap-1 rounded-full border border-line bg-card pl-4">
            <span>
              {p.name}
              {p.at && <span className="text-mute">, {p.at[2]} mile around</span>}
            </span>
            <button type="button" aria-label={`Take out ${p.name}`} onClick={() => set(places.filter((x) => x !== p))} className="h-11 w-11 text-xl text-mute hover:text-ink">
              ×
            </button>
          </li>
        ))}
        {!places.length && <li className="text-mute">Nowhere yet.</li>}
      </ul>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={() => set([EVERYWHERE])} className={`btn-line ${small}`}>
          Whole United States
        </button>
        <button type="button" onClick={() => add(CAMPUSES)} className={`btn-line ${small}`}>
          South Florida campuses
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="min-w-[220px] flex-1">
          Add a city, county, ZIP code or campus
          <input value={find} onChange={(e) => setFind(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), ready && void look())} className={field} />
        </label>
        <button type="button" disabled={!ready || !find.trim()} onClick={() => void look()} className="btn-line">
          Find it
        </button>
      </div>
      <p role="status" className={say ? "mt-2" : "sr-only"}>
        {say}
      </p>
      {!!found?.length && (
        <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
          {found.map((p) => (
            <li key={placeKey(p)} className="flex items-center justify-between gap-3 px-4 py-2">
              <span>
                {p.name} <span className="text-mute">{[p.kind, p.reach && `about ${num(p.reach)} people`].filter(Boolean).join(", ")}</span>
              </span>
              <button type="button" onClick={() => (add([p]), setFound(null), setFind(""))} aria-label={`Add ${p.name}`} className={`btn-line ${small}`}>
                Add
              </button>
            </li>
          ))}
        </ul>
      )}
      {places.some((p) => p.at || p.kind === "University") && <p className="mt-3 text-mute">Google can&apos;t pick out professors. Most people on a campus are students, so use keywords only a teacher would type.</p>}
    </fieldset>
  );
}

const lines = (t: string) => t.split("\n").map((x) => x.trim()).filter(Boolean);

function Builder({ ready, made }: { ready: boolean; made: (name: string) => void }) {
  const { classes } = useMe();
  const [slug, setSlug] = useState("get-traffic-to-your-app");
  const [heads, setHeads] = useState("");
  const [descs, setDescs] = useState("");
  const [keys, setKeys] = useState("");
  const [blocked, setBlocked] = useState(BLOCKED.join("\n"));
  const [total, setTotal] = useState(30);
  const [days, setDays] = useState(6);
  const [maxClick, setMaxClick] = useState(5);
  const [places, setPlaces] = useState<Place[]>([EVERYWHERE]);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");

  const start = useCallback((s: string, words?: string[]) => {
    setSlug(s);
    setWrong("");
    return api<{ set: KeywordSet; draft: AdDraft; asks: string[] }>(`keywords?class=${s}`)
      .then((x) => {
        setHeads(x.draft.headlines.join("\n"));
        setDescs(x.draft.descriptions.join("\n"));
        const best = x.set.rows.filter((r) => r.pick), picks = best.map((r) => r.text), bid = typicalBid(best);
        if (bid && !words) setMaxClick(Math.round(((bid.low + bid.high) / 2) * 10) / 10);
        setKeys((words ?? (picks.length ? picks : x.asks.slice(0, 8))).join("\n"));
      })
      .catch((e) => setWrong(e.message));
  }, []);
  useEffect(() => {
    let saved: { slug: string; keywords: string[]; total?: number; maxClick?: number } | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(PLAN_KEY) ?? "null");
      sessionStorage.removeItem(PLAN_KEY);
    } catch {
      // start fresh
    }
    if (saved?.total) setTotal(saved.total);
    if (saved?.maxClick) setMaxClick(Math.min(saved.maxClick, saved.total ?? 30));
    void start(saved?.slug ?? "get-traffic-to-your-app", saved?.keywords).then(() => saved && document.getElementById("new-ad")?.scrollIntoView());
  }, [start]);

  const plan: AdPlan = { slug, headlines: lines(heads), descriptions: lines(descs), keywords: lines(keys), blocked: lines(blocked), total, days, maxClick, places };
  const problem = planProblem(plan);
  const go = async () => {
    setBusy(true);
    setWrong("");
    try {
      const r = await api<{ id: string; name: string }>("ads", { method: "POST", body: plan });
      made(r.name);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setWrong((e as Error).message);
    }
    setBusy(false);
  };
  const area = (label: string, hint: string, value: string, set: (s: string) => void, rows: number, max?: number) => (
    <label className="block font-semibold">
      {label} <span className="font-normal text-mute">{hint}</span>
      <textarea value={value} onChange={(e) => set(e.target.value)} rows={rows} className={`${field} py-2 leading-relaxed`} />
      {max && lines(value).filter((l) => l.length > max).map((l) => <span key={l} className="mt-1 block text-sm">Too long by {l.length - max}: {l}</span>)}
    </label>
  );
  const box = (label: string, value: number, set: (n: number) => void, [min, max]: readonly [number, number], step = 1) => (
    <label className="font-semibold">
      {label}
      <input type="number" min={min} max={max} step={step} value={value || ""} onChange={(e) => set(Number(e.target.value))} className={field} />
    </label>
  );
  return (
    <section id="new-ad" className="scroll-mt-6 rounded-2xl border border-line p-6 md:p-8">
      <h2 className="text-2xl font-bold">Make an ad</h2>
      <p className="mt-2 text-lg text-mute">It&apos;s made switched off. Nothing is spent until you turn it on.</p>
      <div className="mt-6 grid gap-8 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <label className="block font-semibold">
            Masterclass
            <select value={slug} onChange={(e) => void start(e.target.value)} className={field}>
              {classes.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                  {c.open ? "" : " (not open yet)"}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            {box("Total budget, $", total, setTotal, LIMITS.total)}
            {box("Days to run", days, setDays, LIMITS.days)}
            {box("Most for one click, $", maxClick, setMaxClick, LIMITS.maxClick, 0.1)}
          </div>
          <Where places={places} set={setPlaces} ready={ready} />
          {area("Keywords", "one on each line", keys, setKeys, 7)}
          <p className="!mt-2">
            <Link href="/admin/keywords" className={link}>
              Pick them from the keyword numbers
            </Link>
          </p>
          {area("Headlines", `up to ${LIMITS.headline} letters each`, heads, setHeads, 9, LIMITS.headline)}
          {area("Descriptions", `up to ${LIMITS.description} letters each`, descs, setDescs, 5, LIMITS.description)}
          {area("Never show for", "words that bring the wrong people", blocked, setBlocked, 4)}
        </div>
        <div className="xl:sticky xl:top-6 xl:self-start">
          <p className="font-semibold">How it can look on Google</p>
          <div className="mt-2 rounded-2xl border border-line bg-white p-5 text-[#202124]">
            <p className="text-sm font-bold">Sponsored</p>
            <p className="mt-1 text-sm">drlee.ai/masterclass</p>
            <p className="mt-1 text-xl leading-snug text-[#1a0dab]">{plan.headlines.slice(0, 3).join(" | ") || "Your headlines"}</p>
            <p className="mt-1 text-[15px] text-[#4d5156]">{plan.descriptions.slice(0, 2).join(" ") || "Your descriptions"}</p>
          </div>
          <p className="mt-2 text-mute">Google mixes your lines and shows the ones that do best.</p>
          <ul className="mt-5 space-y-2 text-lg">
            <li><strong>Most it can cost:</strong> ${total || 0} in total</li>
            <li><strong>Runs:</strong> {days || 0} days, from when you turn it on</li>
            <li><strong>Who sees it:</strong> people in {places.length ? (places.length > 3 ? `${places.length} places` : places.map((p) => p.name).join("; ")) : "no place yet"}, on Google Search only</li>
            <li><strong>Where it goes:</strong> <a href={`/courses/${slug}`} {...out} className={link}>the masterclass page</a></li>
          </ul>
          {(wrong || problem) && (
            <p role="alert" className="mt-5 font-semibold">
              {wrong || problem}
            </p>
          )}
          <button type="button" disabled={!ready || !!problem || busy} onClick={() => void go()} className="btn-iris mt-5 w-full">
            {busy ? "Checking with Google..." : "Make it, switched off"}
          </button>
          {!ready && <p className="mt-2 text-mute">This button works once Google Ads is connected.</p>}
        </div>
      </div>
    </section>
  );
}
