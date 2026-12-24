import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import JobScorer from "@/components/tools/JobScorer";
import { PIECES, exposure, showScore, jobBySlug, jobs, tier } from "@/lib/jobScore";

// A free tool built on Dr. Lee's paper, "Itemizing the Knowledge Tax": type a job, see its AI exposure score.
const title = "How much of your job can AI do? Free AI exposure score | DrLee.ai";
const description = `Type a job and see how much of what it's paid extra for AI could do, which parts still need a person, and why. ${jobs.length} jobs, based on Dr. Ernesto Lee's paper. Free, no sign-up.`;
const PAPER = "/papers/itemizing-the-knowledge-tax.pdf";
const DATA = "https://github.com/fenago/rent-composition-framework";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/job-score" },
  openGraph: { title, description, url: "/tools/job-score", images: [{ url: "/share/job-score.png", width: 1200, height: 630 }] },
};

const FAQ: [string, string][] = [
  ["Does a high score mean I'll lose my job?",
    "No. The score is a ceiling. It says how much of a job's extra pay comes from the kind of work AI can do, not what will happen. That depends on the law, on your customers, on how fast people adopt AI, and on what you do next."],
  ["What is the knowledge tax?",
    "It's the extra you pay an expert because they know something you don't. The author KP Reddy gave it that name. Dr. Lee's paper splits it into seven pieces and puts a number on how much of each one AI can do."],
  ["Where do the numbers come from?",
    "How much AI can do of each piece comes from the paper, which ties each number to published tests or its own reading of the evidence. The starting split for 15 jobs comes from the paper too. The other jobs start from an estimate made with AI using the paper's definitions, which is why you can change every one."],
  ["How sure is this?",
    "It's a working paper, and it says plainly what isn't settled. When it was checked against federal job data, the overall score for software work matched: 0.61 against an estimate of 0.62. The order of junior and senior engineers came out the other way round. The method also fits professional jobs best, and hourly service work, creative work and running a business less well."],
  ["What can I do about a high score?",
    "Look at which pieces it comes from. If most of your points are knowledge and interpretation, hand the first drafts to AI and take on more of the work where you make the call, deal with people and answer for the result."],
];

const COMPARE = ["junior-software-engineer", "research-professor", "nurse-practitioner", "family-doctor", "surgeon", "community-college-instructor", "principal-engineer"].map((s) => jobBySlug(s)!);

export default function JobScorePage() {
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", name: "How much of your job can AI do?", url: "https://drlee.ai/tools/job-score", applicationCategory: "BusinessApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description },
      { "@type": "ScholarlyArticle", headline: "Itemizing the Knowledge Tax: A Rent Composition Framework for Predicting AI Exposure Across Professional Services", author: { "@type": "Person", name: "Dr. Ernesto Lee" }, url: `https://drlee.ai${PAPER}`, datePublished: "2026-04" },
      { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[900px] px-5">
            <p className="font-semibold uppercase tracking-wide text-[#f28c28]">Free tool</p>
            <h1 className="display mt-3 text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)]">How much of your job can AI do?</h1>
            <p className="mt-5 max-w-[54ch] text-xl text-white/85">Type a job. You&apos;ll get one number for how much of its extra pay comes from work AI can do, and see which parts still need a person. It&apos;s based on my own research, and <a href={PAPER} data-track="job_score_to_paper" className="underline underline-offset-4">you can read the paper</a>.</p>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 py-12"><JobScorer /></section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <h2 className="display text-3xl">How it works</h2>
          <p className="mt-4 max-w-[62ch] text-lg">You never pay an expert for just one thing. A family doctor&apos;s pay covers what she knows, what she makes of your symptoms, the tests she can order, her license, her hands and your trust in her. AI is good at some of those and poor at others.</p>
          <ol className="mt-5 grid list-decimal gap-2 pl-6 text-lg">
            <li>Split the extra pay into seven pieces that add up to 100.</li>
            <li>Multiply each piece by how much of it AI can do.</li>
            <li>Add it up. The family doctor comes to {showScore(exposure(jobBySlug("family-doctor")!.w))}.</li>
          </ol>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-card">
            <table className="w-full text-left text-lg">
              <thead><tr className="border-b border-line"><th scope="col" className="p-4">Piece</th><th scope="col" className="p-4 text-right">AI can do up to</th></tr></thead>
              <tbody>{[...PIECES].sort((a, b) => b.ai - a.ai).map((p) => <tr key={p.id} className="border-b border-line last:border-0"><th scope="row" className="p-4 font-normal"><b>{p.name}</b><span className="block text-base text-mute">{p.ask}</span></th><td className="p-4 text-right font-semibold tabular-nums">{Math.round(p.ai * 100)}%</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <h2 className="display text-3xl">Seven jobs from the paper</h2>
          <p className="mt-4 max-w-[62ch] text-lg">Prestige isn&apos;t protection. The research professor scores higher than the community college instructor, whose pay rests on hands-on teaching and answering for how students do.</p>
          <ul className="mt-6 grid gap-3">
            {COMPARE.map((j) => { const s = exposure(j.w); return (
              <li key={j.slug}><a href={`/tools/job-score?job=${j.slug}`} className="block rounded-2xl border border-line bg-card p-4 hover:border-ink">
                <span className="flex items-baseline justify-between gap-4 text-lg"><b>{j.title}</b><span className="shrink-0"><span className="text-mute">{tier(s)}</span> <b className="ml-2 tabular-nums">{showScore(s)}</b></span></span>
                <span aria-hidden className="mt-3 block h-2 overflow-hidden rounded-full bg-line"><span className="block h-2 rounded-full bg-iris" style={{ width: `${s * 100}%` }} /></span>
              </a></li>
            ); })}
          </ul>
          <p className="mt-5 text-lg"><Link href="/will-ai-replace" data-track="job_score_to_answers" className="font-semibold text-accent underline underline-offset-4">Will AI replace my job? Read the answer for all 15 jobs in the paper</Link></p>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="display text-2xl">Read the paper</h2>
            <p className="mt-3 text-lg"><i>Itemizing the Knowledge Tax: A Rent Composition Framework for Predicting AI Exposure Across Professional Services</i>, by Dr. Ernesto Lee. Working draft, April 2026.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={PAPER} data-track="job_score_to_paper" className="btn-iris">Read it (PDF)</a>
              <a href={DATA} data-track="job_score_to_data" className="btn-line">See the data and code</a>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="display text-2xl">Be the one who puts AI to work</h2>
            <p className="mt-3 text-lg">The people who know a job best are in a good place to decide what AI should do in it. My masterclasses show you how, by building real things. If you can describe what you want, you&apos;re ready.</p>
            <Link href="/catalog" data-track="job_score_to_catalog" className="btn-ink mt-5">See the masterclasses</Link>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-16">
          <h2 className="display text-3xl">Questions people ask</h2>
          <div className="mt-6 grid gap-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="rounded-2xl border border-line bg-card p-5">
                <summary className="cursor-pointer text-lg font-semibold">{q}</summary>
                <p className="mt-3 text-lg">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
