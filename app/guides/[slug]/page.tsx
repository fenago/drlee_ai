import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import CopyMessage from "@/components/tools/CopyMessage";
import { guides } from "@/lib/guides";

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

const find = (slug: string) => guides.find((g) => g.slug === slug);
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const g = find(params.slug);
  if (!g) return {};
  const url = `/guides/${g.slug}`;
  return {
    title: `${g.title} | DrLee.ai`,
    description: g.description,
    alternates: { canonical: url },
    openGraph: { type: "article", title: g.title, description: g.description, url, images: [{ url: "/share/app-check.png", width: 1200, height: 630 }] },
  };
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const g = find(params.slug);
  if (!g) notFound();
  const url = `https://drlee.ai/guides/${g.slug}`;
  const org = { "@type": "Organization", name: "DrLee.ai", url: "https://drlee.ai" };
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, url, mainEntityOfPage: url, image: "https://drlee.ai/share/app-check.png", datePublished: g.published, dateModified: g.checked, author: org, publisher: org };
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[820px] px-5">
            <h1 className="display text-[clamp(2rem,1.4rem+2.2vw,3.1rem)]">{g.heading}</h1>
            <p className="mt-5 text-xl text-white/85">{g.answer}</p>
            {g.topic
              ? <Link href={g.topic.cta[1]} data-track="guide_to_lesson" className="btn-iris mt-7">{g.topic.cta[0]}</Link>
              : <Link href="/tools/app-check" data-track="guide_to_app_check" className="btn-iris mt-7">Check my app, free</Link>}
          </div>
        </section>

        <article className="mx-auto max-w-[820px] px-5 py-12">
          <h2 className="display text-3xl">{g.topic?.startTitle ?? "Start with one search"}</h2>
          {g.topic ? <p className="mt-4 text-lg">{g.topic.start}</p> : <p className="mt-4 text-lg">In Google, type <b className="font-mono text-base">site:</b> followed by your app&apos;s address, with no space: <span className="font-mono text-base">site:yourapp.com</span>. This asks Google which of your pages it has.</p>}
          <div className="mt-6 grid gap-3">
            {g.table.map(([see, means, go]) => (
              <div key={see} className="grid gap-1 rounded-2xl border border-line bg-card p-5 sm:grid-cols-[1.3fr_1.2fr_auto] sm:gap-6">
                <p className="text-lg font-semibold">{see}</p><p className="text-lg">{means}</p><p className="font-semibold text-accent sm:text-right">{go}</p>
              </div>
            ))}
          </div>

          <h2 className="display mt-14 text-3xl">{g.topic?.stepsTitle ?? "The six checks"}</h2>
          <ol className="mt-6 grid gap-5">
            {g.steps.map((s, i) => (
              <li key={s.title} className="rounded-3xl border border-line bg-card p-6">
                <h3 className="display text-2xl"><span className="text-accent">{i + 1}.</span> {s.title}</h3>
                <p className="mt-3 text-lg">{s.look}</p>
                <p className="mt-3 text-lg"><b>What to do:</b> {s.fix}</p>
              </li>
            ))}
          </ol>

          <h2 className="display mt-14 text-3xl">Paste this into {g.product}</h2>
          <p className="mb-5 mt-4 text-lg">{g.topic?.promptIntro ?? "It asks for a diagnosis before any changes, so you can see what was wrong."}</p>
          <CopyMessage text={g.prompt} event="guide_prompt_copied" />

          <h2 className="display mt-14 text-3xl">What won&apos;t help</h2>
          <ul className="mt-5 grid list-disc gap-3 pl-6 text-lg">{g.wont.map((w) => <li key={w}>{w}</li>)}</ul>

          <h2 className="display mt-14 text-3xl">Questions people ask</h2>
          <div className="mt-5 grid gap-6">{g.questions.map(([q, a]) => <div key={q}><h3 className="text-xl font-semibold">{q}</h3><p className="mt-2 text-lg">{a}</p></div>)}</div>

          <div className="mt-14 rounded-3xl border border-line bg-card p-6">
            <h2 className="display text-2xl">{g.topic ? "Ten people is the start. The rest is a system." : "Showing up is the start. Visitors come next."}</h2>
            <p className="mt-3 text-lg">The free lesson finds where your app loses people, in about 20 minutes. Chapter 1 of the book, free to read, walks you through your first speed and search scores. The masterclass, <i>Get Traffic to the App You Vibe Coded</i>, does the whole job with you on your own app: search, tracking, the funnel, then paid visitors.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/learn/vibe-coded-app-no-traffic" data-track="guide_to_lesson" className="btn-iris">Take the free lesson</Link>
              <Link href="/books/get-traffic-to-your-app/chapter-1" data-track="guide_to_chapter" className="btn-line">Read Chapter 1, free</Link>
              <Link href="/courses/get-traffic-to-your-app" data-track="guide_to_class" className="btn-line">See the masterclass</Link>
            </div>
          </div>

          <p className="mt-10 text-mute">Facts checked {day(g.checked)}. DrLee.ai isn&apos;t connected to {g.maker ?? g.product}. Sources: {g.sources.map(([n, u], i) => <span key={u}>{i > 0 && " · "}<a className="underline underline-offset-4" href={u}>{n}</a></span>)}</p>
          <p className="mt-3 text-mute">More guides: {guides.filter((x) => x.slug !== g.slug).map((x, i) => <span key={x.slug}>{i > 0 && " · "}<Link className="underline underline-offset-4" href={`/guides/${x.slug}`}>{x.title}</Link></span>)}</p>
        </article>
      </main>
      <Footer />
    </>
  );
}
