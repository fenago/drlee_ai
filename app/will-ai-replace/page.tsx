import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import { answerFor } from "@/lib/jobAnswers";
import { jobs } from "@/lib/jobScore";

const title = "Will AI replace my job? Answers for 15 jobs | DrLee.ai";
const description = "Straight answers for 15 jobs, from surgeon to software engineer: what AI can already do, what still needs a person, and what to do next. Based on Dr. Ernesto Lee's paper.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/will-ai-replace" },
  openGraph: { title, description, url: "/will-ai-replace", images: [{ url: "/share/job-score.png", width: 1200, height: 630 }] },
};

const GROUPS: [string, string[]][] = [
  ["Medicine", ["nurse-practitioner", "family-doctor", "surgeon"]],
  ["Software", ["software-developer", "junior-software-engineer", "mid-level-software-engineer", "senior-software-engineer", "principal-engineer"]],
  ["Building", ["general-contractor", "architect", "owners-representative"]],
  ["College", ["research-professor", "community-college-instructor", "academic-advisor", "college-dean"]],
];

export default function WillAiReplaceIndex() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="on-dark bg-[#0B0E17] pb-10 pt-[96px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[720px] px-5">
            <h1 className="display text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)]">Will AI replace my job?</h1>
            <p className="mt-5 text-xl text-white/90">Probably not all of it. Pick your job to see what AI can already do, what still needs you, and what to do next.</p>
          </div>
        </section>
        <div className="mx-auto max-w-[720px] px-5 py-10">
          {GROUPS.map(([name, slugs]) => (
            <section key={name} className="mb-10">
              <h2 className="display text-2xl">{name}</h2>
              <ul className="mt-4 grid gap-3">
                {slugs.map((slug) => { const people = answerFor(slug)!.people; return (
                  <li key={slug}><Link href={`/will-ai-replace/${slug}`} className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-card p-5 hover:border-ink">
                    <span><b className="block text-lg">{people.charAt(0).toUpperCase() + people.slice(1)}</b><span className="mt-1 block text-mute">{answerFor(slug)!.hook}</span></span><span aria-hidden className="text-xl">&rarr;</span>
                  </Link></li>
                ); })}
              </ul>
            </section>
          ))}
          <div className="on-dark rounded-3xl bg-[#1B1650] p-6 text-white">
            <h2 className="display text-2xl">Don&apos;t see your job?</h2>
            <p className="mt-3 text-lg text-white/90">The free tool covers {jobs.length} jobs. Type yours and get an answer in a few seconds.</p>
            <Link href="/tools/job-score" data-track="job_answers_to_tool" className="btn-iris mt-5 w-full sm:w-auto">Look up my job</Link>
          </div>
          <p className="mt-8 text-mute">These answers draw on Dr. Ernesto Lee&apos;s working paper, <a className="underline underline-offset-4" href="/papers/itemizing-the-knowledge-tax.pdf"><i>Itemizing the Knowledge Tax</i></a>.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
