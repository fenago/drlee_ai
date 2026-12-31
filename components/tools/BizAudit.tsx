"use client";

// Pick what eats up the week, answer five short questions about each, and get a one-page audit to print or copy.
// Everything runs in the browser. Answers are kept for this tab only, and ph-no-capture keeps them out of PostHog's recordings.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HURT, RULES, SAMPLE, SOURCES, TASKS, asText, checkFor, fixFor, hours, labelOf, proof, rank, sayHours, yearly, type Answer, type Audit, type Hurt } from "@/lib/bizAudit";
import { track } from "@/lib/track";

const KEEP = "business-audit";
const EMPTY: Audit = { business: "", rate: 0, answers: [] };
const field = "mt-2 min-h-[52px] w-full rounded-xl border border-line bg-paper px-4 text-lg font-normal text-ink placeholder:text-mute";
const num = (v: string, max: number) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));

function Page({ x }: { x: Audit }) {
  const { fix, later, people } = rank(x.answers);
  const total = fix.reduce((n, a) => n + hours(a), 0);
  return (
    <>
      <p className="text-mute">Business audit, {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
      <h2 className="mt-1 text-3xl font-bold leading-tight [overflow-wrap:anywhere]">{x.business || "Where the week goes"}</h2>
      {fix.length > 0 && (
        <p className="mt-3 text-lg">
          {fix.length === 1 ? "This is" : `These ${fix.length === 2 ? "two" : "three"} add up to`} about <b>{sayHours(total)} of work a week</b>
          {x.rate > 0 && <>, or <b>${yearly(total, x.rate).toLocaleString("en-US")} a year</b> in time at ${x.rate} an hour</>}. That&apos;s the size of the work, done or not. It isn&apos;t what you&apos;d save.
        </p>
      )}
      <ol className="mt-5">
        {fix.map((a, i) => (
          <li key={a.id} className="border-t-2 border-ink py-4">
            <h3 className="text-xl font-bold [overflow-wrap:anywhere]">
              {i + 1}. {labelOf(a)}
              {i === 0 && <span className="ml-2 inline-block whitespace-nowrap rounded-full bg-aqua px-2.5 py-0.5 align-middle text-xs font-bold text-[#04121B]">Start here</span>}
            </h3>
            <p className="mt-1">{proof(a)} <b className="whitespace-nowrap font-semibold text-accent">{SOURCES[a.source]}.</b></p>
            <p className="mt-1.5"><b className="font-semibold">What could help:</b> {fixFor(a)}</p>
            <p className="mt-1.5 text-mute"><b className="font-semibold text-ink">{a.source === "counted" ? "Measure it again after:" : "Check before you spend money:"}</b> {checkFor(a)}</p>
          </li>
        ))}
      </ol>
      {later.length > 0 && <p className="border-t-2 border-ink py-4 [overflow-wrap:anywhere]"><b>Later:</b> {later.map(labelOf).join("; ")}.</p>}
      {people.length > 0 && <p className="border-t-2 border-ink py-4 [overflow-wrap:anywhere]"><b>Leave with a person:</b> {people.map(labelOf).join("; ")}. This takes judgment, so AI can help prepare it but shouldn&apos;t decide it.</p>}
    </>
  );
}

export default function BizAudit() {
  const [x, setX] = useState<Audit>(EMPTY);
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);
  const [wrong, setWrong] = useState("");
  const [copied, setCopied] = useState(false);
  const result = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const old = JSON.parse(sessionStorage.getItem(KEEP) ?? "null");
      if (Array.isArray(old?.answers)) setX(old);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { sessionStorage.setItem(KEEP, JSON.stringify(x)); } catch {}
  }, [x, ready]);

  const has = (id: string) => x.answers.some((a) => a.id === id);
  const toggle = (id: string) =>
    setX((p) => ({ ...p, answers: p.answers.some((a) => a.id === id) ? p.answers.filter((a) => a.id !== id) : [...p.answers, { id, count: 0, minutes: 0, source: "guess", rules: "mostly", hurt: 2 }] }));
  const edit = (id: string, change: Partial<Answer>) => setX((p) => ({ ...p, answers: p.answers.map((a) => (a.id === id ? { ...a, ...change } : a)) }));
  const reveal = () => setTimeout(() => { result.current?.focus({ preventScroll: true }); result.current?.scrollIntoView({ block: "start" }); }, 0);

  const make = (e: React.FormEvent) => {
    e.preventDefault();
    if (!x.answers.length) return setWrong("Pick at least one thing that eats up the week.");
    if (rank(x.answers).unfinished) return setWrong("Add how many and how long for each one. A rough number is fine.");
    setWrong("");
    setDone(true);
    track("business_audit", { picked: x.answers.length }); // how many, never what was typed
    reveal();
  };
  const sample = () => { setX(SAMPLE); setWrong(""); setDone(true); reveal(); };
  const clear = () => { setX(EMPTY); setDone(false); setWrong(""); };
  const copy = () => navigator.clipboard?.writeText(asText(x)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }, () => {});
  const shown = done && x.answers.length > 0;

  return (
    <div className="grid gap-8">
      <form onSubmit={make} noValidate className="ph-no-capture grid gap-8 rounded-3xl border border-line bg-card p-6 md:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="font-semibold">Business name <span className="font-normal text-mute">(optional)</span>
            <input value={x.business} onChange={(e) => setX({ ...x, business: e.target.value })} maxLength={80} autoComplete="off" className={field} />
          </label>
          <label className="font-semibold">What an hour of staff time costs <span className="font-normal text-mute">(optional)</span>
            <input value={x.rate || ""} onChange={(e) => setX({ ...x, rate: num(e.target.value, 1000) })} inputMode="numeric" placeholder="$ an hour" autoComplete="off" className={field} />
          </label>
        </div>

        <fieldset>
          <legend className="text-xl font-bold">What eats up the week, or slips through the cracks?</legend>
          <p className="mt-1 text-mute">Pick three to five.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[...TASKS, { id: "own", label: "Something else" }].map((t) => (
              <button key={t.id} type="button" aria-pressed={has(t.id)} onClick={() => toggle(t.id)} className={`min-h-[44px] rounded-full border px-4 font-medium ${has(t.id) ? "border-iris bg-iris text-white" : "border-line bg-paper hover:border-ink"}`}>{t.label}</button>
            ))}
          </div>
        </fieldset>

        {x.answers.map((a) => {
          const t = TASKS.find((y) => y.id === a.id);
          return (
            <fieldset key={a.id} className="border-t-2 border-ink pt-5">
              <legend className="float-left w-full text-xl font-bold">{t?.label ?? "Something else"}</legend>
              <div className="clear-both grid gap-5 pt-3 sm:grid-cols-2">
                {!t && <label className="font-semibold sm:col-span-2">What is it?<input value={a.label ?? ""} onChange={(e) => edit(a.id, { label: e.target.value })} maxLength={80} autoComplete="off" className={field} /></label>}
                <label className="font-semibold">How many {t?.unit ?? "times"} a week?<input value={a.count || ""} onChange={(e) => edit(a.id, { count: num(e.target.value, 100000) })} inputMode="numeric" autoComplete="off" className={field} /></label>
                <label className="font-semibold">Minutes to handle each one properly<input value={a.minutes || ""} onChange={(e) => edit(a.id, { minutes: num(e.target.value, 2400) })} inputMode="numeric" autoComplete="off" className={field} /></label>
                <label className="font-semibold">Where do those numbers come from?
                  <select value={a.source} onChange={(e) => edit(a.id, { source: e.target.value as Answer["source"] })} className={field}>{Object.entries(SOURCES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                </label>
                <label className="font-semibold">Could you write down the steps?
                  <select value={a.rules} onChange={(e) => edit(a.id, { rules: e.target.value as Answer["rules"] })} className={field}>{Object.entries(RULES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                </label>
                <label className="font-semibold sm:col-span-2">How much does it hurt?
                  <select value={a.hurt} onChange={(e) => edit(a.id, { hurt: Number(e.target.value) as Hurt })} className={field}>{Object.entries(HURT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                </label>
              </div>
            </fieldset>
          );
        })}

        <div>
          {wrong && <p role="alert" className="mb-4 rounded-xl border border-line bg-paper p-4 font-semibold">{wrong}</p>}
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-iris">Make my one-page audit</button>
            {x.answers.length ? <button type="button" onClick={clear} className="btn-line">Start over</button> : <button type="button" onClick={sample} className="btn-line">Show me an example</button>}
          </div>
          <p className="mt-4 text-mute">Free, no sign-up. What you type stays in your browser and is gone when you close the tab.</p>
        </div>
      </form>

      {shown && (
        <section aria-label="Your audit" className="ph-no-capture">
          <div ref={result} tabIndex={-1} className="scroll-mt-24 rounded-3xl border border-line bg-card p-6 outline-none md:p-8"><Page x={x} /></div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => { track("business_audit_print"); window.print(); }} className="btn-iris">Print or save as PDF</button>
            <button type="button" onClick={copy} className="btn-line">{copied ? "Copied" : "Copy as text"}</button>
          </div>
          {createPortal(
            <>
              <style>{`#audit-print{display:none}@media print{body>*:not(#audit-print){display:none!important}#audit-print{display:block!important;font-size:14px}#audit-print *{color:#000!important}html,body{background:#fff!important}@page{margin:16mm}}`}</style>
              <div id="audit-print" className="ph-no-capture"><Page x={x} /><p className="mt-4 border-t border-line pt-3">Made with the free audit tool at drlee.ai/tools/business-audit</p></div>
            </>,
            document.body,
          )}
        </section>
      )}
    </div>
  );
}
