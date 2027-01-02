"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseBrowser";
import { NEXT } from "@/components/site/BookGate";
import { experiment, type Kind } from "@/lib/research/experiment";
import type { Paper } from "@/lib/research/triage";
import WorkedExamples from "./WorkedExamples";
import PaperPlan from "./PaperPlan";
import Ideas from "./Ideas";

type Pt = [number, number];
type Results = {
  scan: { lr: number; steps: number; drift: number; err: number; loss: number }[];
  slope: number;
  wd: [number, number, number][];
  seeds: { seed: number; C0: number; adam: number; sgd: number }[];
  curves: Record<string, [number, number, number][]>;
  final: Record<string, number[]>;
  heldout: { n: string; kb: number; kbw: number; heads: number; med: number; q: number; k: number }[];
  bias: Record<string, { qw: number; kw: number; qb: number; kb_rot: number; kb_free: number }>;
  real: Record<string, { both_change: number; query_only_change: number; max_rel_err: number }>;
  blind: Record<string, { final: number; g: number }>;
};
type Saved = Paper & { found?: string };

const TABS = [
  ["lab", "Lab"],
  ["paper", "My paper plan"],
  ["examples", "Worked examples"],
  ["ideas", "Ideas"],
  ["predictions", "Predictions"],
  ["scoreboard", "Scoreboard"],
  ["radar", "Radar"],
] as const;
type Tab = (typeof TABS)[number][0];

const AQUA = "#2bb8e6";
const ROSA = "#FF5CAD";
const IRIS = "#7D75F2";

/** A line chart drawn to fit its box. Each series can use the left or the right axis. */
function Chart({ series, height = 300, ticks, logx, yFix, label, right }: { series: { pts: Pt[]; c: string; dash?: boolean; w?: number; right?: boolean }[]; height?: number; ticks: number[]; logx?: boolean; yFix?: [number, number]; label: string; right?: boolean }) {
  const W = 640, H = height, m = { l: 62, r: right ? 50 : 14, t: 12, b: 34 };
  const tx = (v: number) => (logx ? Math.log10(v + 1) : v);
  const xs = series.flatMap((s) => s.pts.map((p) => tx(p[0])));
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const span = (a: number[]): [number, number] => {
    let lo = Math.min(...a), hi = Math.max(...a);
    if (lo === hi) { lo -= 1; hi += 1; }
    const p = (hi - lo) * 0.08;
    return [lo - p, hi + p];
  };
  const L = series.filter((s) => !s.right), R = series.filter((s) => s.right);
  const [y0, y1] = yFix ?? span(L.flatMap((s) => s.pts.map((p) => p[1])));
  const [r0, r1] = R.length ? span(R.flatMap((s) => s.pts.map((p) => p[1]))) : [0, 1];
  const X = (v: number) => m.l + ((tx(v) - x0) / (x1 - x0 || 1)) * (W - m.l - m.r);
  const Y = (v: number, rr?: boolean) => m.t + (1 - (rr ? (v - r0) / (r1 - r0) : (v - y0) / (y1 - y0))) * (H - m.t - m.b);
  const f = (v: number) => (v === 0 || Math.abs(v) >= 0.01 ? v.toFixed(2) : v.toExponential(1));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full">
      {[0, 1, 2, 3, 4].map((i) => {
        const v = y0 + ((y1 - y0) * i) / 4, y = Y(v);
        return (
          <g key={i} fontSize="12" fill="currentColor" fillOpacity=".65">
            <line x1={m.l} x2={W - m.r} y1={y} y2={y} stroke="currentColor" strokeOpacity=".12" />
            <text x={m.l - 8} y={y + 4} textAnchor="end">{f(v)}</text>
            {R.length > 0 && <text x={W - m.r + 8} y={y + 4}>{(r0 + ((r1 - r0) * i) / 4).toFixed(2)}</text>}
          </g>
        );
      })}
      {ticks.map((t) => (
        <text key={t} x={X(t)} y={H - 10} textAnchor="middle" fontSize="12" fill="currentColor" fillOpacity=".65">
          {t >= 1000 ? `${t / 1000}k` : t}
        </text>
      ))}
      {series.map((s, i) => (
        <path key={i} d={s.pts.map((p, j) => `${j ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1], s.right).toFixed(1)}`).join("")} fill="none" stroke={s.c} strokeWidth={s.w ?? 2.5} strokeDasharray={s.dash ? "6 5" : undefined} strokeLinejoin="round" />
      ))}
    </svg>
  );
}

