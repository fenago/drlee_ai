"use client";

// Type a job, see how much of what it's paid extra for AI could do, then move the sliders until it's your own job.
// Everything runs in the browser. What people type is never sent anywhere: ph-no-capture keeps it out of PostHog's recordings and click tracking.
import { useEffect, useMemo, useRef, useState } from "react";
import { PIECES, exposure, showScore, findJobs, jobBySlug, setPiece, tier, whole, type Job } from "@/lib/jobScore";
import { track } from "@/lib/track";

const PATH = "/tools/job-score";
const EXAMPLES = ["family-doctor", "accountant", "junior-software-engineer", "electrician", "elementary-school-teacher"];
const COLOR: Record<string, string> = { Head: "#544AE9", Gates: "#C2571A", Human: "#17803D" };
const GROUP: Record<string, string> = { Head: "What you know and what you make of it", Gates: "The steps, the way in and the license", Human: "Your hands and your name" };
const MEANS: Record<string, string> = {
  "High-Risk": "Most of what this job is paid extra for is the kind of work AI can do.",
  Exposed: "More than half of what this job is paid extra for is the kind of work AI can do.",
  Adapting: "Some of what this job is paid extra for is the kind of work AI can do. More than half still needs a person.",
  Resilient: "Little of what this job is paid extra for is the kind of work AI can do.",
};
const EVEN = [16, 14, 14, 14, 14, 14, 14];
const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0]);

type Pick = { job: Job | null; name: string };

export default function JobScorer() {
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
    setTimeout(() => top.current?.focus(), 0);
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
  const most = [...reach].sort((a, b) => b.does - a.does).filter((p) => p.does > 0).slice(0, 2);
  const safe = [...reach].sort((a, b) => b.points - b.does - (a.points - a.does)).filter((p) => p.points > 0).slice(0, 2);

  const share = () => {
    const q = new URLSearchParams();
    if (pick?.job) q.set("job", pick.job.slug);
    if (moved) q.set("w", points.join("-"));
    const url = `https://drlee.ai${PATH}?${q}`;
    const text = `${pick?.job?.title ?? "My job"}: ${showScore(score)} out of 1 on the knowledge tax score. That's the most of its extra pay that AI could do the work for. Try yours:`;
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
          <button type="submit" className="btn-iris min-h-[52px]">Score it</button>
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
              <p className="text-lg">We don&apos;t have a starting point for &ldquo;<span className="ph-no-capture [overflow-wrap:anywhere]">{none}</span>&rdquo; yet. Try a simpler name, or score it yourself. It takes about a minute.</p>
              <button type="button" onClick={() => show(null, none)} className="btn-line mt-4">Score it myself</button>
            </div>
          )}
        </div>
        <p className="mt-4 text-mute">Free, no sign-up. What you type stays in your browser.</p>
      </form>

      {pick && (
        <section aria-label="Result" className="grid gap-8">
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 ref={top} tabIndex={-1} className={`display text-3xl outline-none [overflow-wrap:anywhere] ${pick.job ? "" : "ph-no-capture"}`}>{pick.job?.title ?? pick.name}</h2>
            {ready ? (
              <>
                <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-2">
                  <p className="display text-[clamp(4.5rem,18vw,7rem)] tabular-nums text-accent">{showScore(score)}</p>
                  <p className="pb-2 text-lg"><span className="block text-mute">out of 1. The paper calls this tier</span><b className="text-2xl">{tier(score)}</b></p>
                </div>
                <p className="mt-4 max-w-[60ch] text-lg">{MEANS[tier(score)]} At most, that&apos;s about {Math.round(score * 100)} of every 100 points. <b>It&apos;s a ceiling, not a forecast</b>: it doesn&apos;t say you&apos;ll lose your job or that much pay.</p>
                <div className="mt-6 flex h-12 overflow-hidden rounded-xl" aria-hidden>
                  {Object.keys(COLOR).map((g) => {
                    const n = reach.filter((p) => p.group === g).reduce((a, p) => a + p.points, 0);
                    return n ? <div key={g} style={{ width: `${n}%`, background: COLOR[g] }} className="grid place-items-center overflow-hidden whitespace-nowrap font-semibold text-white">{n >= 8 ? n : ""}</div> : null;
                  })}
                </div>
                <ul className="mt-3 grid gap-1">
                  {Object.keys(COLOR).map((g) => <li key={g} className="flex items-baseline gap-2"><span aria-hidden className="h-3 w-3 shrink-0 rounded-sm" style={{ background: COLOR[g] }} /><span><b>{g}, {reach.filter((p) => p.group === g).reduce((a, p) => a + p.points, 0)}.</b> {GROUP[g]}.</span></li>)}
                </ul>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-paper p-5"><h3 className="text-lg font-semibold">Where AI reaches most</h3><p className="mt-2 text-lg">{list(most.map((p) => p.name))}. {most[0].ask}{most[1] ? `, and ${most[1].ask.charAt(0).toLowerCase()}${most[1].ask.slice(1)}` : ""}.</p></div>
                  <div className="rounded-2xl border border-line bg-paper p-5"><h3 className="text-lg font-semibold">What still needs a person</h3><p className="mt-2 text-lg">{list(safe.map((p) => p.name))}. {safe[0].ask}{safe[1] ? `, and ${safe[1].ask.charAt(0).toLowerCase()}${safe[1].ask.slice(1)}` : ""}.</p></div>
                </div>
                <button type="button" onClick={share} className="btn-iris mt-6">{copied ? "Copied, with a link" : "Share this score"}</button>
              </>
            ) : <p className="mt-3 text-lg">Move the sliders below until they look like this job. The score appears as soon as you start.</p>}
          </div>

          <div className="rounded-3xl border border-line bg-card p-6">
            <h3 className="display text-2xl">{pick.job ? "Now make it yours" : "Split the pay into seven pieces"}</h3>
            <p className="mt-3 max-w-[62ch] text-lg">Think of what this job pays above a basic wage as 100 points. Where do they come from? Move one slider and the others adjust, so it always adds up to 100.</p>
            {pick.job && <p className="mt-2 max-w-[62ch] text-mute">{pick.job.paper ? "This starting split comes from the paper." : "This starting split is an estimate made with AI, using the paper's definitions. It isn't in the paper."} Two people with the same title can have very different jobs, so change what doesn&apos;t fit.</p>}
            <div className="mt-6 grid gap-6">
              {reach.map((p, i) => (
                <div key={p.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <label htmlFor={`p-${p.id}`} className="text-lg"><b>{p.name}</b><span className="block text-mute">{p.ask}</span></label>
                    <span className="display shrink-0 text-2xl tabular-nums">{ready ? p.points : "–"}</span>
                  </div>
                  <input id={`p-${p.id}`} type="range" min={0} max={90} value={Math.min(90, p.points)} aria-valuetext={`${p.points} points`} onChange={(e) => { setW(setPiece(w, i, Number(e.target.value))); setMoved(true); }} className="mt-2 h-8 w-full cursor-pointer" style={{ accentColor: COLOR[p.group] }} />
                  <p className="text-sm text-mute">AI can do up to {Math.round(p.ai * 100)}% of this piece{ready ? `, so ${p.does.toFixed(1)} points` : ""}</p>
                </div>
              ))}
            </div>
            {pick.job && moved && <button type="button" onClick={() => { setW(pick.job!.w); setMoved(false); }} className="btn-line mt-6">Put it back</button>}
          </div>
        </section>
      )}
    </div>
  );
}
