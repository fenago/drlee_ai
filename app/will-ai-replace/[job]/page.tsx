import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import { answerFor, jobAnswers } from "@/lib/jobAnswers";
import ReachBar from "@/components/tools/ReachBar";
import { PIECES, amount, exposure, jobBySlug, outOf100, reachWord } from "@/lib/jobScore";
import { getClass } from "@/lib/catalog";

export const dynamicParams = false;
export const generateStaticParams = () => jobAnswers.map((a) => ({ job: a.job }));

const PAPER = "/papers/itemizing-the-knowledge-tax.pdf";
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export function generateMetadata({ params }: { params: { job: string } }): Metadata {
  const a = answerFor(params.job);
  if (!a) return {};
  const title = `Will AI replace ${a.people}?`;
  const url = `/will-ai-replace/${a.job}`;
  return {
    title: `${title} | DrLee.ai`,
    description: a.description,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description: a.description, url, images: [{ url: "/share/job-score.png", width: 1200, height: 630 }] },
  };
}

export default function WillAiReplacePage({ params }: { params: { job: string } }) {
  const a = answerFor(params.job);
  const job = jobBySlug(params.job);
  if (!a || !job) notFound();
  const question = `Will AI replace ${a.people}?`;
  const score = exposure(job.w);
  const tool = `/tools/job-score?job=${a.job}`;
  const course = getClass(a.course.slug);
  const rows = PIECES.map((p, i) => ({ ...p, points: job.w[i], why: a.pieces[p.id] })).filter((p) => p.points > 0).sort((x, y) => y.points - x.points);
  const url = `https://drlee.ai/will-ai-replace/${a.job}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", headline: question, description: a.description, url, mainEntityOfPage: url, image: "https://drlee.ai/share/job-score.png", datePublished: a.published, dateModified: a.checked, author: { "@type": "Organization", name: "DrLee.ai", url: "https://drlee.ai" }, publisher: { "@type": "Organization", name: "DrLee.ai", url: "https://drlee.ai" } },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Will AI replace my job?", item: "https://drlee.ai/will-ai-replace" }, { "@type": "ListItem", position: 2, name: question, item: url }] },
      { "@type": "FAQPage", mainEntity: [[question, a.answer], ...a.questions].map(([q, text]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text } })) },
    ],
  };
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <section className="on-dark bg-[#0B0E17] pb-10 pt-[96px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[720px] px-5">
            <h1 className="display text-[clamp(2.1rem,1.4rem+2.6vw,3.4rem)]">{question}</h1>
            <p className="mt-5 text-xl text-white/90">{a.answer}</p>
          </div>
        </section>

        <article className="mx-auto max-w-[720px] px-5 py-10">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-line bg-card p-6">
              <h2 className="display text-2xl">What AI can do</h2>
              <ul className="mt-4 grid list-disc gap-3 pl-5 text-lg marker:text-[#7C74F5]">{a.reach.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div className="rounded-3xl border border-line bg-card p-6">
              <h2 className="display text-2xl">What still needs you</h2>
              <ul className="mt-4 grid list-disc gap-3 pl-5 text-lg marker:text-[#2FA85B]">{a.person.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </div>

          <h2 className="display mt-12 text-3xl">What to do next</h2>
          <ol className="mt-5 grid gap-6">
            {a.moves.map(([title, text], i) => (
              <li key={title}><h3 className="text-xl font-semibold"><span className="text-accent">{i + 1}.</span> {title}</h3><p className="mt-2 text-lg">{text}</p></li>
            ))}
          </ol>

          <h2 className="display mt-12 text-3xl">How much of the job could AI do?</h2>
          <p className="mt-4 text-lg">AI could do <b>{amount(score)}</b> of what {a.people} are paid extra for. Picture $100 of what the job pays on top of a basic wage. Here&apos;s who could do the work behind it:</p>
          <div className="mt-6 rounded-3xl border border-line bg-card p-6">
            <ReachBar score={score} />
            <p className="mt-5 text-lg"><b>This doesn&apos;t mean you&apos;ll lose ${outOf100(score)}.</b> It&apos;s the most AI could do, not a prediction. Employers, customers, the law and you decide the rest.</p>
          </div>
          <details className="mt-4 rounded-2xl border border-line bg-card p-5">
            <summary className="cursor-pointer text-lg font-semibold">Where does the ${outOf100(score)} come from?</summary>
            <p className="mt-3 text-lg">My research splits that $100 into the things {a.people} get paid for, then looks at how much of each one AI could do.</p>
            <ul className="mt-4 grid gap-5">
              {rows.map((p) => (
                <li key={p.id} className="border-t border-line pt-4">
                  <h3 className="flex items-baseline justify-between gap-4 text-lg font-semibold"><span>{p.plain}</span><span>${p.points}</span></h3>
                  <p className="mt-1 text-lg">{p.why}</p>
                  <p className="mt-1 text-mute">AI could do {reachWord(p.ai)} of this.</p>
                </li>
              ))}
            </ul>
          </details>

          <div className="on-dark mt-6 rounded-3xl bg-[#1B1650] p-6 text-white">
            <h2 className="display text-2xl">Is your job a bit different?</h2>
            <p className="mt-3 text-lg text-white/90">Tell the free tool what your week is really like and get your own answer. No sign-up.</p>
            <Link href={tool} data-track="job_answer_to_tool" className="btn-iris mt-5 w-full sm:w-auto">Check my own job</Link>
          </div>

          <h2 className="display mt-12 text-3xl">{a.evidence.title}</h2>
          <div className="mt-4 grid gap-4 text-lg">{a.evidence.text.map((t) => <p key={t}>{t}</p>)}</div>

          <h2 className="display mt-12 text-3xl">Questions people ask</h2>
          <div className="mt-5 grid gap-3">
            {a.questions.map(([q, text]) => (
              <details key={q} className="rounded-2xl border border-line bg-card p-5"><summary className="cursor-pointer text-lg font-semibold">{q}</summary><p className="mt-3 text-lg">{text}</p></details>
            ))}
          </div>

          {course && (
            <div className="mt-12 rounded-3xl border border-line bg-card p-6">
              <p className="font-semibold text-accent">{course.status === "open" ? "A masterclass that fits" : "A masterclass that fits, coming soon"}</p>
              <h2 className="display mt-2 text-2xl">{course.name}</h2>
              <p className="mt-3 text-lg">{a.course.why}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/courses/${course.slug}`} data-track="job_answer_to_class" className="btn-ink">See this masterclass</Link>
                <Link href="/catalog" data-track="job_answer_to_catalog" className="btn-line">See all masterclasses</Link>
              </div>
            </div>
          )}

          <h2 className="display mt-12 text-3xl">Look up another job</h2>
          <ul className="mt-5 grid gap-3">
            {a.near.map((slug) => <li key={slug}><Link href={`/will-ai-replace/${slug}`} className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-card p-5 text-lg font-semibold hover:border-ink"><span>Will AI replace {answerFor(slug)!.people}?</span><span aria-hidden>&rarr;</span></Link></li>)}
            <li><Link href="/will-ai-replace" className="flex items-center justify-between gap-4 rounded-2xl border border-line p-5 text-lg font-semibold hover:border-ink"><span>See all {jobAnswers.length} jobs</span><span aria-hidden>&rarr;</span></Link></li>
          </ul>

          <p className="mt-10 text-mute">Based on Dr. Ernesto Lee&apos;s research. The dollar split and the simulations come from the working paper, <a className="underline underline-offset-4" href={PAPER} data-track="job_answer_to_paper"><i>Itemizing the Knowledge Tax</i></a>, which hasn&apos;t been through peer review. Other facts checked {day(a.checked)}. Sources: {a.sources.map(([n, u], i) => <span key={u}>{i > 0 && " · "}<a className="underline underline-offset-4" href={u}>{n}</a></span>)}</p>
        </article>
      </main>
      <Footer />
    </>
  );
}