const Key = ({ items }: { items: [string, string, boolean?][] }) => (
  <p className="flex flex-wrap gap-x-5 gap-y-1 text-base text-mute">
    {items.map(([c, t, dash]) => (
      <span key={t} className="inline-flex items-center gap-2">
        <svg width="22" height="6" aria-hidden><line x1="0" x2="22" y1="3" y2="3" stroke={c} strokeWidth="3" strokeDasharray={dash ? "5 4" : undefined} /></svg>
        {t}
      </span>
    ))}
  </p>
);

const Bar = ({ label, v, max, c, text }: { label: string; v: number; max: number; c: string; text: string }) => (
  <div className="grid grid-cols-[9.5em_minmax(0,1fr)_4.5em] items-center gap-3 py-1.5 text-base">
    <span>{label}</span>
    <span className="h-3.5 overflow-hidden rounded-full bg-line/60">
      <i className="block h-full rounded-full" style={{ width: `${Math.max(1.5, (v / max) * 100)}%`, background: c }} />
    </span>
    <span className="text-right tabular-nums">{text}</span>
  </div>
);

function LabTab({ d }: { d: Results }) {
  const [kind, setKind] = useState<Kind>("gd");
  const [lg, setLg] = useState(-1.5);
  const [seed, setSeed] = useState(7);
  const lr = 10 ** lg;
  const R = useMemo(() => experiment(kind, lr, seed), [kind, lr, seed]);
  const drift = R.final - R.C0;
  const b = d.bias["14m@143000"];
  const heat = d.final["70m"];
  const bl = d.blind;
  const logBar = (v: number) => Math.max(0, 17 + Math.log10(v));
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-3xl border border-line bg-card p-5">
          <Key items={kind === "adam" ? [[AQUA, "Measured"], [IRIS, "Training loss, right axis (log)"]] : [[AQUA, "Measured"], [ROSA, "Predicted by the math", true], [IRIS, "Training loss, right axis (log)"]]} />
          <Chart
            label="How far the conserved balance moved during training"
            right
            ticks={[1, 100, 200, 300, 400]}
            series={[{ pts: R.meas, c: AQUA, w: 3 }, ...(kind === "adam" ? [] : [{ pts: R.prd, c: ROSA, dash: true, w: 2 }]), { pts: R.loss, c: IRIS, w: 1.5, right: true }]}
          />
          <p className="mt-2 text-base text-mute">A small attention scorer learning in your browser. Up the side: how far the balance (query size minus key size) has moved from where it started. Along the bottom: training steps.</p>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5">
          <label htmlFor="opt" className="block text-base text-mute">Optimizer</label>
          <select id="opt" value={kind} onChange={(e) => setKind(e.target.value as Kind)} className="mt-1 min-h-[44px] w-full rounded-xl border border-line bg-paper px-3 text-base">
            <option value="gd">Plain gradient descent</option>
            <option value="wd">Gradient descent + weight decay</option>
            <option value="adam">Adam (what real models use)</option>
          </select>
          <label htmlFor="lr" className="mt-4 block text-base text-mute">Step size: <span className="tabular-nums text-ink">{lr < 0.01 ? lr.toFixed(4) : lr.toFixed(3)}</span></label>
          <input id="lr" type="range" min={-3} max={-0.7} step={0.05} value={lg} onChange={(e) => setLg(+e.target.value)} className="w-full accent-[#544AE9]" />
          <label htmlFor="seed" className="mt-2 block text-base text-mute">Random start: <span className="tabular-nums text-ink">{seed}</span></label>
          <input id="seed" type="range" min={1} max={40} step={1} value={seed} onChange={(e) => setSeed(+e.target.value)} className="w-full accent-[#544AE9]" />
          <button type="button" onClick={() => setLg(Math.max(-3, lg - Math.log10(2)))} className="btn-line mt-3 !min-h-[44px] w-full">Halve the step</button>
          <dl className="mt-4 border-t border-line pt-3 text-base">
            {[
              ["Balance at start", R.C0.toFixed(4)],
              ["Moved by", drift.toExponential(2)],
              kind === "adam" ? ["Prediction", "none: no law"] : ["Worst step mismatch", R.worst < 1e-12 ? "below 1e-12" : R.worst.toExponential(1)],
            ].map(([a, v]) => (
              <div key={a} className="flex justify-between gap-3 py-0.5"><dt className="text-mute">{a}</dt><dd className="tabular-nums font-semibold">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-base">
            {kind === "gd" && "The dashed pink line sits on the measured line: the exact law holds every step. Halve the step and the drift halves."}
            {kind === "wd" && "Weight decay drains the balance toward zero along the curve the math predicts."}
            {kind === "adam" && "No law protects the balance under Adam, so it wanders. Change the random start: the direction changes too."}
          </p>
        </div>
      </div>

      <h2 className="display mt-14 text-2xl md:text-3xl">The same measurement in real language models</h2>
      <p className="mt-3 max-w-[64ch] text-lg">Pythia models were trained in public with snapshots saved along the way. These charts come from measuring every attention head in those snapshots.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-line bg-card p-5">
          <p className="display text-xl">When the balance breaks</p>
          <p className="mt-1 text-base text-mute">Average imbalance per head across training, on a log scale of steps.</p>
          <Key items={[[AQUA, "Pythia 14M"], [ROSA, "Pythia 70M"]]} />
          <Chart label="Imbalance over training" height={260} logx yFix={[0, 2.3]} ticks={[0, 10, 100, 1000, 10000, 143000]}
            series={[{ pts: d.curves["14m"].map((p) => [p[0], p[1]]), c: AQUA }, { pts: d.curves["70m"].map((p) => [p[0], p[1]]), c: ROSA }]} />
          <p className="mt-2 text-base">Nothing moves for the first 256 steps while the learning rate warms up. Then it takes off, and most of the break is done by step 64,000.</p>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5">
          <p className="display text-xl">Where it went: an invisible bias</p>
          <p className="mt-1 text-base text-mute">Typical size of each part at the end of training, Pythia 14M.</p>
          <div className="mt-3">
            {([["Query weights", b.qw, AQUA], ["Query bias", b.qb, AQUA], ["Key weights", b.kw, ROSA], ["Key bias, visible", b.kb_rot, ROSA], ["Key bias, invisible", b.kb_free, ROSA]] as [string, number, string][]).map(([l, v, c]) => (
              <Bar key={l} label={l} v={v} max={b.kb_free} c={c} text={v.toFixed(1)} />
            ))}
          </div>
          <p className="mt-2 text-base">The key side grew through the part of its bias that attention can&apos;t use. Its true learning signal is zero, yet it ended about 50 times larger than the key weights.</p>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5">
          <p className="display text-xl">Every head at the finish</p>
          <p className="mt-1 text-base text-mute">Pythia 70M, 6 layers of 8 heads. Pink: key side bigger. Blue: query side bigger. Stronger colour: more lopsided.</p>
          <div className="mt-3 grid grid-cols-8 gap-1">
            {heat.map((r, i) => {
              const a = Math.min(1, Math.abs(r) / 3);
              return <i key={i} title={`log ratio ${r}`} className="aspect-square rounded" style={{ background: r < 0 ? `rgba(255,92,173,${0.15 + 0.85 * a})` : `rgba(43,184,230,${0.15 + 0.85 * a})` }} />;
            })}
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5">
          <p className="display text-xl">Why would a zero signal move anything?</p>
          <p className="mt-1 text-base">Adam divides each step by how big that number&apos;s recent signals were. With a true signal of zero, only rounding noise is left, and Adam scales it up. Test: start the invisible bias at zero and train.</p>
          <div className="mt-3">
            {([["Plain, 64-bit", bl["sgd-float64"].final], ["Adam, 64-bit", bl["adam-float64"].final], ["Plain, 32-bit", bl["sgd-float32"].final], ["Adam, 32-bit", bl["adam-float32"].final]] as [string, number][]).map(([l, v]) => (
              <Bar key={l} label={l} v={logBar(v)} max={16} c={l.startsWith("Adam, 32") ? ROSA : AQUA} text={v.toExponential(0)} />
            ))}
          </div>
          <p className="mt-2 text-base text-mute">Bars on a log scale: each step is 10 times bigger. Pythia trained in 16-bit, noisier than both rows here. That would explain the size of the effect, but it isn&apos;t proven yet.</p>
        </div>
      </div>
    </>
  );
}

type Card = { id: string; s: "pass" | "fail" | "part"; t: string; sym: string; math: string; wrong: string; res: string };
function cards(d: Results): Card[] {
  const H = Object.fromEntries(d.heldout.map((x) => [x.n, x]));
  const pct = (n: string) => `${H[n].kb}/${H[n].heads} (${Math.round((H[n].kb / H[n].heads) * 100)}%)`;
  const rm = d.real["143000"];
  const fell = d.seeds.filter((r) => r.adam < 0).length;
  const small = d.seeds.filter((r) => Math.abs(r.sgd) < 0.05 * Math.abs(r.adam)).length;
  const typical = (d.seeds.reduce((a, r) => a + Math.abs(r.sgd) / Math.abs(r.adam), 0) / d.seeds.length) * 100;
  return [
    { id: "1", s: "pass", t: "The symmetry is real in Pythia", sym: "Query ×c, key ÷c", math: "scores unchanged, so the output is unchanged", wrong: "A change bigger than rounding error", res: `Change: ${rm.both_change.toExponential(0)} (rounding). Control, query only ×3: ${rm.query_only_change.toFixed(1)}.` },
    { id: "2", s: "pass", t: "Exact law for every step", sym: "Same", math: "ΔC = η²(|g_q|² − |g_k|²) each step", wrong: "A mismatch bigger than rounding", res: `Small model: worst ${d.scan[d.scan.length - 1].err.toExponential(1)}. Real Pythia, 24 heads × 40 steps: worst ${rm.max_rel_err.toExponential(1)}.` },
    { id: "3", s: "pass", t: "Drift shrinks with the step size", sym: "Same", math: "over the same training time, drift ∝ step size", wrong: "A slope far from 1", res: `Measured slope ${d.slope.toFixed(2)} across four step sizes.` },
    { id: "4", s: "pass", t: "Weight decay drains it on schedule", sym: "Same", math: "C ← (1−ηλ)² C + η²(…)", wrong: "The final value is off", res: `Predicted ${d.wd[d.wd.length - 1][2].toFixed(6)}, measured ${d.wd[d.wd.length - 1][1].toFixed(6)}.` },
    { id: "A", s: "part", t: "The key side wins in bigger Pythias", sym: "Adam breaks the law", math: "at least 75% of heads key-bigger in 160M, 410M and 1B", wrong: "Any model under 75%", res: `160M ${pct("160m@143000")}, 410M ${pct("410m@143000")}, 1B ${pct("1b@143000")}.` },
    { id: "B", s: "fail", t: "The same in GPT-2", sym: "Same", math: "at least 75% key-bigger", wrong: "Under 75%", res: `GPT-2 ${pct("gpt2")}. It stays close to even there.` },
    { id: "C", s: "fail", t: "Adam pushes it the same way every time", sym: "Same", math: "the balance falls in at least 15 of 20 fresh runs", wrong: "Fewer than 15", res: `Fell in ${fell} of 20. The direction isn't fixed.` },
    { id: "D", s: "pass", t: "Plain gradient descent holds it", sym: "Same", math: "drift under 5% of Adam's in all 20 runs", wrong: "Any run over 5%", res: `${small} of 20. Typically ${typical.toFixed(1)}% of Adam's.` },
    { id: "E", s: "pass", t: "Adam moves what the loss can't see", sym: "Key bias shift: invisible to attention", math: "true signal 0, so plain descent never moves it; Adam scales noise up", wrong: "Adam moves it no more than plain descent", res: `Adam, 32-bit: ${d.blind["adam-float32"].final.toExponential(1)}. Plain: ${d.blind["sgd-float32"].final.toExponential(0)}. About a million times more.` },
  ];
}
const WORD = { pass: "Held up", fail: "Failed", part: "Partly" };
const TONE = { pass: "text-accent", fail: "text-rosa", part: "text-mute" };

function Predictions({ d }: { d: Results }) {
  return (
    <>
      <p className="max-w-[64ch] text-lg">Every card runs the same loop: the symmetry, what the math says must follow, what would prove it wrong, and what happened. Cards A to E were written down before the data they were tested on was downloaded or run.</p>
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cards(d).map((c) => (
          <article key={c.id} className="flex flex-col gap-2 rounded-3xl border border-line bg-card p-5">
            <p className={`font-semibold ${TONE[c.s]}`}>{c.id} · {WORD[c.s]}</p>
            <p className="display text-xl">{c.t}</p>
            <p className="rounded-xl bg-paper px-3 py-2 text-base">{c.math}</p>
            <dl className="grid grid-cols-[6em_minmax(0,1fr)] gap-x-3 gap-y-1 text-base">
              <dt className="text-mute">Symmetry</dt><dd>{c.sym}</dd>
              <dt className="text-mute">Wrong if</dt><dd>{c.wrong}</dd>
              <dt className="text-mute">Result</dt><dd>{c.res}</dd>
            </dl>
          </article>
        ))}
      </div>
    </>
  );
}

function Scoreboard({ d }: { d: Results }) {
  const all = cards(d);
  const n = (s: Card["s"]) => all.filter((c) => c.s === s).length;
  return (
    <>
      <p className="max-w-[64ch] text-lg">The failures matter as much as the passes. They show the method can tell you when an idea is wrong.</p>
      <div className="mt-6 flex flex-wrap gap-10">
        {(["pass", "part", "fail"] as const).map((s) => (
          <p key={s}><span className={`display block text-5xl ${TONE[s]}`}>{n(s)}</span>{WORD[s].toLowerCase()}</p>
        ))}
      </div>
      <div className="mt-6">
        {all.map((c) => (
          <div key={c.id} className="grid grid-cols-[2.2em_minmax(0,1fr)_6em] items-start gap-3 border-b border-line py-3 text-base">
            <span className="font-bold">{c.id}</span>
            <span><strong>{c.t}.</strong> {c.res}</span>
            <span className={`text-right font-semibold ${TONE[c.s]}`}>{WORD[c.s]}</span>
          </div>
        ))}
      </div>
      <h2 className="display mt-10 text-2xl">What the failures taught</h2>
      <p className="mt-3 max-w-[64ch] text-lg"><strong>Which way the balance tips isn&apos;t a law.</strong> The law only says the balance is free to drift under Adam. Pythia 1B and GPT-2 stayed close to even, and in the small model Adam pushed it down in only {d.seeds.filter((r) => r.adam < 0).length} of 20 runs.</p>
      <p className="mt-3 max-w-[64ch] text-lg"><strong>The invisible bias explains the split.</strong> The key side won in Pythia 14M to 410M through the key bias&apos;s invisible part. In Pythia 1B that part stayed small, about {d.bias["1b@143000"].kb_free.toFixed(1)} against {d.bias["14m@143000"].kb_free.toFixed(0)} in 14M. One recipe difference is on record: Pythia 1B trained in bf16 where the others used fp16. Testing whether that is the cause is the next step.</p>
    </>
  );
}

const LANE = { ai: "Noether × AI", basal: "Basal cognition", bridge: "Noether × living systems" };
const STATUS: Record<Paper["status"], string> = { new: "New", queued: "Queued for the Lab", tested: "Tested", replicated: "Replicated", lead: "Check: touches our leads" };

function Radar({ token }: { token: string }) {
  const [papers, setPapers] = useState<Saved[] | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [lane, setLane] = useState<"all" | Paper["lane"]>("all");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const call = useCallback((method: "GET" | "POST") => fetch("/api/research/radar", { method, headers: { Authorization: `Bearer ${token}` } }), [token]);

  useEffect(() => {
    call("GET")
      .then(async (r) => (r.ok ? setPapers((await r.json()).papers) : setNote((await r.json().catch(() => ({}))).error ?? "The feed didn't load.")))
      .catch(() => setNote("The feed didn't load. Reload to try again."));
  }, [call]);

  const pull = async () => {
    setBusy(true);
    setNote("Searching arXiv in three lanes and running each paper through the loop. This takes about ten seconds.");
    try {
      const r = await call("POST");
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return setNote(j.error ?? "That didn't work. Please try again.");
      const got: Saved[] = j.papers ?? [];
      const have = new Set((papers ?? []).map((p) => p.id));
      const added = got.filter((p) => !have.has(p.id));
      setFresh(new Set(added.map((p) => p.id)));
      setPapers([...added, ...(papers ?? [])].sort((a, b) => (b.published ?? "").localeCompare(a.published ?? "")));
      setNote(
        `${got.length} relevant papers found, ${added.length} new to the radar.` +
          (j.saved ? " Saved for everyone." : " Shown for you; only staff searches are saved for everyone.") +
          (j.missed ? ` ${j.missed} of the 3 lanes didn't answer, so try again later for those.` : ""),
      );
    } catch {
      setNote("arXiv didn't answer. Please try again in a minute.");
    } finally {
      setBusy(false);
    }
  };

  const shown = (papers ?? []).filter((p) => (lane === "all" || p.lane === lane) && (!q || `${p.title} ${p.authors} ${p.symmetry}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-[60ch] text-lg">New papers where symmetry meets AI or basal cognition. This page is a sorting desk. It runs no math and tests nothing. It reads each paper&apos;s summary and labels it, so you know what to read first.</p>
        <details className="group mt-4 max-w-[60ch] rounded-2xl border border-line">
          <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden"><span>How the Radar works</span><span aria-hidden className="text-mute transition-transform group-open:rotate-180">▾</span></summary>
          <div className="space-y-3 px-5 pb-5 text-lg">
            <p><strong>Where it looks.</strong> arXiv, the free site where researchers post papers. It pulls the newest papers in three lanes: AI papers that mention a symmetry or a conservation law, basal cognition papers, and papers that connect the two.</p>
            <p><strong>The four labels on each paper.</strong> Which symmetry it is about (a change that makes no difference). What must follow (the thing that should then stay constant). What would prove that wrong. And whether it touches an open lead.</p>
            <p><strong>Our open leads.</strong> Things our own experiments found but haven&apos;t nailed down: the key bias that grew with no learning signal, Adam magnifying rounding noise, noise pushing a model along a symmetry, and the stakes question in basal cognition. Papers that use Pythia, the models we tested, are flagged too. Read a flagged paper before calling a finding new.</p>
            <p><strong>Its limits.</strong> It matches on words in the summary, so it can mislabel a paper or miss one. Two papers on the same symmetry get the same &quot;what must follow&quot; text. A paper counts as tested only after we run it in the Lab.</p>
          </div>
        </details>
        <button type="button" onClick={pull} disabled={busy} className="btn-ink !min-h-[48px] disabled:opacity-60">{busy ? "Searching…" : "Get new research"}</button>
      </div>
      {note && <p role="status" className="mt-4 rounded-2xl border border-line bg-card px-4 py-3 text-base">{note}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {(["all", "ai", "basal", "bridge"] as const).map((l) => (
          <button key={l} type="button" onClick={() => setLane(l)} aria-pressed={lane === l} className={`min-h-[44px] rounded-full px-4 text-base font-semibold ${lane === l ? "bg-ink text-paper" : "border border-line"}`}>
            {l === "all" ? "All" : LANE[l]}
          </button>
        ))}
        <label className="ml-auto w-full sm:w-64">
          <span className="sr-only">Search the radar</span>
          <input id="radar-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles, authors, symmetries" className="min-h-[44px] w-full rounded-xl border border-line bg-card px-3 text-base" />
        </label>
      </div>
      {papers === null && !note && <p className="mt-6 text-lg text-mute">Loading the radar…</p>}
      <div className="mt-4">
        {shown.map((p) => (
          <article key={p.id} className="grid gap-3 border-b border-line py-5 md:grid-cols-[minmax(0,1fr)_12em]">
            <div>
              <a href={`https://arxiv.org/abs/${p.id}`} className="display text-lg hover:text-accent" target="_blank" rel="noopener noreferrer">{p.title}</a>
              <p className="mt-1 text-base text-mute">{p.authors}{p.published ? ` · ${p.published}` : ""} · {LANE[p.lane]}{fresh.has(p.id) ? " · just found" : ""}</p>
              <p className="mt-2 text-base"><strong className="text-rosa">Symmetry: {p.symmetry}.</strong> {p.follows}</p>
              <p className="mt-1 text-base text-mute">Wrong if: {p.wrongIf}</p>
              {p.lead && <p className="mt-1 text-base font-semibold text-accent">{p.lead}</p>}
            </div>
            <p className={`text-base font-semibold md:text-right ${p.status === "tested" || p.status === "replicated" ? "text-accent" : p.status === "lead" ? "text-rosa" : "text-mute"}`}>{STATUS[p.status]}</p>
          </article>
        ))}
        {papers && !shown.length && <p className="mt-6 text-lg text-mute">Nothing matches. Clear the search or pick another lane.</p>}
      </div>
      <p className="mt-6 text-base text-mute">Source: arXiv. Tags come from rules that read each abstract, so every tag can be traced to the paper&apos;s own words. A tag is a lead to check, not a result.</p>
    </>
  );
}

