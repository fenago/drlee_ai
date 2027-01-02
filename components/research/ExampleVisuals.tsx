"use client";

// Pictures for the worked examples. Each one is meant to make sense on its own:
// a title, a picture that moves by itself, a control to move it yourself, and one line saying what to notice.
// Every measured number here comes from the same runs as the rest of the Lab.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { COLORS } from "./MathBits";

const QA = COLORS.a, KB = COLORS.b, ETA = COLORS.eta, BAL = COLORS.c, GOOD = "#22c58b", BAD = "#ff5c5c";

/** A value that sweeps back and forth by itself until the reader takes over. Stays still if the reader prefers less motion. */
function useSweep(lo: number, hi: number, seconds = 6, start?: number) {
  const [v, setV] = useState(start ?? lo);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = ((t - t0) / 1000 / seconds) % 1;
      setV(lo + (hi - lo) * (0.5 - 0.5 * Math.cos(2 * Math.PI * p)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [auto, lo, hi, seconds]);
  return { v, auto, set: (x: number) => { setAuto(false); setV(x); }, play: () => setAuto(true) };
}

function Card({ kind, title, notice, children }: { kind: string; title: string; notice: ReactNode; children: ReactNode }) {
  return (
    <figure className="min-w-0 rounded-2xl border border-line bg-paper p-4 md:p-5">
      <p className="text-sm font-semibold uppercase tracking-wide text-mute">{kind}</p>
      <p className="display mt-1 text-xl">{title}</p>
      <div className="mt-3">{children}</div>
      <figcaption className="mt-3 text-base"><strong>What to notice.</strong> {notice}</figcaption>
    </figure>
  );
}

function Slide({ id, label, value, min, max, step, onChange, auto, play }: { id: string; label: ReactNode; value: number; min: number; max: number; step: number; onChange: (v: number) => void; auto?: boolean; play?: () => void }) {
  return (
    <div className="mt-3">
      <label htmlFor={id} className="block text-base font-semibold">{label}</label>
      <div className="mt-1 flex items-center gap-3">
        <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="h-11 w-full accent-[#61D8FE]" />
        {play && (
          <button type="button" onClick={play} disabled={auto} className="min-h-[44px] shrink-0 rounded-full border border-line px-4 text-sm font-semibold disabled:opacity-50">
            {auto ? "Playing" : "Play"}
          </button>
        )}
      </div>
    </div>
  );
}

/** Horizontal bars. With log, each step along the bar is 10 times bigger. */
/** Pass max when the bars move, so every bar is measured against the same fixed ruler. */
function Bars({ rows, log, unit = "", max: fixed }: { rows: { label: string; v: number; c: string; text?: string }[]; log?: [number, number]; unit?: string; max?: number }) {
  const max = fixed ?? Math.max(...rows.map((r) => r.v));
  const w = (v: number) => (log ? Math.max(2, ((Math.log10(Math.max(v, 10 ** log[0])) - log[0]) / (log[1] - log[0])) * 100) : Math.max(1.5, (v / max) * 100));
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[minmax(0,9em)_minmax(0,1fr)] items-center gap-2 text-base md:grid-cols-[minmax(0,13em)_minmax(0,1fr)]">
          <span>{r.label}</span>
          <span className="flex items-center gap-2">
            <i className="block h-5 rounded" style={{ width: `${Math.min(100, w(r.v)) * 0.72}%`, background: r.c }} />
            <span className="tabular-nums font-semibold">{r.text ?? r.v.toLocaleString()}{unit}</span>
          </span>
        </div>
      ))}
      {log && <p className="text-sm text-mute">Stretched scale: each equal step along a bar means 10 times more.</p>}
    </div>
  );
}

