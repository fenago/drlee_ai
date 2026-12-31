"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AdDraft, clicksFor, decodeFile, Fit, KeywordSet, KeywordSummary, LIMITS, Missing, Ranked, readPlannerFile, typicalBid } from "@/lib/ads";
import { Stat } from "@/components/charts/charts";
import { link, SampleNote, SampleSwitch } from "./insights";
import { AdsSetup, plannerUrl } from "./AdsSetup";
import { sampleSet, sampleSummaries } from "./sampleAds";
import { api, Empty, field, Problem, saveCsv, small, Tag, useMe, Wait, when } from "./shared";

/** Where the picked keywords wait while the Google Ads page opens. */
export const PLAN_KEY = "drlee-ad-plan";
const num = (n: number | null) => (n === null ? "-" : n.toLocaleString("en-US"));
const usd = (n: number | null) => (n === null ? "-" : `$${n.toFixed(2)}`);
type Page = { set: KeywordSet; draft: AdDraft; asks: string[] };

export default function Keywords() {
  const me = useMe();
  const [slug, setSlug] = useState("");
  const [sample, setSample] = useState(false);
  const [budget, setBudget] = useState(30);
  const [list, setList] = useState<KeywordSummary[] | null>(null);
  const [page, setPage] = useState<Page | null>(null);
  const [missing, setMissing] = useState<Missing | null>(null);
  const [busy, setBusy] = useState("");
  const [wrong, setWrong] = useState("");
  const [extra, setExtra] = useState("");
  const stop = useRef(false);
  const file = useRef<HTMLInputElement>(null);
  const boss = me.role !== "manager";

  const load = useCallback(() => {
    if (sample) return;
    let here = true;
    setWrong("");
    if (slug) setPage(null);
    (slug ? api<Page>(`keywords?class=${slug}`).then((x) => here && setPage(x)) : api<{ list: KeywordSummary[] }>("keywords").then((x) => here && setList(x.list))).catch((e) => here && setWrong(e.message));
    return () => {
      here = false;
    };
  }, [slug, sample]);
  useEffect(() => load(), [load]);
  useEffect(() => () => void (stop.current = true), []);

  /** True if Google answered. */
  const fetchOne = async (s: string, words: string[] = []) => {
    const r = await api<{ set?: KeywordSet; missing?: Missing }>("keywords", { method: "POST", body: { slug: s, extra: words } });
    if (r.missing) setMissing(r.missing);
    else setMissing(null);
    return r.set;
  };
  const one = async () => {
    setBusy("Asking Google...");
    setWrong("");
    try {
      const set = await fetchOne(slug, extra.split(",").map((x) => x.trim()).filter(Boolean));
      if (set) setPage((p) => p && { ...p, set });
    } catch (e) {
      setWrong((e as Error).message);
    }
    setBusy("");
  };
  const all = async () => {
    stop.current = false;
    setWrong("");
    let done = 0, failed = 0;
    for (const c of me.classes) {
      if (stop.current) break;
      setBusy(`${++done} of ${me.classes.length}: ${c.name}`);
      try {
        if (!(await fetchOne(c.slug))) break; // something has to be set up first, so the rest would say the same
      } catch {
        if (++failed >= 3) {
          setWrong("Google stopped answering, so this stopped too. What came in is saved. Try again later for the rest.");
          break;
        }
      }
      await new Promise((ok) => setTimeout(ok, 1200)); // Google allows about one of these a second
    }
    setBusy("");
    void load();
  };
  const upload = async (f?: File) => {
    if (!f) return;
    setBusy("Reading your file...");
    setWrong("");
    try {
      const rows = readPlannerFile(decodeFile(await f.arrayBuffer()));
      const { set } = await api<{ set: KeywordSet }>("keywords", { method: "POST", body: { slug, rows: rows.slice(0, 5000) } });
      setPage((p) => p && { ...p, set });
    } catch (e) {
      setWrong((e as Error).message);
    }
    if (file.current) file.current.value = "";
    setBusy("");
  };

  const set = sample ? sampleSet(slug) : page?.set;
  const sums = sample ? sampleSummaries(me.classes) : list;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <label className="min-w-[260px] flex-1 font-semibold sm:max-w-[520px]">
          Masterclass
          <select value={slug} onChange={(e) => setSlug(e.target.value)} disabled={!!busy} className={field}>
            <option value="">All of them, side by side</option>
            {me.classes.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <SampleSwitch on={sample} set={setSample} />
      </div>
      {sample && <SampleNote />}
      {!sample && missing && <AdsSetup why={missing} forKeywords />}
      {!sample && wrong && <Problem text={wrong} retry={() => void load()} />}

      {boss && !sample && (
        <div className="flex flex-wrap items-end gap-3">
          {slug ? (
            <>
              <label className="min-w-[240px] flex-1 font-semibold">
                Add your own words <span className="font-normal text-mute">(if you like, with commas)</span>
                <input value={extra} onChange={(e) => setExtra(e.target.value)} placeholder={page?.asks.slice(0, 3).join(", ")} className={field} />
              </label>
              <button type="button" disabled={!!busy || !page} onClick={() => void one()} className="btn-iris">
                Get numbers from Google
              </button>
              <button type="button" disabled={!!busy || !page} onClick={() => file.current?.click()} className="btn-line">
                Use a Keyword Planner file
              </button>
              <input ref={file} type="file" accept=".csv,.tsv,.txt" hidden onChange={(e) => void upload(e.target.files?.[0])} />
            </>
          ) : busy ? (
            <button type="button" onClick={() => (stop.current = true)} className="btn-line">
              Stop
            </button>
          ) : (
            <button type="button" onClick={() => void all()} className="btn-iris">
              Get numbers for every masterclass
            </button>
          )}
        </div>
      )}
      <p role="status" className={busy ? "font-semibold" : "sr-only"}>
        {busy}
      </p>

      {slug ? (
        set ? (
          set.rows.length ? (
            <One key={`${slug}${set.at}${sample}`} set={set} budget={budget} setBudget={setBudget} canAdvertise={boss && !sample} name={me.classes.find((c) => c.slug === slug)!.name} price={Math.min(...me.classes.find((c) => c.slug === slug)!.prices.map((p) => p.price))} />
          ) : (
            <Empty>
              No numbers for this one yet. Press Get numbers from Google. Until Google approves the site, you can download them from{" "}
              <a href={plannerUrl} target="_blank" rel="noopener noreferrer" className={link}>
                Keyword Planner
              </a>{" "}
              and add the file here.
            </Empty>
          )
        ) : (
          !wrong && <Wait />
        )
      ) : sums ? (
        <All sums={sums} budget={budget} setBudget={setBudget} open={setSlug} />
      ) : (
        !wrong && <Wait />
      )}
    </div>
  );
}

