"use client";

import { useRef, useState } from "react";

import { howTaught, panels, type Panel, type Status } from "@/lib/adminSample";
import { AdminChart, Flow, tone } from "./AdminCharts";

const words: Record<Status, string> = { good: "Good", watch: "Watch", fix: "Fix" };
const marks: Record<Status, string> = { good: "M5 9.5l3 3 5.5-6", watch: "M9 5v5M9 13v.01", fix: "M6 6l6 6M12 6l-6 6" };
const groups = Array.from(new Set(panels.map((p) => p.group)));

const Mark = ({ s }: { s: Status }) => (
  <svg viewBox="0 0 18 18" className="h-[18px] w-[18px] shrink-0" aria-hidden>
    <circle cx={9} cy={9} r={9} fill={tone[s]} />
    <path d={marks[s]} stroke={s === "watch" ? "#0d1117" : "rgb(var(--card))"} strokeWidth={2.2} strokeLinecap="round" fill="none" />
  </svg>
);

function Native({ n }: { n: Panel["native"] }) {
  const cell = (text: string, r: number, c: number) =>
    n.look[0] === r && n.look[1] === c ? <mark className="rounded bg-[#ffe27a] px-1.5 py-0.5 font-bold text-[#0d1117]">{text}</mark> : text;
  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-line">
        <p className="border-b border-line bg-paper px-4 py-2.5 font-semibold text-ink">{n.where}</p>
        <table className="w-full text-ink">
          {n.head && (
            <thead>
              <tr>
                {n.head.map((h, i) => (
                  <th key={h} scope="col" className={`px-4 pb-1 pt-3 font-semibold text-mute ${i ? "text-right" : "text-left"}`}>{h}</th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {n.rows.map((row, r) => (
              <tr key={r} className="border-t border-line first:border-t-0">
                {row.map((text, c) => (
                  <td key={c} className={`px-4 py-2 [overflow-wrap:anywhere] ${c ? "text-right" : ""}`}>{cell(text, r, c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-mute">{n.read}</p>
    </div>
  );
}

function Scale({ p }: { p: Panel }) {
  const zones = (["good", "watch", "fix"] as Status[]).map((s, i) => [s, p.zones[i]] as const).filter(([, z]) => z);
  return (
    <div className="mt-6">
      <div className="relative h-4" aria-hidden>
        <span className="absolute bottom-0.5 -translate-x-1/2 border-x-[7px] border-t-[10px] border-x-transparent border-t-ink" style={{ left: `${p.at}%` }} />
      </div>
      <div className="flex gap-0.5">
        {zones.map(([s, z]) => (
          <p key={s} className="min-w-0 flex-1 text-center text-sm leading-snug text-mute">
            <span className="mb-1.5 block h-2.5 rounded-full" style={{ background: tone[s] }} aria-hidden />
            <strong className="block text-ink">{words[s]}</strong>
            {z}
          </p>
        ))}
      </div>
    </div>
  );
}

/** The traffic class's admin page with sample numbers: the whole path first, then one panel for each question. */
export default function AdminPage() {
  const [on, setOn] = useState(0);
  const [inTool, setInTool] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const p = panels[on];

  const go = (i: number) => {
    const next = (i + panels.length) % panels.length;
    setOn(next);
    setInTool(false);
    // Keep the chosen question in sight on a phone, without moving the page itself.
    const box = strip.current;
    const chip = box?.querySelector<HTMLElement>(`[data-i="${next}"]`);
    if (box && chip) box.scrollTo({ left: chip.offsetLeft - 16, behavior: "smooth" });
  };

  return (
    <section id="admin" aria-labelledby="admin-title" className="adm scroll-mt-[72px] bg-paper py-20 md:py-28">
      <div className="wrap">
        <h2 id="admin-title" className="display max-w-[18ch] text-4xl md:text-6xl">One admin page to see it all</h2>
        <p className="mt-6 max-w-[62ch] text-lg text-mute md:text-xl">
          A department needs a boss who can see what&apos;s going on. You turn on this private page inside your own app before Module 1, learn to read it in Module 3, and later modules add to it.
          Every number is a chart, with why it matters and what to do about it.
        </p>

        <p className="mt-4 max-w-[62ch] text-lg font-semibold text-ink md:text-xl">
          Yours will probably look different, and that&apos;s fine. What matters is that it tells you the same things.
        </p>

        <div className="mt-10 rounded-[28px] bg-iris p-5 text-white md:p-9">
          <h3 className="display max-w-[24ch] text-2xl md:text-4xl">780 people came this week. Sign-up is where you lose them.</h3>
          <div className="mt-7"><Flow /></div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[20rem_1fr]">
          <div ref={strip} role="group" aria-label="Pick a question" className="relative flex gap-2 overflow-x-auto p-1 lg:block lg:overflow-visible">
            {groups.map((g) => (
              <div key={g} className="flex shrink-0 gap-2 lg:mb-5 lg:block lg:shrink">
                <p className="hidden px-3 pb-1 font-bold text-ink lg:block">{g}</p>
                {panels.map((x, i) =>
                  x.group === g ? (
                    <button
                      key={x.chart}
                      type="button"
                      data-i={i}
                      aria-pressed={i === on}
                      onClick={() => go(i)}
                      className={`flex min-h-[44px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 text-left text-ink lg:w-full ${i === on ? "bg-card font-semibold shadow-[inset_0_0_0_2px_rgb(var(--accent))]" : "bg-card/60 hover:bg-card lg:bg-transparent"}`}
                    >
                      <Mark s={x.status} />
                      <span className="sr-only">{words[x.status]}: </span>
                      {x.question}
                    </button>
                  ) : null
                )}
              </div>
            ))}
          </div>

          <article aria-live="polite" className="min-w-0 rounded-[28px] bg-card p-5 md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold leading-tight text-ink md:text-2xl">{p.question}</h3>
                <p className="mt-1 text-mute">{p.tool}, Module {p.module}</p>
              </div>
              <p className="flex shrink-0 items-center gap-2 font-bold text-ink"><Mark s={p.status} />{words[p.status]}</p>
            </div>
            <p className="mt-4 text-mute">
              <span className="block text-5xl font-extrabold tracking-tight text-ink">{p.big}</span>
              {p.unit}
            </p>
            <div className="mt-5 flex gap-1 rounded-xl bg-paper p-1" role="group" aria-label="Where to look">
              {[false, true].map((t) => (
                <button key={String(t)} type="button" aria-pressed={inTool === t} onClick={() => setInTool(t)} className={`min-h-[44px] flex-1 rounded-lg px-2 font-semibold ${inTool === t ? "bg-card text-ink shadow-sm" : "text-mute hover:text-ink"}`}>
                  {t ? (p.chart === "plan" ? "The plan itself" : "Inside the tool") : "Your admin page"}
                </button>
              ))}
            </div>
            <div className="flex flex-col justify-center pt-7 lg:min-h-[330px]">{inTool ? <Native n={p.native} /> : <AdminChart name={p.chart} />}</div>
            <Scale p={p} />
            <dl className="mt-6 grid gap-x-4 gap-y-1 border-t border-line pt-5 sm:grid-cols-[auto_1fr] sm:gap-y-2">
              <dt className="font-bold text-ink">Why it matters</dt>
              <dd className="mb-2 text-mute sm:mb-0">{p.why}</dd>
              <dt className="font-bold text-ink">Do this</dt>
              <dd className="text-ink">{p.next}</dd>
            </dl>
            <div className="mt-6 flex items-center justify-between gap-3">
              <button type="button" onClick={() => go(on - 1)} className="min-h-[44px] rounded-xl px-4 font-semibold text-ink shadow-[inset_0_0_0_1.5px_rgb(var(--line))] hover:bg-paper">Back</button>
              <span className="text-mute">{on + 1} of {panels.length}</span>
              <button type="button" onClick={() => go(on + 1)} className="min-h-[44px] rounded-xl px-4 font-semibold text-ink shadow-[inset_0_0_0_1.5px_rgb(var(--line))] hover:bg-paper">Next</button>
            </div>
          </article>
        </div>
        <p className="mt-5 max-w-[75ch] text-mute">
          Sample numbers from our practice app. The tool views are simplified drawings, not screenshots. Only you can open your page.
        </p>

        <h3 className="display mt-16 text-3xl md:text-4xl">How you learn every tool</h3>
        <ol className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {howTaught.map(([t, d], i) => (
            <li key={t} className="rounded-2xl bg-card p-5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-iris font-bold text-white" aria-hidden>{i + 1}</span>
              <strong className="mt-4 block text-lg text-ink">{t}</strong>
              <span className="text-mute">{d}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
