"use client";

// Type a job, see in plain words what AI could take on and what still needs a person, then adjust it until it's your own job.
// Everything runs in the browser. What people type is never sent anywhere: ph-no-capture keeps it out of PostHog's recordings and click tracking.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ReachBar from "@/components/tools/ReachBar";
import { PIECES, amount, exposure, findJobs, jobBySlug, outOf100, reachWord, setPiece, whole, type Job } from "@/lib/jobScore";
import { track } from "@/lib/track";

const PATH = "/tools/job-score";
const EXAMPLES = ["family-doctor", "accountant", "junior-software-engineer", "electrician", "elementary-school-teacher"];
const EVEN = [16, 14, 14, 14, 14, 14, 14];

type Pick = { job: Job | null; name: string };

/** `answers` are the jobs that have their own /will-ai-replace page. */
export default function JobScorer({ answers }: { answers: string[] }) {
  const [typed, setTyped] = useState("");
  const [pick, setPick] = useState<Pick | null>(null);
  const [w, setW] = useState<number[]>(EVEN);
  const [moved, setMoved] = useState(false);
  const [none, setNone] = useState("");
  const [copied, setCopied] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);
  const found = useMemo(() => findJobs(typed), [typed]);

  const show = (job: Job | null, name: string, split?: number[]) => {
    setPick({ job, name });
    setW(split ?? job?.w ?? EVEN);
    setMoved(!!split);
    setNone("");
    setTyped(name);
    track("job_score", { job: job?.slug ?? "own" }); // which listed job, never what was typed
    const q = new URLSearchParams();
    if (job) q.set("job", job.slug);
    history.replaceState(null, "", job ? `${PATH}?${q}` : PATH);
    setTimeout(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView(); }, 0);
  };

  // A shared link opens straight on its result: ?job=family-doctor, plus &w=25-30-... if the sliders were moved.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const job = jobBySlug(q.get("job") ?? "");
    const split = (q.get("w") ?? "").split("-").map(Number);
    const good = split.length === 7 && split.every((x) => Number.isInteger(x) && x >= 0) && split.reduce((a, b) => a + b, 0) === 100;
    if (!job && !good) return;
    setPick({ job: job ?? null, name: job?.title ?? "A shared job" });
    setTyped(job?.title ?? "");
    setW(good ? split : job!.w);
    setMoved(good);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (found[0]) show(found[0], found[0].title);
    else { setPick(null); setNone(typed.trim()); }
  };

  const points = whole(w);
  const score = exposure(points);
  const ready = !!pick && (!!pick.job || moved);
  const reach = PIECES.map((p, i) => ({ ...p, points: points[i], does: (points[i] * p.ai) }));
  const most = [...reach].sort((a, b) => b.does - a.does).filter((p) => p.ai >= 0.4 && p.id !== "C" && p.points > 0).slice(0, 2);
  const safe = [...reach].sort((a, b) => b.points - b.does - (a.points - a.does)).filter((p) => p.ai <= 0.25 && p.points > 0);
  const left = 100 - outOf100(score);

  const share = () => {
    const q = new URLSearchParams();
    if (pick?.job) q.set("job", pick.job.slug);
    if (moved) q.set("w", points.join("-"));
    const url = `https://drlee.ai${PATH}?${q}`;
    const text = `${pick?.job?.title ?? "My job"}: AI could do up to ${outOf100(score)}% of the skilled work, and ${left}% still needs a person. What about yours?`;
    track("job_score_shared", {});
    if (navigator.share && matchMedia("(pointer: coarse)").matches) navigator.share({ text, url }).catch(() => {});
    else navigator.clipboard?.writeText(`${text} ${url}`).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); });
  };

  return (
    <div className="grid gap-8">
      <form onSubmit={submit} className="rounded-3xl border border-line bg-card p-6">
        <label htmlFor="job" className="text-xl font-semibold">What&apos;s the job?</label>
        <div className="mt-3 flex flex-wrap gap-3">
          <input id="job" value={typed} onChange={(e) => { setTyped(e.target.value); setNone(""); }} required maxLength={80} autoComplete="off" placeholder="nurse, accountant, plumber…" className="min-h-[52px] min-w-[200px] flex-1 rounded-xl border border-line bg-paper px-4 text-lg" />
          <button type="submit" className="btn-iris min-h-[52px] w-full sm:w-auto">Show me</button>
        </div>
        {typed && typed !== pick?.name && found.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Matching jobs">
            {found.map((j) => <button key={j.slug} type="button" onClick={() => show(j, j.title)} className="min-h-[44px] rounded-full border border-line bg-paper px-4 font-medium hover:border-ink">{j.title}</button>)}
          </div>
        ) : !typed && (
          <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Examples">
            <span className="text-mute">Or try</span>
            {EXAMPLES.map((s) => jobBySlug(s)!).map((j) => <button key={j.slug} type="button" onClick={() => show(j, j.title)} className="min-h-[44px] rounded-full border border-line bg-paper px-4 font-medium hover:border-ink">{j.title}</button>)}
          </div>
        )}
        <div role="status">
          {none && (
            <div className="mt-4">
              <p className="text-lg">We don&apos;t have an answer for &ldquo;<span className="ph-no-capture [overflow-wrap:anywhere]">{none}</span>&rdquo; yet. Try a simpler name, or tell us what the job is made of. It takes about a minute.</p>
              <button type="button" onClick={() => show(null, none)} className="btn-line mt-4">Describe my job</button>
            </div>
          )}
        </div>
        <p className="mt-4 text-mute">Free, no sign-up. What you type stays in your browser.</p>
      </form>

      {pick && (
        <section aria-label="Result" className="grid gap-8">
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 ref={top} tabIndex={-1} className={`display scroll-mt-[100px] text-3xl outline-none [overflow-wrap:anywhere] ${pick.job ? "" : "ph-no-capture"}`}>{pick.job?.title ?? pick.name}</h2>
            {ready ? (
              <>
                <p className="mt-3 text-xl">AI could do <b>{amount(score)}</b> of what this job is paid extra for. The rest still needs a person.</p>
                <p className="mb-5 mt-5 text-lg">Picture $100 of what the job pays on top of a basic wage. Here&apos;s who could do the work behind it:</p>
                <ReachBar score={score} />
                <p className="mt-5 text-lg"><b>This doesn&apos;t mean you&apos;ll lose ${outOf100(score)}.</b> It&apos;s the most AI could do, not a prediction.</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-paper p-5"><h3 className="text-lg font-semibold">Where AI can help most</h3><ul className="mt-3 grid gap-3">{most.map((p) => <li key={p.id} className="text-lg"><b>{p.plain}.</b> {p.ask}.</li>)}</ul></div>
                  <div className="rounded-2xl border border-line bg-paper p-5"><h3 className="text-lg font-semibold">Where people still win</h3>{safe.length ? <ul className="mt-3 grid gap-3">{safe.map((p) => <li key={p.id} className="text-lg"><b>{p.plain}.</b> {p.ask}.</li>)}</ul> : <p className="mt-3 text-lg">Not much here yet. Hands-on work and being trusted by people are what AI reaches least.</p>}</div>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  {pick.job && answers.includes(pick.job.slug) && <Link href={`/will-ai-replace/${pick.job.slug}`} data-track="job_score_to_answer" className="btn-iris w-full sm:w-auto">What should I do about it?</Link>}
                  <button type="button" onClick={share} className="btn-line w-full sm:w-auto">{copied ? "Copied, with a link" : "Share this"}</button>
                </div>
              </>
            ) : <p className="mt-3 text-lg">Move the sliders below until they look like this job. The answer appears as soon as you start.</p>}
          </div>

          <details key={pick.job?.slug ?? "own"} open={!pick.job || moved || undefined} className="rounded-3xl border border-line bg-card p-6">
            <summary className="display cursor-pointer text-2xl">{pick.job ? "My job is different. Let me adjust it" : "What is this job made of?"}</summary>
            <p className="mt-4 max-w-[62ch] text-lg">What do you really get paid for? Slide up the things your job needs most. The others move down by themselves, so it always adds up to $100.</p>
            {pick.job && <p className="mt-2 max-w-[62ch] text-mute">{pick.job.paper ? "We started you with the split from Dr. Lee's paper." : "We started you with an estimate made with AI. This job isn't in Dr. Lee's paper."}</p>}
            {ready && <p aria-live="polite" className="sticky top-[72px] z-10 -mx-6 mt-4 border-y border-line bg-card px-6 py-3 text-lg">AI could do <b className="tabular-nums">${outOf100(score)}</b> of every $100</p>}
            <div className="mt-6 grid gap-7">
              {reach.map((p, i) => (
                <div key={p.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <label htmlFor={`p-${p.id}`} className="text-lg"><b>{p.plain}</b><span className="block text-mute">{p.ask}</span></label>
                    <span className="shrink-0 text-xl font-semibold tabular-nums">{ready ? `$${p.points}` : "–"}</span>
                  </div>
                  <input id={`p-${p.id}`} type="range" min={0} max={90} value={Math.min(90, p.points)} aria-valuetext={`$${p.points} of every $100`} onChange={(e) => { setW(setPiece(w, i, Number(e.target.value))); setMoved(true); }} className="mt-2 h-11 w-full cursor-pointer" style={{ accentColor: "#7C74F5" }} />
                  <p className="text-mute">AI could do {reachWord(p.ai)} of this.</p>
                </div>
              ))}
            </div>
            {pick.job && moved && <button type="button" onClick={() => { setW(pick.job!.w); setMoved(false); }} className="btn-line mt-6">Put it back</button>}
          </details>
        </section>
      )}
    </div>
  );
}
