import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import { lessons } from "@/lib/learn";
import { guides } from "@/lib/guides";
import { getClass } from "@/lib/catalog";

const title = "Free AI lessons from Dr. Ernesto Lee | DrLee.ai";
const description = "Short, hands-on lessons on how AI really works: build a word guesser, see GraphRAG find hidden answers, write an agent loop, and more. Free, no sign-up.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/learn" },
  openGraph: { title, description, url: "/learn", images: [{ url: "/opengraph-image", width: 1200, height: 630 }] },
};

export default function LearnPage() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[900px] px-5">
            <h1 className="display text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)]">Free lessons</h1>
            <p className="mt-5 max-w-[48ch] text-xl text-white/85">The first module of a masterclass, written out for anyone. Read one, run the code, and see how the thing actually works.</p>
          </div>
        </section>
        <div className="mx-auto max-w-[900px] px-5 pt-12">
          <Link href="/tools/job-score" className="mb-5 block rounded-3xl border border-line bg-card p-6 hover:border-ink">
            <span className="font-semibold uppercase tracking-wide text-accent">Free tool</span>
            <span className="display mt-2 block text-2xl">How much of your job can AI do?</span>
            <span className="mt-2 block text-lg">Type a job and see what AI could take on, and what still needs a person.</span>
          </Link>
          <Link href="/tools/business-audit" className="mb-5 block rounded-3xl border border-line bg-card p-6 hover:border-ink">
            <span className="font-semibold uppercase tracking-wide text-accent">Free tool</span>
            <span className="display mt-2 block text-2xl">Audit a small business in 30 minutes</span>
            <span className="mt-2 block text-lg">Pick what eats up the week, add rough numbers, and get one page that says where to start.</span>
          </Link>
          <Link href="/tools/app-check" className="mb-5 block rounded-3xl border border-line bg-card p-6 hover:border-ink">
            <span className="font-semibold uppercase tracking-wide text-accent">Free tool</span>
            <span className="display mt-2 block text-2xl">Can Google and ChatGPT see your app?</span>
            <span className="mt-2 block text-lg">Type the address of an app you built. See what a crawler sees, and copy one message that tells your AI what to fix.</span>
          </Link>
          <Link href="/books/get-traffic-to-your-app/chapter-1" className="mb-5 block rounded-3xl border border-line bg-card p-6 hover:border-ink">
            <span className="font-semibold uppercase tracking-wide text-accent">Free chapter</span>
            <span className="display mt-2 block text-2xl">Send In the Agents and Get Your First Lighthouse Score</span>
            <span className="mt-2 block text-lg">Chapter 1 of <i>Get Traffic to the App You Vibe Coded</i>. Find out why nobody came, and have AI agents fix what matters most, one thing at a time.</span>
          </Link>
          <Link href="/tools/ollama-models" className="block rounded-3xl border border-line bg-card p-6 hover:border-ink">
            <span className="font-semibold uppercase tracking-wide text-accent">Free tool</span>
            <span className="display mt-2 block text-2xl">Which Ollama models will run on your computer?</span>
            <span className="mt-2 block text-lg">Pick your Mac or PC and see which local models fit, with the command to start each one.</span>
          </Link>
          <Link href="/labs" className="mt-5 block rounded-3xl border border-line bg-card p-6 hover:border-ink">
            <span className="font-semibold uppercase tracking-wide text-accent">Hands-on labs · CourseLabs</span>
            <span className="display mt-2 block text-2xl">Want to practise it yourself?</span>
            <span className="mt-2 block text-lg">Open a real environment in your browser, with a guide beside it. Some lab courses are free.</span>
          </Link>
        </div>
        <ul className="mx-auto grid max-w-[900px] gap-5 px-5 pb-12 pt-5">
          {lessons.map((l) => (
            <li key={l.slug} className="grid items-center gap-6 rounded-3xl border border-line bg-card p-6 sm:grid-cols-[260px_1fr]">
              {/* The lesson's own visual, captured from the page in each theme (public/learn-pages/<slug>/hero-*.webp). */}
              <Link href={`/learn/${l.slug}`} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-2xl border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/learn-pages/${l.slug}/hero-light.webp`} alt="" loading="lazy" className="block w-full dark:hidden" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/learn-pages/${l.slug}/hero-dark.webp`} alt="" loading="lazy" className="hidden w-full dark:block" />
              </Link>
              <div>
                <Link href={`/learn/${l.slug}`} className="display text-2xl hover:text-accent">{l.title}</Link>
                <p className="mt-2 text-lg">{l.description}</p>
                <p className="mt-3 text-mute">Hands-on, about {l.minutes} minutes · from {getClass(l.course)?.name}</p>
              </div>
            </li>
          ))}
        </ul>
        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <h2 className="display text-3xl">Quick answers</h2>
          <ul className="mt-5 grid gap-3">
            <li><Link href="/will-ai-replace" className="block rounded-2xl border border-line bg-card p-5 text-lg font-semibold hover:border-ink">Will AI replace my job? Answers for 15 jobs</Link></li>
            {guides.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`} className="block rounded-2xl border border-line bg-card p-5 text-lg font-semibold hover:border-ink">{g.title}</Link></li>)}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
