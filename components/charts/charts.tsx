"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// A small chart kit: no chart library, just React and viz.css. Every chart has a "See the numbers" table.

export type Pair = [string, number];
const whole = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const short = (n: number) => (Math.abs(n) >= 10000 ? n.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 }) : whole(n));

/** Knows its own width, even if the chart was empty at first and only drew itself later. */
function useWidth() {
  const [w, setW] = useState(0);
  const eye = useRef<ResizeObserver | null>(null);
  const ref = useCallback((el: HTMLDivElement | null) => {
    eye.current?.disconnect();
    if (!el) return;
    eye.current = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    eye.current.observe(el);
  }, []);
  return [ref, w] as const;
}

/** Round numbers for an axis: 0, 25, 50, 75, 100. Counts never get half steps. */
export function ticks(max: number, want = 4) {
  if (max <= 0) return [0, 1];
  const raw = max / want;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(Number.isInteger(max) ? 1 : 0, [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw)!);
  const top = Math.ceil(max / step - 1e-9);
  return Array.from({ length: top + 1 }, (_, i) => +(i * step).toPrecision(12));
}

/** The frame around every chart: a title, what it means, and the same numbers as a table. */
export function Card({ title, note, head, rows, children, className = "" }: { title: string; note?: React.ReactNode; head?: string[]; rows?: (string | number)[][]; children: React.ReactNode; className?: string }) {
  return (
    <figure className={`viz ${className}`}>
      <figcaption>
        <h3 className="viz-title">{title}</h3>
        {note && <p className="viz-note">{note}</p>}
      </figcaption>
      <div className="viz-body">{children}</div>
      {head && rows && rows.length > 0 && (
        <details className="viz-more">
          <summary>See the numbers</summary>
          <div tabIndex={0} role="region" aria-label={`${title}, as a table`}>
            <table>
              <thead>
                <tr>
                  {head.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j}>{typeof c === "number" ? whole(c) : c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}

const Tip = ({ x, w, children }: { x: number; w: number; children: React.ReactNode }) => (
  <div className="viz-tip" style={x > w / 2 ? { right: w - x + 12 } : { left: x + 12 }}>
    {children}
  </div>
);

// ---------------------------------------------------------------- Speedometer

export interface Zone {
  to: number;
  name: string;
  color: "good" | "ok" | "bad";
}
/** Google's own cut-offs for a Lighthouse score. */
export const scoreZones: Zone[] = [
  { to: 50, name: "Poor", color: "bad" },
  { to: 90, name: "Needs work", color: "ok" },
  { to: 100, name: "Good", color: "good" },
];

const at = (r: number, part: number) => [110 - r * Math.cos(Math.PI * part), 106 - r * Math.sin(Math.PI * part)];
const arc = (r: number, a: number, b: number) => {
  const [x1, y1] = at(r, a);
  const [x2, y2] = at(r, b);
  return `M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}`;
};

/** A speedometer. With zones it shows red, yellow and green. Without them it just fills up. */
export function Gauge({ value, max = 100, label, means, zones, show = (n) => whole(n) }: { value: number | null; max?: number; label: string; means?: string; zones?: Zone[]; show?: (n: number) => string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 60);
    return () => clearTimeout(t);
  }, []);
  const part = value === null ? 0 : Math.min(1, Math.max(0, value / max));
  const zone = value === null ? undefined : zones?.find((z) => value < z.to || z === zones[zones.length - 1]);
  const len = Math.PI * 86;
  const text = value === null ? "No data yet" : show(value);
  return (
    <div style={{ textAlign: "center", minWidth: 0 }}>
      <svg viewBox="0 0 220 122" role="img" aria-label={`${label}: ${text}${zone ? `, ${zone.name.toLowerCase()}` : ""}`} style={{ width: "100%", maxWidth: 250, margin: "0 auto", display: "block" }}>
        {zones ? (
          zones.map((z, i) => {
            const from = i ? zones[i - 1].to / max : 0;
            return <path key={z.name} d={arc(86, from + (i ? 0.008 : 0), z.to / max - (i < zones.length - 1 ? 0.008 : 0))} fill="none" stroke={`var(--viz-${z.color})`} strokeWidth={16} opacity={!zone || zone === z ? 1 : 0.28} />;
          })
        ) : (
          <>
            <path d={arc(86, 0, 1)} fill="none" stroke="var(--viz-track)" strokeWidth={16} strokeLinecap="round" />
            {part > 0 && <path className="viz-arc" d={arc(86, 0, 1)} fill="none" stroke="var(--viz-1)" strokeWidth={16} strokeLinecap="round" strokeDasharray={`${len} ${len * 2}`} strokeDashoffset={on ? len * (1 - part) : len} />}
          </>
        )}
        {Array.from({ length: 11 }, (_, i) => {
          const [x1, y1] = at(72, i / 10);
          const [x2, y2] = at(i % 5 ? 69 : 65, i / 10);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--viz-old)" strokeWidth={i % 5 ? 1 : 2} />;
        })}
        <g className="viz-needle" style={{ transform: `rotate(${(on ? part : 0) * 180}deg)`, transformOrigin: "110px 106px" }} opacity={value === null ? 0.3 : 1}>
          <path d="M110 101.5L50 106L110 110.5Z" fill="var(--viz-ink)" />
        </g>
        <circle cx={110} cy={106} r={9} fill="var(--viz-ink)" />
        <circle cx={110} cy={106} r={3} fill="var(--viz-surface)" />
      </svg>
      <p style={{ fontSize: value === null ? 20 : 36, fontWeight: 750, letterSpacing: "-.02em", lineHeight: 1.15, marginTop: 4 }}>{text}</p>
      <p style={{ fontWeight: 600 }}>{label}</p>
      {zone && (
        <p style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span aria-hidden style={{ width: 10, height: 10, borderRadius: 5, background: `var(--viz-${zone.color})` }} />
          {zone.name}
        </p>
      )}
      {means && (
        <p className="viz-note" style={{ fontSize: 15 }}>
          {means}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Lines over time

export interface Series {
  name: string;
  values: (number | null)[];
  /** Gray, for "the time before". */
  old?: boolean;
  /** 1 to 4. Keep the same number for the same thing on every chart. */
  color?: number;
}
const hue = (s: Series, i: number) => (s.old ? "var(--viz-old)" : `var(--viz-${s.color ?? i + 1})`);

export function Lines({ labels, series, height = 240, max, show = short, name }: { labels: string[]; series: Series[]; height?: number; max?: number; show?: (n: number) => string; name: string }) {
  const [ref, w] = useWidth();
  const [i, setI] = useState<number | null>(null);
  const ys = ticks(max ?? Math.max(0, ...series.flatMap((s) => s.values.map((v) => v ?? 0))));
  const top = ys[ys.length - 1];
  const L = Math.max(...ys.map((y) => show(y).length)) * 8 + 12;
  const pw = Math.max(1, w - L - 12);
  const ph = height - 34;
  const x = (k: number) => L + (labels.length < 2 ? pw / 2 : (k / (labels.length - 1)) * pw);
  const y = (v: number) => 8 + ph - (v / top) * ph;
  const every = Math.max(1, Math.ceil(labels.length / Math.max(2, Math.floor(pw / 84))));
  const near = (px: number) => Math.min(labels.length - 1, Math.max(0, Math.round(((px - L) / pw) * (labels.length - 1))));
  const path = (v: (number | null)[]) => {
    let pen = "M";
    return v
      .map((n, k) => {
        if (n === null) return (pen = "M"), "";
        const s = `${pen}${x(k).toFixed(1)} ${y(n).toFixed(1)}`;
        pen = "L";
        return s;
      })
      .join("");
  };
  const main = series.filter((s) => !s.old);
  return (
    <>
      {series.length > 1 && (
        <ul className="viz-legend">
          {series.map((s, k) => (
            <li key={s.name}>
              <span aria-hidden style={{ width: 18, height: 3, borderRadius: 2, background: hue(s, k) }} />
              {s.name}
            </li>
          ))}
        </ul>
      )}
      <div
        ref={ref}
        className="viz-plot"
        tabIndex={0}
        role="group"
        aria-label={`${name}. Use the left and right arrow keys to read each point.`}
        onPointerMove={(e) => setI(near(e.clientX - e.currentTarget.getBoundingClientRect().left))}
        onPointerLeave={() => setI(null)}
        onBlur={() => setI(null)}
        onKeyDown={(e) => {
          const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          setI((k) => Math.min(labels.length - 1, Math.max(0, k === null ? labels.length - 1 : k + d)));
        }}
        style={{ height }}
      >
        {w > 0 && (
          <svg width={w} height={height} aria-hidden style={{ display: "block", overflow: "visible" }}>
            {ys.map((t) => (
              <g key={t}>
                <line x1={L} x2={w - 12} y1={y(t)} y2={y(t)} stroke="var(--viz-grid)" />
                <text x={L - 10} y={y(t) + 4} textAnchor="end" fontSize={13} fill="var(--viz-mute)">
                  {show(t)}
                </text>
              </g>
            ))}
            {labels.map(
              (t, k) =>
                (labels.length - 1 - k) % every === 0 && (
                  <text key={k} x={x(k)} y={height - 4} textAnchor={k === labels.length - 1 && labels.length > 1 ? "end" : k === 0 && labels.length > 1 ? "start" : "middle"} fontSize={13} fill="var(--viz-mute)">
                    {t}
                  </text>
                )
            )}
            {i !== null && <line x1={x(i)} x2={x(i)} y1={8} y2={8 + ph} stroke="var(--viz-mute)" />}
            <g className="viz-wipe">
              {main.length === 1 && !main[0].values.includes(null) && labels.length > 1 && <path d={`${path(main[0].values)}L${x(labels.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`} fill={hue(main[0], series.indexOf(main[0]))} opacity={0.12} />}
              {[...series]
                .map((s, k) => ({ s, k }))
                .sort((a, b) => Number(!!b.s.old) - Number(!!a.s.old))
                .map(({ s, k }) => (
                  <path key={s.name} d={path(s.values)} fill="none" stroke={hue(s, k)} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                ))}
            </g>
            {series.map((s, k) => {
              const p = i ?? s.values.length - 1;
              const v = s.values[p];
              return v === null || v === undefined || (s.old && i === null) ? null : <circle key={s.name} cx={x(p)} cy={y(v)} r={5} fill={hue(s, k)} stroke="var(--viz-surface)" strokeWidth={2} />;
            })}
          </svg>
        )}
        {i !== null && (
          <Tip x={x(i)} w={w}>
            <div>{labels[i]}</div>
            {series.map((s) => (
              <div key={s.name}>
                <b>{s.values[i] === null ? "None" : show(s.values[i]!)}</b> {s.name}
              </div>
            ))}
          </Tip>
        )}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Columns

export function Columns({ data, height = 200, color = 1, show = short, unit = "" }: { data: Pair[]; height?: number; color?: number; show?: (n: number) => string; unit?: string }) {
  const [ref, w] = useWidth();
  const [i, setI] = useState<number | null>(null);
  const ys = ticks(Math.max(0, ...data.map((d) => d[1])), 3);
  const top = ys[ys.length - 1];
  const L = Math.max(...ys.map((y) => show(y).length)) * 8 + 12;
  const pw = Math.max(1, w - L);
  const ph = height - 34;
  const slot = pw / data.length;
  const bw = Math.min(24, Math.max(1, slot - 2));
  const every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(pw / 72))));
  return (
    <div ref={ref} className="viz-plot" style={{ height }} onPointerLeave={() => setI(null)}>
      {w > 0 && (
        <svg width={w} height={height} role="img" aria-label={data.map(([n, v]) => `${n}: ${show(v)}`).join(", ")} style={{ display: "block", overflow: "visible" }}>
          {ys.map((t) => (
            <g key={t}>
              <line x1={L} x2={w} y1={8 + ph - (t / top) * ph} y2={8 + ph - (t / top) * ph} stroke="var(--viz-grid)" />
              <text x={L - 10} y={12 + ph - (t / top) * ph} textAnchor="end" fontSize={13} fill="var(--viz-mute)">
                {show(t)}
              </text>
            </g>
          ))}
          {data.map(([n, v], k) => {
            const h = (v / top) * ph;
            const x0 = L + slot * k + (slot - bw) / 2;
            const r = Math.min(4, h, bw / 2);
            return (
              <g key={k} className="viz-hit" onPointerEnter={() => setI(k)}>
                <rect x={L + slot * k} y={8} width={slot} height={ph} fill="transparent" />
                {h > 0 && <path className="viz-mark viz-rise" d={`M${x0} ${8 + ph}v${-(h - r)}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}v${h - r}Z`} fill={`var(--viz-${color})`} />}
                {(data.length - 1 - k) % every === 0 && (
                  <text x={L + slot * (k + 0.5)} y={height - 4} textAnchor="middle" fontSize={13} fill="var(--viz-mute)">
                    {n}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
      {i !== null && (
        <Tip x={L + slot * (i + 0.5)} w={w}>
          <b>{show(data[i][1])}</b> {unit}
          <div>{data[i][0]}</div>
        </Tip>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Ranked bars

export function RankBars({ rows, none = "Nothing yet.", color = 1, show = whole }: { rows: Pair[]; none?: string; color?: number; show?: (n: number) => string }) {
  const top = Math.max(1, ...rows.map((r) => r[1]));
  if (!rows.length) return <p className="viz-note">{none}</p>;
  return (
    <ol style={{ display: "grid", gap: 12, margin: 0, padding: 0, listStyle: "none" }}>
      {rows.map(([n, v]) => (
        <li key={n} className="viz-hit">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
            <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{n || "Unknown"}</span>
            <span style={{ fontWeight: 650, whiteSpace: "nowrap" }}>{show(v)}</span>
          </div>
          <div aria-hidden style={{ marginTop: 4, height: 10 }}>
            <div className="viz-mark viz-grow" style={{ height: 10, borderRadius: "0 4px 4px 0", background: `var(--viz-${color})`, width: v ? `${Math.max(0.6, (v / top) * 100)}%` : 0 }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------- One whole, split up

export function Split({ parts, none = "Nothing yet." }: { parts: Pair[]; none?: string }) {
  const [ref, w] = useWidth();
  const total = parts.reduce((n, p) => n + p[1], 0);
  if (!total) return <p className="viz-note">{none}</p>;
  const pct = (n: number) => `${Math.round((n / total) * 100)}%`;
  return (
    <div ref={ref}>
      <div role="img" aria-label={parts.map(([n, v]) => `${n}: ${pct(v)}`).join(", ")} style={{ display: "flex", gap: 2, height: 28 }}>
        {parts.map(
          ([n, v], i) =>
            v > 0 && (
              <div key={n} title={`${n}: ${whole(v)} (${pct(v)})`} style={{ flexGrow: v, flexBasis: 0, minWidth: 3, background: `var(--viz-${(i % 4) + 1})`, borderRadius: 4, color: "var(--viz-on)", fontWeight: 650, fontSize: 14, lineHeight: "28px", paddingLeft: (v / total) * w > 52 ? 8 : 0 }}>
                {(v / total) * w > 52 ? pct(v) : ""}
              </div>
            )
        )}
      </div>
      <ul className="viz-legend" style={{ margin: "14px 0 0", fontSize: 15 }}>
        {parts.map(([n, v], i) => (
          <li key={n}>
            <span aria-hidden style={{ width: 12, height: 12, borderRadius: 3, background: `var(--viz-${(i % 4) + 1})` }} />
            {n} <span style={{ color: "var(--viz-ink)", fontWeight: 650 }}>{whole(v)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------- Funnel

export function Funnel({ steps }: { steps: Pair[] }) {
  const top = Math.max(1, steps[0]?.[1] ?? 0);
  const part = (n: number) => Math.max(0.012, n / top) * 100;
  return (
    <ol style={{ margin: 0, padding: 0, listStyle: "none" }}>
      {steps.map(([name, n], i) => {
        const next = steps[i + 1]?.[1];
        const a = part(n);
        const b = next === undefined ? 0 : part(next);
        return (
          <li key={name}>
            <p style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
              <span style={{ fontWeight: 600 }}>{name}</span>
              <span style={{ fontWeight: 750, fontSize: 20, lineHeight: 1.2 }}>{whole(n)}</span>
            </p>
            <div aria-hidden style={{ height: 34, width: `${a}%`, margin: "0 auto", background: "var(--viz-1)", borderRadius: 6 }} />
            {next !== undefined && (
              <div style={{ position: "relative", height: 44 }}>
                <svg aria-hidden viewBox="0 0 100 44" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
                  <path d={`M${50 - a / 2} 0H${50 + a / 2}L${50 + b / 2} 44H${50 - b / 2}Z`} fill="var(--viz-1)" opacity={0.16} />
                </svg>
                <p style={{ position: "relative", textAlign: "center", lineHeight: "44px", fontSize: 15 }}>{n ? `${Math.round((next / n) * 100)} of every 100 went on` : "Waiting for visitors"}</p>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

// ---------------------------------------------------------------- Heatmap

/** Stronger color means more. null means there's nothing to show there yet. */
export function Heat({ rows, cols, values, show = whole, unit = "", colEvery = 1, big = false }: { rows: string[]; cols: string[]; values: (number | null)[][]; show?: (n: number) => string; unit?: string; colEvery?: number; big?: boolean }) {
  const top = Math.max(0, ...values.flat().map((v) => v ?? 0));
  const [tip, setTip] = useState("");
  return (
    <div>
      <div role="img" aria-label={`Heatmap. The highest is ${show(top)} ${unit}.`} style={{ display: "grid", gridTemplateColumns: `auto repeat(${cols.length}, minmax(0, 1fr))`, gap: 2 }} onPointerLeave={() => setTip("")}>
        {rows.map((r, i) => [
          <span key={r} style={{ fontSize: 13, color: "var(--viz-mute)", paddingRight: 8, alignSelf: "center", whiteSpace: "nowrap" }}>
            {r}
          </span>,
          ...cols.map((c, j) => {
            const v = values[i]?.[j] ?? null;
            const p = v && top ? 14 + (v / top) * 86 : 0;
            return (
              <div
                key={c}
                className="viz-hit"
                onPointerEnter={() => v !== null && setTip(`${r}, ${c}: ${show(v)} ${unit}`)}
                style={{ height: big ? 34 : 24, borderRadius: 4, background: v === null ? "transparent" : p ? `color-mix(in srgb, var(--viz-1) ${p}%, var(--viz-surface))` : "var(--viz-grid)", display: "grid", placeItems: "center", fontSize: 13, color: p > 55 ? "var(--viz-on)" : "var(--viz-ink)" }}
              >
                {big && v !== null ? show(v) : ""}
              </div>
            );
          }),
        ])}
        <span />
        {cols.map((c, j) => (
          <span key={c} style={{ fontSize: 13, color: "var(--viz-mute)", whiteSpace: "nowrap", paddingTop: 4, textAlign: big ? "center" : "left", overflow: "visible" }}>
            {j % colEvery === 0 ? c : ""}
          </span>
        ))}
      </div>
      <p aria-live="polite" style={{ minHeight: 24, marginTop: 8, fontSize: 15 }}>
        {tip || <span className="viz-note">{top ? "Point at a square to read it. Stronger color means more." : "The squares fill in as people visit."}</span>}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- Flow (where they came from, where they landed)

export function Flow({ links, height = 320, left, right }: { links: [string, string, number][]; height?: number; left: string; right: string }) {
  const [ref, w] = useWidth();
  const [on, setOn] = useState<number | null>(null);
  if (!links.length) return <p className="viz-note">The paths show up here once people visit.</p>;
  const total = links.reduce((n, l) => n + l[2], 0);
  const side = (k: 0 | 1) => {
    const m = new Map<string, number>();
    links.forEach((l) => m.set(l[k], (m.get(l[k]) ?? 0) + l[2]));
    const list = Array.from(m).sort((a, b) => b[1] - a[1]);
    // Names need 22 pixels each, so small ones get a little extra room around them.
    const gap = 10;
    const room = height - gap * (list.length - 1);
    const min = Math.min(24, room / list.length);
    const extra = room - min * list.length;
    let y = 0;
    return new Map(
      list.map(([n, v]) => {
        const h = min + (v / total) * extra;
        const box = { y, h, v, used: 0 };
        y += h + gap;
        return [n, box] as const;
      })
    );
  };
  const A = side(0);
  const B = side(1);
  const order = Array.from(A.keys());
  const sorted = [...links].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]) || B.get(a[1])!.y - B.get(b[1])!.y);
  const label = Math.min(190, Math.max(96, w * 0.3));
  const x1 = label;
  const x2 = w - label;
  const cut = (s: string) => (s.length > label / 7.6 ? `${s.slice(0, Math.floor(label / 7.6) - 1)}…` : s);
  return (
    <div ref={ref}>
      <p className="viz-note" style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 10 }}>
        <span>{left}</span>
        <span>{right}</span>
      </p>
      {w > 0 && (
        <svg width={w} height={height} role="img" aria-label={sorted.map((l) => `${l[0]} to ${l[1]}: ${l[2]}`).join(", ")} style={{ display: "block" }} onPointerLeave={() => setOn(null)}>
          {sorted.map(([a, b, v], k) => {
            const p = A.get(a)!;
            const q = B.get(b)!;
            const h1 = (v / p.v) * p.h;
            const h2 = (v / q.v) * q.h;
            const y1 = p.y + p.used;
            const y2 = q.y + q.used;
            p.used += h1;
            q.used += h2;
            const m = (x1 + x2) / 2;
            return (
              <path key={`${a}|${b}`} onPointerEnter={() => setOn(k)} d={`M${x1 + 8} ${y1}C${m} ${y1} ${m} ${y2} ${x2 - 8} ${y2}V${y2 + h2}C${m} ${y2 + h2} ${m} ${y1 + h1} ${x1 + 8} ${y1 + h1}Z`} fill={`var(--viz-${(order.indexOf(a) % 4) + 1})`} opacity={on === k ? 0.7 : on === null ? 0.32 : 0.14} style={{ transition: "opacity .15s" }}>
                <title>{`${a} to ${b}: ${whole(v)}`}</title>
              </path>
            );
          })}
          {([A, B] as const).map((m, s) =>
            Array.from(m).map(([n, b], i) => (
              <g key={`${s}${n}`}>
                <rect x={s ? x2 - 8 : x1} y={b.y} width={8} height={b.h} rx={3} fill={s ? "var(--viz-old)" : `var(--viz-${(i % 4) + 1})`} />
                <text x={s ? x2 + 8 : x1 - 8} y={b.y + b.h / 2 + 5} textAnchor={s ? "start" : "end"} fontSize={14} fill="var(--viz-ink)">
                  <title>{n}</title>
                  {cut(n)}
                </text>
              </g>
            ))
          )}
        </svg>
      )}
      <p aria-live="polite" style={{ minHeight: 24, marginTop: 8, fontSize: 15 }}>
        {on !== null && sorted[on] ? `${sorted[on][0]} to ${sorted[on][1]}: ${whole(sorted[on][2])}` : <span className="viz-note">Thicker means more people.</span>}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- A result against its goal

export function Goal({ label, value, good, ok, show }: { label: string; value: number; good: number; ok: number; show: (n: number) => string }) {
  const max = Math.max(ok * 1.5, value * 1.1);
  const zone = value <= good ? "good" : value <= ok ? "ok" : "bad";
  const word = { good: "Good", ok: "Needs work", bad: "Poor" }[zone];
  const p = (n: number) => `${(n / max) * 100}%`;
  return (
    <div role="img" aria-label={`${label}: ${show(value)}, ${word}. The goal is ${show(good)} or less.`}>
      <p style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <span>{label}</span>
        <span style={{ whiteSpace: "nowrap" }}>
          <b>{show(value)}</b> {word}
        </span>
      </p>
      <div style={{ position: "relative", height: 26, marginTop: 4 }}>
        <div style={{ position: "absolute", inset: "8px 0", display: "flex", gap: 2 }}>
          {(
            [
              ["good", good],
              ["ok", ok - good],
              ["bad", max - ok],
            ] as const
          ).map(([c, n]) => (
            <div key={c} style={{ width: p(n), background: `var(--viz-${c})`, opacity: c === zone ? 1 : 0.28, borderRadius: 4 }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: p(value), top: 0, width: 6, marginLeft: -3, height: 26, borderRadius: 3, background: "var(--viz-ink)", boxShadow: "0 0 0 2px var(--viz-surface)" }} />
      </div>
      <p className="viz-note" style={{ fontSize: 14 }}>
        Goal: {show(good)} or less
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- A big number with a tiny line

export function Stat({ label, value, means, trend, change }: { label: string; value: string; means?: string; trend?: number[]; change?: { pct: number; than: string } | null }) {
  const top = Math.max(1, ...(trend ?? []));
  const pts = (trend ?? []).map((v, i) => `${((i / Math.max(1, trend!.length - 1)) * 100).toFixed(1)},${(30 - (v / top) * 26).toFixed(1)}`);
  return (
    <div className="viz" style={{ padding: 20 }}>
      <p className="viz-note" style={{ margin: 0 }}>
        {label}
      </p>
      <p style={{ fontSize: 38, fontWeight: 750, letterSpacing: "-.02em", lineHeight: 1.15 }}>{value}</p>
      {change && (
        <p style={{ fontSize: 15 }}>
          <span aria-hidden style={{ color: change.pct === 0 ? "var(--viz-mute)" : change.pct > 0 ? "var(--viz-good)" : "var(--viz-bad)" }}>{change.pct === 0 ? "●" : change.pct > 0 ? "▲" : "▼"}</span> {change.pct === 0 ? "Same as" : `${Math.abs(change.pct)}% ${change.pct > 0 ? "more" : "less"} than`} {change.than}
        </p>
      )}
      {means && (
        <p className="viz-note" style={{ fontSize: 15 }}>
          {means}
        </p>
      )}
      {pts.length > 1 && (
        <svg aria-hidden viewBox="0 0 100 32" preserveAspectRatio="none" style={{ width: "100%", height: 36, marginTop: "auto", paddingTop: 8, overflow: "visible" }}>
          <polyline points={pts.join(" ")} fill="none" stroke="var(--viz-1)" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}