const Budget = ({ budget, set }: { budget: number; set: (n: number) => void }) => (
  <label className="flex items-center gap-3 font-semibold">
    If I spend
    <span className="relative">
      <span aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2">$</span>
      <input type="number" min={LIMITS.total[0]} max={LIMITS.total[1]} value={budget || ""} onChange={(e) => set(Math.min(LIMITS.total[1], Math.max(0, Number(e.target.value))))} className="min-h-[44px] w-[110px] rounded-xl border border-line bg-paper pl-7 pr-2" />
    </span>
  </label>
);
const range = (budget: number, bid: { low: number; high: number } | null) => {
  if (!bid) return "-";
  const [a, b] = clicksFor(budget, bid);
  return b < 1 ? "Less than 1" : a === b ? String(a) : `${a} to ${b}`;
};

type Col<T> = { id: string; name: string; tip?: string; value: (r: T) => number | string | null; cell: (r: T) => React.ReactNode; left?: boolean };
/** A table you can sort by any column. It scrolls sideways on a phone, with the name held in place. */
function SortTable<T extends { key: string }>({ cols, rows, start, down = true, label, first }: { cols: Col<T>[]; rows: T[]; start: string; down?: boolean; label: string; first?: (r: T) => React.ReactNode }) {
  const [by, setBy] = useState<[string, boolean]>([start, down]);
  const [many, setMany] = useState(50);
  const col = cols.find((c) => c.id === by[0])!;
  const sorted = useMemo(() => {
    const v = col.value;
    return [...rows].sort((a, b) => {
      const x = v(a), y = v(b);
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1; // no number always goes last
      return (typeof x === "string" ? x.localeCompare(String(y)) : x - Number(y)) * (by[1] ? -1 : 1);
    });
  }, [rows, col, by]);
  return (
    <div>
      <div tabIndex={0} role="region" aria-label={label} className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full text-left">
          <thead className="bg-card">
            <tr>
              {first && (
                <th scope="col" className="w-12 px-3">
                  <span className="sr-only">Pick</span>
                </th>
              )}
              {cols.map((c, i) => (
                <th key={c.id} scope="col" title={c.tip} aria-sort={by[0] === c.id ? (by[1] ? "descending" : "ascending") : "none"} className={`px-3 py-1 text-sm font-semibold ${i ? "" : "sticky left-0 z-10 min-w-[180px] bg-card"} ${i && !c.left ? "text-right" : ""}`}>
                  <button type="button" onClick={() => setBy([c.id, by[0] === c.id ? !by[1] : i > 0])} className={`min-h-[44px] leading-tight ${i && !c.left ? "text-right" : "text-left"} ${by[0] === c.id ? "text-ink" : "text-mute hover:text-ink"}`}>
                    {c.name}
                    <span aria-hidden>{by[0] === c.id ? (by[1] ? " ↓" : " ↑") : ""}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.slice(0, many).map((r) => (
              <tr key={r.key} className="border-t border-line">
                {first && <td className="px-3">{first(r)}</td>}
                {cols.map((c, i) => (
                  <td key={c.id} className={`px-3 py-2 ${i ? "whitespace-nowrap" : "sticky left-0 bg-paper font-semibold"} ${i && !c.left ? "text-right tabular-nums" : ""}`}>
                    {c.cell(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > many && (
        <button type="button" onClick={() => setMany(rows.length)} className={`btn-line mt-4 ${small}`}>
          Show all {rows.length}
        </button>
      )}
    </div>
  );
}

function All({ sums, budget, setBudget, open }: { sums: KeywordSummary[]; budget: number; setBudget: (n: number) => void; open: (s: string) => void }) {
  const { classes } = useMe();
  const by = new Map(sums.map((s) => [s.slug, s]));
  const rows = classes.map((c) => ({ key: c.slug, name: c.name, s: by.get(c.slug) }));
  type R = (typeof rows)[number];
  const bid = (r: R) => (r.s?.low && r.s.high ? { low: r.s.low, high: r.s.high } : null);
  const cols: Col<R>[] = [
    { id: "name", name: "Masterclass", value: (r) => r.name, cell: (r) => <button type="button" onClick={() => open(r.key)} className={`min-h-[44px] text-left ${link}`}>{r.name}</button> },
    { id: "searches", name: "Searches a month", tip: "Added up over the keywords that fit", value: (r) => r.s?.searches ?? null, cell: (r) => num(r.s?.searches ?? null) },
    { id: "fits", name: "Keywords that fit", value: (r) => r.s?.fits ?? null, cell: (r) => num(r.s?.fits ?? null) },
    { id: "low", name: "Top of page bid, low", value: (r) => r.s?.low ?? null, cell: (r) => usd(r.s?.low ?? null) },
    { id: "high", name: "Top of page bid, high", value: (r) => r.s?.high ?? null, cell: (r) => usd(r.s?.high ?? null) },
    { id: "clicks", name: `Clicks for $${budget}`, value: (r) => (bid(r) ? clicksFor(budget, bid(r)!)[1] : null), cell: (r) => range(budget, bid(r)) },
    { id: "best", name: "Try first", left: true, value: (r) => r.s?.best ?? null, cell: (r) => r.s?.best ?? <span className="text-mute">{r.s ? "-" : "No numbers yet"}</span> },
  ];
  return (
    <div className="space-y-4">
      <Budget budget={budget} set={setBudget} />
      <SortTable cols={cols} rows={rows} start="searches" label="Every masterclass" />
    </div>
  );
}

const fits: Record<Fit, string> = { Strong: "What they typed is what this masterclass teaches.", Good: "Close to it. Worth a look.", Loose: "Probably after something else." };
const Move = ({ n }: { n: number | null }) => (n === null ? <>-</> : <span>{n > 0 ? "▲" : n < 0 ? "▼" : ""} {n > 0 ? "+" : ""}{n.toLocaleString("en-US")}%</span>);
/** The last year of searches as a tiny line. */
function Spark({ v }: { v: number[] }) {
  if (v.length < 2) return null;
  const top = Math.max(1, ...v);
  return (
    <svg aria-hidden width="64" height="20" className="shrink-0">
      <polyline fill="none" stroke="var(--viz-1, currentColor)" strokeWidth="2" strokeLinejoin="round" points={v.map((y, i) => `${2 + (i / (v.length - 1)) * 60},${18 - (y / top) * 16}`).join(" ")} />
    </svg>
  );
}

function One({ set, budget, setBudget, canAdvertise, name, price }: { set: KeywordSet; budget: number; setBudget: (n: number) => void; canAdvertise: boolean; name: string; price: number }) {
  const router = useRouter();
  const [picked, setPicked] = useState(() => new Set(set.rows.filter((r) => r.pick).map((r) => r.text)));
  const [loose, setLoose] = useState(false);
  const [find, setFind] = useState("");
  const good = set.rows.filter((r) => r.fit !== "Loose");
  const mine = set.rows.filter((r) => picked.has(r.text));
  const bid = typicalBid(mine.length ? mine : good);
  const rows = useMemo(() => (loose ? set.rows : set.rows.filter((r) => r.fit !== "Loose")).filter((r) => r.text.includes(find.trim().toLowerCase())).map((r) => ({ ...r, key: r.text })), [set, loose, find]);
  const rank = { Low: 1, Medium: 2, High: 3 };
  const cols: Col<Ranked & { key: string }>[] = [
    { id: "text", name: "Keyword", value: (r) => r.text, cell: (r) => <span className="[overflow-wrap:anywhere]">{r.text}</span> },
    { id: "fit", name: "Relevance", left: true, tip: "How close it is to what this masterclass teaches", value: (r) => r.score, cell: (r) => <span title={fits[r.fit]}><Tag on={r.fit === "Strong"}>{r.fit}</Tag></span> },
    { id: "avg", name: "Avg. monthly searches", value: (r) => r.avg, cell: (r) => <span className="inline-flex items-center gap-2"><Spark v={r.months} />{num(r.avg)}</span> },
    { id: "m3", name: "3-month change", tip: "The newest month against two months earlier", value: (r) => r.m3, cell: (r) => <Move n={r.m3} /> },
    { id: "yoy", name: "Year over year", tip: "The newest month against the same month last year", value: (r) => r.yoy, cell: (r) => <Move n={r.yoy} /> },
    { id: "comp", name: "Competition", left: true, tip: "How many advertisers want it", value: (r) => (r.competition ? rank[r.competition] : null), cell: (r) => r.competition ?? "-" },
    { id: "share", name: "Ad impression share", tip: "How often your own ad showed. Empty until your ads run", value: (r) => r.share, cell: (r) => (r.share === null ? "-" : `${r.share}%`) },
    { id: "low", name: "Top of page bid, low", value: (r) => r.low, cell: (r) => usd(r.low) },
    { id: "high", name: "Top of page bid, high", value: (r) => r.high, cell: (r) => usd(r.high) },
  ];
  const flip = (t: string) => setPicked((p) => {
    const n = new Set(p);
    if (!n.delete(t)) n.add(t);
    return n;
  });
  const build = () => {
    sessionStorage.setItem(PLAN_KEY, JSON.stringify({ slug: set.slug, keywords: mine.map((r) => r.text), total: budget, maxClick: bid ? Math.max(0.5, Math.round(((bid.low + bid.high) / 2) * 10) / 10) : undefined }));
    router.push("/admin/ads");
  };
  const clicks = bid && clicksFor(budget, bid);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Budget budget={budget} set={setBudget} />
        <p className="text-mute">{set.source === "file" ? "From your Keyword Planner file" : "From Google Keyword Planner"}, {when(set.at!)}. United States, English.</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 2xl:grid-cols-4">
        <Stat label="Searches a month" value={num(mine.reduce((n, r) => n + (r.avg ?? 0), 0))} means={`For the ${mine.length} keywords you've picked.`} />
        <Stat label="A click near the top" value={bid ? `$${bid.low.toFixed(2)} to $${bid.high.toFixed(2)}` : "-"} means="What advertisers have been paying." />
        <Stat label={`Clicks for $${budget}`} value={range(budget, bid)} means="A click is one person opening your page. It isn't a sale." />
        <Stat label="To earn it back" value={Number.isFinite(price) && clicks && clicks[1] ? `1 sale` : "-"} means={Number.isFinite(price) ? `The cheapest seat is $${price.toLocaleString("en-US")}. ${bid ? `At these prices that pays for about ${Math.floor(price / bid.high).toLocaleString("en-US")} to ${Math.floor(price / bid.low).toLocaleString("en-US")} clicks.` : ""}` : "This masterclass has no price yet."} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="min-w-[220px] flex-1 sm:max-w-[360px]">
          <span className="sr-only">Find a keyword</span>
          <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a keyword" className={field.replace("mt-2 ", "")} />
        </label>
        <label className="flex min-h-[44px] items-center gap-3 font-semibold">
          <input type="checkbox" checked={loose} onChange={(e) => setLoose(e.target.checked)} className="h-5 w-5" />
          Show the {set.rows.length - good.length} that don&apos;t really fit
        </label>
        <button type="button" className={`btn-line ${small}`} onClick={() => saveCsv(`keywords-${set.slug}.csv`, [["Keyword", "Relevance", "Avg. monthly searches", "3-month change %", "Year over year %", "Competition", "Ad impression share %", "Top of page bid (low)", "Top of page bid (high)"], ...set.rows.map((r) => [r.text, r.fit, r.avg ?? "", r.m3 ?? "", r.yoy ?? "", r.competition ?? "", r.share ?? "", r.low ?? "", r.high ?? ""])])}>
          Download
        </button>
      </div>
      {rows.length ? (
        <SortTable cols={cols} rows={rows} start="fit" label={`Keywords for ${name}`} first={(r) => <input type="checkbox" aria-label={`Pick ${r.text}`} checked={picked.has(r.text)} onChange={() => flip(r.text)} className="h-5 w-5 align-middle" />} />
      ) : (
        <Empty>{find ? "None with those letters." : "None of them fit well. Add a few words of your own above."}</Empty>
      )}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-card p-4 shadow-lg">
        <p className="font-semibold">
          {mine.length} picked{mine.length > LIMITS.keywords ? `. Keep it to ${LIMITS.keywords}` : mine.length ? "" : ". Tick the ones to go after"}
        </p>
        <button type="button" disabled={!canAdvertise || !mine.length || mine.length > LIMITS.keywords} onClick={build} className="btn-iris">
          Make an ad with these
        </button>
      </div>
      <p className="text-mute">Ad impression share is how often your own ad showed for that search. Google leaves it empty until your ads have run.{set.source === "file" && " Until then it also gives searches as a range, like 1K to 10K. We show the middle, so a jump like +900% or -90% is only a move to the next range."}</p>
    </div>
  );
}