const softmax = (s: number[]) => {
  const m = Math.max(...s);
  if (!isFinite(m)) return s.map(() => NaN);
  const e = s.map((x) => Math.exp(x - m));
  const t = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / t);
};
/** Round to the number of binary digits a small number format keeps. */
const keep = (x: number, bits: number, top = Infinity) => {
  if (x === 0) return 0;
  if (Math.abs(x) > top) return Infinity;
  const q = 2 ** (Math.floor(Math.log2(Math.abs(x))) - bits + 1);
  return Math.round(x / q) * q;
};
const pct = (x: number) => (isNaN(x) ? "broken" : `${Math.round(x * 100)}%`);

function Shares({ shares, label, tone }: { shares: number[]; label: string; tone?: string }) {
  const words = ["cat", "sat", "mat"];
  const broken = shares.some(isNaN);
  return (
    <div className="rounded-xl border border-line p-3">
      <p className="text-base font-semibold" style={{ color: tone }}>{label}</p>
      <div className="mt-2 flex h-24 items-end gap-2">
        {shares.map((s, i) => (
          <div key={i} className="flex flex-1 flex-col items-center justify-end">
            <span className="text-sm tabular-nums">{pct(s)}</span>
            <i className="block w-full rounded-t" style={{ height: `${broken ? 4 : Math.max(4, s * 70)}px`, background: broken ? BAD : [QA, KB, BAL][i], transition: "height .2s" }} />
            <span className="text-sm text-mute">{words[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Example 1: two weights, one balance ---------- */
function BalanceVisuals() {
  const c = useSweep(0.5, 4, 7, 1);
  const a = 2 * c.v, b = 0.5 / c.v;
  const [eta, setEta] = useState(0.1);
  const path = (() => {
    let x = 2, y = 0.5; const pts: [number, number][] = [[0, x * x - y * y]];
    for (let i = 1; i <= 40; i++) { const e = x * y - 3; [x, y] = [x - eta * e * y, y - eta * e * x]; pts.push([i, x * x - y * y]); }
    return pts;
  })();
  const lo = 3.45, hi = 3.8;
  return (
    <>
      <Card kind="Move it yourself" title="Stretch one weight, shrink the other: the answer never moves" notice={<>The blue bar grows while the pink bar shrinks, or the other way round. The white bar, the network&apos;s answer, never moves: it stays at exactly 1. That is the change that makes no difference.</>}>
        <Bars max={8} rows={[{ label: "first weight, a", v: a, c: QA, text: a.toFixed(2) }, { label: "second weight, b", v: b, c: KB, text: b.toFixed(2) }, { label: "answer, a × b", v: a * b, c: "currentColor", text: (a * b).toFixed(2) }]} />
        <Slide id="v1c" label={<>Multiply a by {c.v.toFixed(2)} and divide b by {c.v.toFixed(2)}</>} value={c.v} min={0.5} max={4} step={0.01} onChange={c.set} auto={c.auto} play={c.play} />
      </Card>
      <Card kind="Move it yourself" title="Watch the balance while the network learns" notice={<>The balance starts at 3.75. Big steps let it slip a little. Make the steps smaller and the line goes flat: with tiny enough steps the balance would never move at all.</>}>
        <svg viewBox="0 0 320 150" className="mx-auto w-full max-w-xl" role="img" aria-label="The balance over 40 learning steps">
          <line x1="36" x2="310" y1={130 - ((3.75 - lo) / (hi - lo)) * 115} y2={130 - ((3.75 - lo) / (hi - lo)) * 115} stroke="currentColor" strokeOpacity=".35" strokeDasharray="4 4" />
          <text x="40" y={124 - ((3.75 - lo) / (hi - lo)) * 115} fontSize="12" fill="currentColor" fillOpacity=".7">where it started: 3.75</text>
          <path d={path.map(([i, v], j) => `${j ? "L" : "M"}${36 + (i / 40) * 274} ${130 - ((Math.max(lo, v) - lo) / (hi - lo)) * 115}`).join("")} fill="none" stroke={BAL} strokeWidth="3" />
          <text x="36" y="146" fontSize="12" fill="currentColor" fillOpacity=".7">step 0</text>
          <text x="310" y="146" fontSize="12" textAnchor="end" fill="currentColor" fillOpacity=".7">step 40</text>
        </svg>
        <p className="text-base">Balance moved by <strong className="tabular-nums">{(path[40][1] - 3.75).toFixed(3)}</strong> in total.</p>
        <Slide id="v1e" label={<>Step size: <span style={{ color: ETA }}>{eta.toFixed(3)}</span></>} value={eta} min={0.005} max={0.1} step={0.005} onChange={setEta} />
      </Card>
    </>
  );
}

/* ---------- Example 2: query and key ---------- */
const HEAD_END = [-0.84, -1.99, -2.61, -2.29, -1.27, -0.93, -1.88, -1.52, -1.36, -1.26, -0.69, -1.29, -3.12, -3.79, -1.41, -3.63, -2.71, -3.14, -3.02, -2.61, -2.76, -3.23, -2.0, -1.93];
const HEAD_START = [0.0, -0.01, -0.02, 0, -0.02, -0.02, 0, -0.01, 0, 0.02, 0.01, 0, -0.01, 0, 0.01, 0.01, -0.02, -0.04, 0.05, -0.01, -0.02, 0, -0.01, 0];
function AttentionVisuals() {
  const c = useSweep(0.4, 3, 7, 1);
  const [both, setBoth] = useState(true);
  const q = [3 * c.v, -0.5 * c.v], k = both ? [4 / c.v, 1 / c.v] : [4, 1];
  const score = (q[0] * k[0] + q[1] * k[1]) / Math.SQRT2;
  const t = useSweep(0, 1, 8, 0);
  const arrow = (v: number[], col: string) => <line x1="40" y1="84" x2={40 + v[0] * 17} y2={84 - v[1] * 17} stroke={col} strokeWidth="5" strokeLinecap="round" />;
  return (
    <>
      <Card kind="Move it yourself" title="Grow the query, shrink the key: the score stays put" notice={<>With both boxes moving together the score is locked at 8.13. Switch to &ldquo;query only&rdquo; and the score runs away. The model can&apos;t see the paired change, only the unpaired one.</>}>
        <div className="grid items-center gap-3 md:grid-cols-2">
          <svg viewBox="0 0 220 120" className="mx-auto w-full max-w-xl" role="img" aria-label="Query and key arrows">
            <line x1="10" x2="210" y1="84" y2="84" stroke="currentColor" strokeOpacity=".2" />
            {arrow(q, QA)}{arrow(k, KB)}
            <text x="10" y="16" fontSize="13" fill={QA} fontWeight="700">query ({q[0].toFixed(1)}, {q[1].toFixed(1)})</text>
            <text x="10" y="32" fontSize="13" fill={KB} fontWeight="700">key ({k[0].toFixed(1)}, {k[1].toFixed(1)})</text>
          </svg>
          <p className="text-center"><span className="block text-base text-mute">attention score</span><span className="display text-5xl tabular-nums" style={{ color: both ? GOOD : BAD }}>{score.toFixed(2)}</span></p>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {[[true, "Query × c and key ÷ c"], [false, "Query only × c"]].map(([b, l]) => (
            <button key={String(l)} type="button" aria-pressed={both === b} onClick={() => setBoth(b as boolean)} className={`min-h-[44px] rounded-full border px-4 text-sm font-semibold ${both === b ? "border-transparent bg-ink text-paper" : "border-line"}`}>{l as string}</button>
          ))}
        </div>
        <Slide id="v2c" label={<>c = {c.v.toFixed(2)}</>} value={c.v} min={0.4} max={3} step={0.01} onChange={c.set} auto={c.auto} play={c.play} />
      </Card>
      <Card kind="Real data" title="All 24 attention heads of Pythia 14M, before and after training" notice={<>Each dot is one attention head. Before training every dot sits on the centre line: the books balance. Slide to the end of training and every one of the 24 has slid to the key side. None stayed.</>}>
        <svg viewBox="0 0 260 160" className="mx-auto w-full max-w-xl" role="img" aria-label="24 heads moving off balance">
          <line x1="215" x2="215" y1="4" y2="138" stroke="currentColor" strokeOpacity=".5" strokeDasharray="4 4" />
          <text x="215" y="154" fontSize="12" textAnchor="middle" fill="currentColor" fillOpacity=".8">balanced</text>
          <text x="6" y="154" fontSize="12" fill={KB}>← key side bigger</text>
          {HEAD_END.map((e, i) => { const r = HEAD_START[i] + (e - HEAD_START[i]) * t.v; return <circle key={i} cx={215 + r * 50} cy={9 + i * 5.5} r="4.5" fill={QA} fillOpacity=".9" stroke="#0D1117" strokeWidth="1" />; })}
        </svg>
        <Slide id="v2t" label={<>{t.v < 0.02 ? "Before training" : t.v > 0.98 ? "After training (143,000 steps)" : "During training"}</>} value={t.v} min={0} max={1} step={0.01} onChange={t.set} auto={t.auto} play={t.play} />
      </Card>
    </>
  );
}

/* ---------- Example 3: the invisible direction ---------- */
function InvisibleVisuals() {
  const off = useSweep(0, 50, 6, 0);
  const base = [2, 1, 0];
  return (
    <>
      <Card kind="Move it yourself" title="Give every score the same bonus: the shares don't move" notice={<>The scores on top climb together. The three bars underneath, which are what the model actually uses, don&apos;t move at all. So nothing can learn anything from this bonus, and learning never pushes it.</>}>
        <p className="text-lg tabular-nums">Scores: {base.map((s, i) => <span key={i} className="mr-3 font-semibold" style={{ color: [QA, KB, BAL][i] }}>{(s + off.v).toFixed(1)}</span>)}</p>
        <div className="mt-2 max-w-sm"><Shares shares={softmax(base.map((s) => s + off.v))} label="Shares of attention" /></div>
        <Slide id="v3o" label={<>Bonus added to every score: +{off.v.toFixed(1)}</>} value={off.v} min={0} max={50} step={0.5} onChange={off.set} auto={off.auto} play={off.play} />
      </Card>
      <Card kind="Real data" title="How far the do-nothing numbers moved in a test model" notice={<>Learning&apos;s push on these numbers is zero, so they should not move. Under plain learning they don&apos;t. Under Adam with ordinary 32-bit numbers they moved about a million times further.</>}>
        <Bars log={[-17, -1]} rows={[{ label: "Plain learning, 64-bit", v: 3.8e-17, c: QA, text: "0.0…4 (16 zeros)" }, { label: "Adam, 64-bit", v: 1.8e-11, c: QA, text: "0.0…2 (10 zeros)" }, { label: "Plain learning, 32-bit", v: 1e-8, c: QA, text: "0.00000001" }, { label: "Adam, 32-bit", v: 1.26e-2, c: KB, text: "0.013" }]} />
      </Card>
      <Card kind="Real data" title="Inside Pythia 14M at the end of training: what grew" notice={<>The last bar is the part that can&apos;t change any answer. It ended about 50 times bigger than the key weights that do the real work.</>}>
        <Bars rows={[{ label: "Query weights", v: 10.47, c: QA }, { label: "Key weights", v: 2.68, c: KB }, { label: "Key bias, working part", v: 12.5, c: KB }, { label: "Key bias, do-nothing part", v: 132.54, c: BAD }]} />
      </Card>
    </>
  );
}

/* ---------- Example 4: epsilon is a brake ---------- */
function GoogleVisuals() {
  const lg = useSweep(-12, -4, 8, -9);
  const n = 10 ** lg.v, eps = 1e-8;
  const adam = n / (n + eps), atan = Math.PI / 4;
  return (
    <>
      <Card kind="Move it yourself" title="The safety number is a brake on small signals" notice={<>Slide the signal down toward pure noise. Standard Adam&apos;s step shrinks to almost nothing: the brake is on. Google&apos;s version takes the same big step no matter how small the signal is. On noise, that means full-size steps in a random direction.</>}>
        <Bars max={1} rows={[{ label: "Standard Adam", v: adam, c: QA, text: `${(adam * 100).toFixed(adam < 0.01 ? 3 : 0)}% of a full step` }, { label: "Google's Adam-atan2", v: atan, c: KB, text: "79% of a full step" }]} />
        <Slide id="v4n" label={<>Size of the signal: {Number(n.toPrecision(1)).toFixed(12).replace(/0+$/, "")} {n < 3e-8 ? "(this small, it is only rounding noise)" : "(a real learning signal)"}</>} value={lg.v} min={-12} max={-4} step={0.05} onChange={lg.set} auto={lg.auto} play={lg.play} />
      </Card>
      <Card kind="Real data" title="How far the do-nothing numbers drifted, four training recipes" notice={<>The more brake, the less drift. No brake at all (Google&apos;s version) drifted most, and in 64-bit it drifted about 10 billion times more than standard Adam. The prediction was written down before these runs.</>}>
        <p className="mb-1 text-base font-semibold">32-bit numbers</p>
        <Bars log={[-9, 0]} rows={[{ label: "Plain learning", v: 1.7e-8, c: QA, text: "0.00000002" }, { label: "Adam, bigger brake", v: 1.1e-4, c: QA, text: "0.0001" }, { label: "Standard Adam", v: 1.06e-2, c: QA, text: "0.011" }, { label: "Google's, no brake", v: 0.184, c: KB, text: "0.18" }]} />
        <p className="mb-1 mt-4 text-base font-semibold">64-bit numbers (much less rounding noise)</p>
        <Bars log={[-17, 0]} rows={[{ label: "Plain learning", v: 3.1e-17, c: QA, text: "0.0…3 (16 zeros)" }, { label: "Standard Adam", v: 1.8e-11, c: QA, text: "0.0…2 (10 zeros)" }, { label: "Google's, no brake", v: 0.188, c: KB, text: "0.19" }]} />
      </Card>
    </>
  );
}

/* ---------- Example 5: kept at a cost ---------- */
function StakesVisuals() {
  const [paying, setPaying] = useState(true);
  const [out, setOut] = useState(20);
  const [temp, setTemp] = useState(37);
  const [trace, setTrace] = useState<number[]>(Array(120).fill(37));
  const ref = useRef({ paying, out, temp });
  ref.current = { paying, out, temp };
  useEffect(() => {
    const id = setInterval(() => {
      const { paying: p, out: o, temp: T } = ref.current;
      const next = p ? T + (37 - T) * 0.25 : T + (o - T) * (1 - Math.exp(-0.5 * 0.1));
      setTemp(next); setTrace((tr) => [...tr.slice(1), next]);
    }, 100);
    return () => clearInterval(id);
  }, []);
  const effort = paying ? 0.5 * (37 - out) : 0;
  const Y = (v: number) => 110 - ((v - 0) / 42) * 100;
  return (
    <>
      <Card kind="Move it yourself" title="A cell that has to pay to stay warm" notice={<>While the cell pays, its temperature holds at 37°. Press &ldquo;Stop paying&rdquo; and watch it fall toward the outside temperature within seconds. Nothing holds it there for free. The effort it must keep spending is the number we call its stakes.</>}>
        <svg viewBox="0 0 320 124" className="mx-auto w-full max-w-xl" role="img" aria-label="Cell temperature over the last 12 seconds">
          <line x1="30" x2="316" y1={Y(37)} y2={Y(37)} stroke={GOOD} strokeOpacity=".6" strokeDasharray="4 4" />
          <text x="34" y={Y(37) - 4} fontSize="12" fill={GOOD}>target 37°</text>
          <line x1="30" x2="316" y1={Y(out)} y2={Y(out)} stroke="currentColor" strokeOpacity=".4" strokeDasharray="2 4" />
          <text x="34" y={Y(out) + 12} fontSize="12" fill="currentColor" fillOpacity=".7">outside {out}°</text>
          <path d={trace.map((v, i) => `${i ? "L" : "M"}${30 + (i / 119) * 286} ${Y(v)}`).join("")} fill="none" stroke={KB} strokeWidth="3" />
        </svg>
        <div className="mt-2 grid grid-cols-2 gap-3 text-center">
          <p><span className="block text-sm text-mute">cell temperature</span><span className="display text-3xl tabular-nums">{temp.toFixed(1)}°</span></p>
          <p><span className="block text-sm text-mute">effort being spent (its stakes)</span><span className="display text-3xl tabular-nums" style={{ color: paying ? GOOD : BAD }}>{effort.toFixed(1)}</span></p>
        </div>
        <button type="button" onClick={() => setPaying(!paying)} className="mt-3 min-h-[44px] rounded-full bg-ink px-5 font-semibold text-paper">{paying ? "Stop paying" : "Start paying again"}</button>
        <Slide id="v5o" label={<>Outside temperature: {out}°</>} value={out} min={0} max={36} step={1} onChange={setOut} />
      </Card>
      <Card kind="Picture of the idea" title="Kept for free, or kept at a cost" notice={<>A spinning wheel in space keeps its spin forever and spends nothing, because a symmetry holds it. A cell keeps its temperature only by working. Today&apos;s AI has nothing in the right-hand column.</>}>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-line p-3 text-center">
            <svg viewBox="0 0 100 70" className="mx-auto h-24" aria-hidden>
              <g><circle cx="50" cy="35" r="24" fill="none" stroke={QA} strokeWidth="4" /><line x1="50" y1="11" x2="50" y2="59" stroke={QA} strokeWidth="3" /><line x1="26" y1="35" x2="74" y2="35" stroke={QA} strokeWidth="3" /><animateTransform attributeName="transform" type="rotate" from="0 50 35" to="360 50 35" dur="4s" repeatCount="indefinite" /></g>
            </svg>
            <p className="font-semibold">Spinning wheel</p><p className="text-base">Held by symmetry. Effort: 0. Stakes: 0.</p>
          </div>
          <div className="rounded-xl border border-line p-3 text-center">
            <svg viewBox="0 0 100 70" className="mx-auto h-24" aria-hidden>
              <circle cx="50" cy="35" r="20" fill={KB} fillOpacity=".25" stroke={KB} strokeWidth="3"><animate attributeName="r" values="19;22;19" dur="1.2s" repeatCount="indefinite" /></circle>
              {[0, 1, 2].map((i) => <path key={i} d={`M${34 + i * 16} 12 q4 -5 0 -10`} fill="none" stroke={ETA} strokeWidth="2"><animate attributeName="opacity" values="0;1;0" dur="1.2s" begin={`${i * 0.3}s`} repeatCount="indefinite" /></path>)}
            </svg>
            <p className="font-semibold">Living cell</p><p className="text-base">Held by work. Effort: 8.5 every second. Stakes: 8.5.</p>
          </div>
        </div>
      </Card>
    </>
  );
}

/* ---------- Example 6: invisible to the math, not to the machine ---------- */
function PrecisionVisuals() {
  const lg = useSweep(0, 5, 9, 0);
  const off = lg.v < 0.05 ? 0 : Math.round(10 ** lg.v);
  const s = [2, 1, 0].map((x) => x + off);
  const exact = softmax([2, 1, 0]);
  const bf = softmax(s.map((x) => keep(x, 8)));
  const fp = softmax(s.map((x) => keep(x, 11, 65504)));
  const [deleted, setDeleted] = useState(false);
  const M = [
    { n: "Pythia 14M", ref: 4.41, bf: [4.87, 4.42], fp: 4.41, peak: [82110, 131] },
    { n: "Pythia 70M", ref: 3.87, bf: [5.81, 5.41], fp: 3.9, peak: [185800, 2757] },
    { n: "Pythia 160M", ref: 3.48, bf: [4.21, 3.91], fp: 3.49, peak: [138749, 893] },
    { n: "Pythia 410M", ref: 3.08, bf: [3.17, 3.08], fp: 3.08, peak: [42602, 659] },
  ];
  return (
    <>
      <Card kind="Move it yourself" title="Add the same number to every score, on paper and on two real number formats" notice={<>On paper the shares never change, however big the bonus. In bf16 the gaps between scores get rounded away and all three words end up equal: the message is erased. In fp16, past 65,504 the numbers stop existing and the result is broken.</>}>
        <p className="text-lg tabular-nums">Scores: {s.map((x, i) => <span key={i} className="mr-3 font-semibold" style={{ color: [QA, KB, BAL][i] }}>{x.toLocaleString()}</span>)}</p>
        <div className="mt-2 grid gap-3 md:grid-cols-3">
          <Shares shares={exact} label="On paper (exact math)" tone={GOOD} />
          <Shares shares={bf} label="bf16 (keeps 2 to 3 digits)" />
          <Shares shares={fp} label="fp16 (nothing above 65,504)" />
        </div>
        <Slide id="v6o" label={<>Bonus added to every score: +{off.toLocaleString()}</>} value={lg.v} min={0} max={5} step={0.02} onChange={lg.set} auto={lg.auto} play={lg.play} />
      </Card>
      <Card kind="Real data" title="Four released AI models: keep the do-nothing numbers, or delete them" notice={<>Press the button. With the numbers kept, every model is broken in fp16 and worse in bf16. Delete them and all four work in fp16, and two of them land right back on the correct score in bf16. Lower is better; &ldquo;correct&rdquo; is the model at full precision.</>}>
        <div className="flex flex-wrap gap-2">
          {[[false, "Keep them (as released)"], [true, "Delete them"]].map(([b, l]) => (
            <button key={String(l)} type="button" aria-pressed={deleted === b} onClick={() => setDeleted(b as boolean)} className={`min-h-[44px] rounded-full border px-4 text-sm font-semibold ${deleted === b ? "border-transparent bg-ink text-paper" : "border-line"}`}>{l as string}</button>
          ))}
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm md:text-base">
            <thead><tr className="text-mute"><th className="py-1 pr-2 font-semibold">Pythia</th><th className="pr-2 font-semibold">Correct</th><th className="pr-2 font-semibold">bf16</th><th className="pr-2 font-semibold">fp16</th><th className="font-semibold">Top score</th></tr></thead>
            <tbody>
              {M.map((m) => { const b = m.bf[deleted ? 1 : 0]; const ok = Math.abs(b - m.ref) < 0.05; return (
                <tr key={m.n} className="border-t border-line tabular-nums">
                  <td className="py-2 pr-2 font-semibold">{m.n.replace("Pythia ", "")}</td><td className="pr-2">{m.ref.toFixed(2)}</td>
                  <td className="pr-2 font-semibold" style={{ color: ok ? GOOD : BAD }}>{b.toFixed(2)}</td>
                  <td className="pr-2 font-semibold" style={{ color: deleted ? GOOD : BAD }}>{deleted ? m.fp.toFixed(2) : "broken"}</td>
                  <td>{m.peak[deleted ? 1 : 0].toLocaleString()}</td>
                </tr>); })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

const MAP: Record<string, () => JSX.Element> = { balance: BalanceVisuals, attention: AttentionVisuals, invisible: InvisibleVisuals, google: GoogleVisuals, stakes: StakesVisuals, precision: PrecisionVisuals };

export default function ExampleVisuals({ id }: { id: string }) {
  const V = MAP[id];
  if (!V) return null;
  return (
    <section className="mt-6 min-w-0">
      <p className="text-base font-semibold text-mute">See it</p>
      <p className="text-lg">These pictures move by themselves. Drag a slider to take over, and press Play to let it run again.</p>
      <div className="mt-3 grid grid-cols-1 gap-4"><V /></div>
    </section>
  );
}
