import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import { answerFor, jobAnswers } from "@/lib/jobAnswers";
import { PIECES, exposure, showScore, jobBySlug, tier } from "@/lib/jobScore";
import { getClass } from "@/lib/catalog";

export const dynamicParams = false;
export const generateStaticParams = () => jobAnswers.map((a) => ({ job: a.job }));

const PAPER = "/papers/itemizing-the-knowledge-tax.pdf";
const COLOR = { Head: "#544AE9", Gates: "#C2571A", Human: "#17803D" };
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
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[820px] px-5">
            <Link href="/will-ai-replace" className="text-white/75 underline underline-offset-4">Will AI replace my job?</Link>
            <h1 className="display mt-4 text-[clamp(2.1rem,1.4rem+2.6vw,3.4rem)]">{question}</h1>
            <p className="mt-5 text-xl text-white/85">{a.answer}</p>
            <Link href={tool} data-track="job_answer_to_tool" className="btn-iris mt-7">Try it with your own week</Link>
          </div>
        </section>

        <article className="mx-auto max-w-[820px] px-5 py-12">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <p className="display text-6xl tabular-nums">{showScore(score)}</p>
            <p className="text-lg"><b>{tier(score)}</b>, on a scale from 0 to 1.<br />The most AI could reach, not a forecast.</p>
          </div>

          <h2 className="display mt-12 text-3xl">Where the {showScore(score)} comes from</h2>
          <p className="mt-4 text-lg">My paper splits what a job is paid extra for into seven pieces that add up to 100 points, then asks how much of each one AI can do. {rows.length < 7 && `This job has points in ${["", "one", "two", "three", "four", "five", "six"][rows.length]} of them.`}</p>
          <div aria-hidden className="mt-6 flex h-4 gap-0.5 overflow-hidden rounded-full">
            {rows.map((p) => <span key={p.id} style={{ width: `${p.points}%`, background: COLOR[p.group] }} />)}
          </div>
          <ul className="mt-5 grid gap-3">
            {rows.map((p) => (
              <li key={p.id} className="rounded-2xl border border-line bg-card p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: COLOR[p.group] }} />{p.name}</h3>
                  <p className="text-mute tabular-nums"><b className="text-ink">{p.points} points</b> · AI can do up to {Math.round(p.ai * 100)}%</p>
                </div>
                <p className="mt-2 text-lg">{p.why}</p>
              </li>
            ))}
          </ul>

          <div className="mt-14 grid gap-5 sm:grid-cols-2">
            <div className="rounded-3xl border border-line bg-card p-6">
              <h2 className="display text-2xl">What AI can take on</h2>
              <ul className="mt-4 grid list-disc gap-3 pl-5 text-lg">{a.reach.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div className="rounded-3xl border border-line bg-card p-6">
              <h2 className="display text-2xl">What still needs a person</h2>
              <ul className="mt-4 grid list-disc gap-3 pl-5 text-lg">{a.person.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </div>

          <h2 className="display mt-14 text-3xl">{a.evidence.title}</h2>
          <div className="mt-4 grid gap-4 text-lg">{a.evidence.text.map((t) => <p key={t}>{t}</p>)}</div>

          <h2 className="display mt-14 text-3xl">What to do next</h2>
          <ol className="mt-5 grid gap-5">
            {a.moves.map(([title, text], i) => (
              <li key={title}><h3 className="text-xl font-semibold"><span className="text-accent">{i + 1}.</span> {title}</h3><p className="mt-2 text-lg">{text}</p></li>
            ))}
          </ol>

          <div className="mt-14 rounded-3xl border border-line bg-card p-6">
            <h2 className="display text-2xl">Your week isn&apos;t the average week</h2>
            <p className="mt-3 text-lg">The {showScore(score)} is for a typical {job.title.toLowerCase()}. Move the seven sliders to match what you really do and see your own number. It&apos;s free, with no sign-up.</p>
            <Link href={tool} data-track="job_answer_to_tool" className="btn-iris mt-5">Score my own job</Link>
          </div>

          <h2 className="display mt-14 text-3xl">Questions people ask</h2>
          <div className="mt-5 grid gap-6">{a.questions.map(([q, text]) => <div key={q}><h3 className="text-xl font-semibold">{q}</h3><p className="mt-2 text-lg">{text}</p></div>)}</div>

          {course && (
            <div className="mt-14 rounded-3xl border border-line bg-card p-6">
              <p className="font-semibold text-accent">{course.status === "open" ? "A masterclass that fits" : "A masterclass that fits, coming soon"}</p>
              <h2 className="display mt-2 text-2xl">{course.name}</h2>
              <p className="mt-3 text-lg">{a.course.why}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/courses/${course.slug}`} data-track="job_answer_to_class" className="btn-ink">See this masterclass</Link>
                <Link href="/catalog" data-track="job_answer_to_catalog" className="btn-line">See all masterclasses</Link>
              </div>
            </div>
          )}

          <h2 className="display mt-14 text-3xl">Jobs close to this one</h2>
          <ul className="mt-5 grid gap-3">
            {a.near.map((slug) => { const n = answerFor(slug)!; return (
              <li key={slug}><Link href={`/will-ai-replace/${slug}`} className="flex items-baseline justify-between gap-4 rounded-2xl border border-line bg-card p-5 text-lg font-semibold hover:border-ink"><span>Will AI replace {n.people}?</span><span className="tabular-nums">{showScore(exposure(jobBySlug(slug)!.w))}</span></Link></li>
            ); })}
          </ul>

          <p className="mt-10 text-mute">Based on Dr. Ernesto Lee&apos;s research. The score and the simulations come from the working paper, <a className="underline underline-offset-4" href={PAPER} data-track="job_answer_to_paper"><i>Itemizing the Knowledge Tax</i></a>, which hasn&apos;t been through peer review. Other facts checked {day(a.checked)}. Sources: {a.sources.map(([n, u], i) => <span key={u}>{i > 0 && " · "}<a className="underline underline-offset-4" href={u}>{n}</a></span>)}</p>
        </article>
      </main>
      <Footer />
    </>
  );
}
