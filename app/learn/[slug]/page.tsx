import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import { lessons, getLesson, type Block } from "@/lib/learn";
import { getClass, money } from "@/lib/catalog";
import { sampleLab } from "@/lib/samples";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  // An interactive lesson is a page of its own in public/learn-pages (see next.config.js).
  return lessons.filter((l) => !l.interactive).map((l) => ({ slug: l.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const l = getLesson(params.slug);
  if (!l) return { title: "Lesson not found" };
  const title = `${l.searchTitle} | DrLee.ai`;
  const url = `/learn/${l.slug}`;
  return {
    title,
    description: l.description,
    alternates: { canonical: url },
    openGraph: { title, description: l.description, url, type: "article", images: [{ url: "/opengraph-image", width: 1200, height: 630 }] },
  };
}

function Body({ b }: { b: Block }) {
  if ("h" in b) return <h2 className="display mt-12 text-[clamp(1.5rem,1.2rem+1vw,2rem)]">{b.h}</h2>;
  if ("list" in b)
    return (
      <ul className="mt-5 list-disc space-y-3 pl-6 text-lg leading-relaxed">
        {b.list.map((x) => <li key={x}>{x}</li>)}
      </ul>
    );
  if ("code" in b)
    return (
      <figure className="mt-6">
        <pre className="overflow-x-auto rounded-2xl bg-[#0B0E17] p-5 text-[15px] leading-relaxed text-white"><code>{b.code}</code></pre>
        {b.caption && <figcaption className="mt-2 text-mute">{b.caption}</figcaption>}
      </figure>
    );
  return <p className="mt-5 text-lg leading-relaxed">{b.p}</p>;
}

export default function LessonPage({ params }: Props) {
  const l = getLesson(params.slug);
  if (!l) notFound();
  const c = getClass(l.course)!;
  const lab = sampleLab(c.slug);
  const more = lessons.filter((x) => x.slug !== l.slug).slice(0, 3);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: l.title,
    description: l.description,
    author: { "@type": "Person", name: "Dr. Ernesto Lee" },
    publisher: { "@type": "Organization", name: "DrLee.ai" },
    url: `https://drlee.ai/learn/${l.slug}`,
  };

  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[780px] px-5">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/65">
              <Link href="/" className="hover:text-aqua">Home</Link>
              <span className="mx-2">/</span>
              <Link href="/learn" className="hover:text-aqua">Free lessons</Link>
            </nav>
            <p className="mb-4 text-aqua">Free lesson · {l.minutes} minute read · from {c.name}</p>
            <h1 className="display text-[clamp(2.1rem,1.4rem+2.4vw,3.4rem)]">{l.title}</h1>
            <p className="mt-5 text-xl leading-snug text-white/85">{l.description}</p>
          </div>
        </section>

        <article className="mx-auto max-w-[780px] px-5 pb-10 pt-6">
          {l.body.map((b, i) => <Body key={i} b={b} />)}
        </article>

        <section className="mx-auto max-w-[780px] px-5 pb-16">
          <div className="rounded-3xl border border-line bg-card p-7 shadow-[0_24px_60px_-24px_rgba(13,17,23,.35)]">
            <p className="text-mute">This lesson is module 1 of</p>
            <h2 className="display mt-1 text-2xl">{c.name}</h2>
            <p className="mt-3 text-lg">{c.promise}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/courses/${c.slug}`} className="lit inline-flex min-h-[50px] items-center rounded-[14px] bg-iris px-6 font-semibold text-white">
                See the masterclass{c.price ? `, from ${money(c.price.selfPaced)}` : ""}
              </Link>
              {lab && (
                <Link href={`/courses/${c.slug}#sample`} className="inline-flex min-h-[50px] items-center rounded-[14px] px-6 font-semibold ring-1 ring-inset ring-line hover:text-accent">
                  Try its free lab
                </Link>
              )}
            </div>
          </div>

          <h2 className="display mt-14 text-2xl">More free lessons</h2>
          <ul className="mt-4 space-y-3">
            {more.map((x) => (
              <li key={x.slug}><Link href={`/learn/${x.slug}`} className="text-lg font-semibold text-accent underline underline-offset-4">{x.title}</Link></li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