const MAP: [Tab, string, string][] = [
  ["lab", "Lab", "The first experiment. Move the sliders and watch the balance hold or break, then see the same measurement in real AI models."],
  ["paper", "My paper plan", "The outline of a paper I could write. It isn't written yet. It has the main idea, the five guesses to test, the evidence so far and the limits."],
  ["examples", "Worked examples", "Six experiments written out step by step, with the math and pictures. Each starts from a paper someone else published, named under \"Built on\"."],
  ["ideas", "Ideas", "Five more research ideas, each checked against what other researchers have already published."],
  ["predictions", "Predictions", "What I wrote down before running anything, so nobody can say the answer was fitted afterwards."],
  ["scoreboard", "Scoreboard", "Which predictions held and which failed."],
  ["radar", "Radar", "New papers from other researchers, sorted so I know what to read first."],
];
const STORY: [number, number, string, string, boolean][] = [
  [8, 8, "1 Balance", "a toy network", false],
  [124, 8, "2 Attention", "real AI models", false],
  [124, 84, "3 Invisible", "the surprise", false],
  [8, 160, "4 Google", "drift gets worse", false],
  [124, 160, "6 Precision", "the crash and fix", false],
  [8, 84, "5 Stakes", "living cells", true],
];

/** A plain map of the Lab: what each view is, and how the six examples connect. */
export function LabMap() {
  return (
    <details open className="group mt-6 min-w-0 rounded-2xl border-2 border-accent/50">
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-lg font-semibold text-accent [&::-webkit-details-marker]:hidden">
        <span>Start here: how this page fits together</span>
        <span aria-hidden className="text-mute transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="px-5 pb-5">
        <p className="max-w-[64ch] text-lg">This is my workbench. It asks one question: when a change makes no difference to an AI model, does the thing that should stay constant really stay constant? Each button below is one part of the answer.</p>
        <dl className="mt-4 space-y-3 text-lg">
          {MAP.map(([id, name, what]) => (
            <div key={id}>
              <dt className="inline"><a href={`#${id}`} className="font-semibold text-accent underline underline-offset-4">{name}</a>. </dt>
              <dd className="inline">{what}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-lg font-semibold">How the six worked examples connect</p>
        <svg viewBox="0 0 240 218" role="img" aria-label="Example 1 leads to 2, which leads to 3. Example 3 leads to both 4 and 6. Example 5 stands to the side, in a dashed box." className="mx-auto mt-2 w-full max-w-[22rem] text-ink">
          <defs><marker id="map-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="currentColor" /></marker></defs>
          {[[116, 33, 123, 33], [178, 58, 178, 83], [178, 134, 178, 159], [150, 134, 90, 159]].map(([x1, y1, x2, y2]) => (
            <line key={`${x1}-${x2}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.5" markerEnd="url(#map-arrow)" />
          ))}
          {STORY.map(([x, y, a, b, side]) => (
            <g key={a}>
              <rect x={x} y={y} width="108" height="50" rx="10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray={side ? "5 4" : undefined} opacity={side ? 0.7 : 1} />
              <text x={x + 54} y={y + 22} textAnchor="middle" fontSize="13" fontWeight="600" fill="currentColor">{a}</text>
              <text x={x + 54} y={y + 39} textAnchor="middle" fontSize="11" fill="currentColor" opacity="0.8">{b}</text>
            </g>
          ))}
        </svg>
        <p className="mt-2 max-w-[64ch] text-lg"><strong>What to notice.</strong> Examples 1, 2 and 3 are one story: the idea on a toy, the idea in real models, then the surprise. Example 3 leads to both 4 and 6. Example 5, in the dashed box, is a side branch that takes the same idea to living cells. You can still read any one of them alone.</p>
      </div>
    </details>
  );
}

/** The members' research Lab: checks the sign-in, then shows the four views. */
export default function ResearchLab() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [data, setData] = useState<Results | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("lab");

  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1).split("-")[0]; // "#examples-3" opens the examples view at Example 3
      setTab((TABS.find(([id]) => id === h)?.[0] ?? "lab") as Tab);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    supabase()
      .auth.getSession()
      .then(async ({ data: s }) => {
        const t = s.session?.access_token ?? null;
        setToken(t);
        if (!t) return;
        const r = await fetch("/api/research/data", { headers: { Authorization: `Bearer ${t}` } });
        if (r.status === 401) return setToken(null);
        if (!r.ok) return setError("The Lab didn't load. Reload the page to try again.");
        setData(await r.json());
      })
      .catch(() => setError("The Lab didn't load. Reload the page to try again."));
  }, []);

  if (token === undefined) return <p role="status" className="mt-10 text-lg text-mute">One second, checking your account…</p>;
  if (token === null)
    return (
      <div className="mt-10 max-w-[620px] rounded-3xl border border-line bg-card p-6 md:p-8">
        <h2 className="display text-2xl md:text-3xl">The Lab is for members</h2>
        <p className="mt-3 text-lg">Sign in, or make a free account, to run the experiment yourself, read the prediction cards and use the Radar.</p>
        <Link href="/login" onClick={() => { try { sessionStorage.setItem(NEXT, "/research/lab"); } catch { /* storage is blocked */ } }} className="btn-ink mt-6">Sign in to open the Lab</Link>
      </div>
    );
  if (error) return <p role="alert" className="mt-10 text-lg">{error}</p>;
  return (
    <>
      <LabMap />
      <nav aria-label="Lab views" className="sticky top-[72px] z-10 -mx-1 mt-6 flex gap-2 overflow-x-auto bg-paper px-1 py-3">
        {TABS.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={tab === id ? "page" : undefined} className={`flex min-h-[44px] flex-none items-center rounded-full px-5 text-base font-semibold ${tab === id ? "bg-ink text-paper" : "border border-line"}`}>
            {label}
          </a>
        ))}
      </nav>
      <div className="mt-6">
        {tab === "radar" ? <Radar token={token} /> : tab === "paper" ? <PaperPlan /> : tab === "examples" ? <WorkedExamples /> : tab === "ideas" ? <Ideas /> : !data ? <p role="status" className="text-lg text-mute">Loading the results…</p> : tab === "lab" ? <LabTab d={data} /> : tab === "predictions" ? <Predictions d={data} /> : <Scoreboard d={data} />}
      </div>
    </>
  );
}
