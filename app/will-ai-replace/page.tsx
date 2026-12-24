import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import { jobAnswers } from "@/lib/jobAnswers";
import { exposure, showScore, jobBySlug, jobs, tier } from "@/lib/jobScore";

const title = "Will AI replace my job? 15 jobs, scored | DrLee.ai";
const description = "Straight answers for 15 jobs, from surgeon to software engineer: what AI can already do, what still needs a person, and what to do next. Based on Dr. Ernesto Lee's paper.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/will-ai-replace" },
  openGraph: { title, description, url: "/will-ai-replace", images: [{ url: "/share/job-score.png", width: 1200, height: 630 }] },
};

const GROUPS: [string, string, string[]][] = [
  ["Medicine", "The thinking is exposed. The exam, the hands and the license hold it back.", ["nurse-practitioner", "family-doctor", "surgeon"]],
  ["Software", "The first rungs of the ladder score highest. The top scores lowest.", ["junior-software-engineer", "mid-level-software-engineer", "software-developer", "senior-software-engineer", "principal-engineer"]],
  ["Building", "Nobody is pouring concrete with a chatbot, but estimating and reporting are another matter.", ["general-contractor", "owners-representative", "architect"]],
  ["College", "Prestige isn't protection. The professor scores far above the community college instructor.", ["research-professor", "academic-advisor", "community-college-instructor", "college-dean"]],
];

export default function WillAiReplaceIndex() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[820px] px-5">
            <h1 className="display text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)]">Will AI replace my job?</h1>
            <p className="mt-5 text-xl text-white/85">For most jobs, AI takes over some of the work and leaves the rest. Which part is yours? I scored {jobAnswers.length} jobs in my research, from 0 to 1. A higher number means more of what the job is paid extra for is work AI could do. It&apos;s a ceiling, not a forecast.</p>
          </div>
        </section>
        <div className="mx-auto max-w-[820px] px-5 py-12">
          {GROUPS.map(([name, line, slugs]) => (
            <section key={name} className="mb-12">
              <h2 className="display text-3xl">{name}</h2>
              <p className="mt-3 text-lg">{line}</p>
              <ul className="mt-5 grid gap-3">
                {slugs.map((slug) => { const s = exposure(jobBySlug(slug)!.w); return (
                  <li key={slug}><Link href={`/will-ai-replace/${slug}`} className="block rounded-2xl border border-line bg-card p-5 hover:border-ink">
                    <span className="flex items-baseline justify-between gap-4 text-lg"><b>Will AI replace {jobAnswers.find((a) => a.job === slug)!.people}?</b><span className="shrink-0"><span className="hidden text-mute sm:inline">{tier(s)}</span> <b className="ml-2 tabular-nums">{showScore(s)}</b></span></span>
                    <span aria-hidden className="mt-3 block h-2 overflow-hidden rounded-full bg-line"><span className="block h-2 rounded-full bg-iris" style={{ width: `${s * 100}%` }} /></span>
                  </Link></li>
                ); })}
              </ul>
            </section>
          ))}
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="display text-2xl">Don&apos;t see yours?</h2>
            <p className="mt-3 text-lg">The free tool has a starting point for {jobs.length} jobs, and you can change every number to match what you do.</p>
            <Link href="/tools/job-score" data-track="job_answers_to_tool" className="btn-iris mt-5">Score my job</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
