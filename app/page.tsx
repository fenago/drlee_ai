import Image from "next/image";
import Link from "next/link";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import Builder from "@/components/site/Builder";
import Cover from "@/components/site/Cover";
import Flagships from "@/components/site/Flagships";
import FAQ from "@/components/site/FAQ";
import HowItWorks from "@/components/site/HowItWorks";
import MindDemo from "@/components/site/MindDemo";
import NotAFeed from "@/components/site/NotAFeed";
import Setup from "@/components/site/Setup";
import { classes, getClass, levelLabel, money, priceRange, tracks } from "@/lib/catalog";
import { priced } from "@/lib/prices";
import type { Metadata } from "next";

const title = "AI masterclasses: build real AI projects | DrLee.ai";
const description = "Hands-on AI masterclasses with Dr. Ernesto Lee. Describe what you want to Claude, build it step by step, and leave with a finished project that's yours.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", images: [{ url: "/opengraph-image", width: 1200, height: 630 }] },
};

// Deal one class from each track at a time, so neighbors never share a color.
const dealt = (() => {
  const piles = tracks.map((t) => classes.filter((c) => c.track === t.id));
  const out = [];
  for (let i = 0; i < 9; i++) for (const p of piles) if (p[i]) out.push(p[i]);
  return out;
})();
const half = Math.ceil(dealt.length / 2);
const rows = [dealt.slice(0, half), dealt.slice(half)];
const starters = ["the-10x-developer", "get-traffic-to-your-app", "private-ai-lab", "agentic-systems"];
const ways: [string, string, "selfPaced" | "cohort" | "founder"][] = [
  ["On your own time", "Every module, all the code, yours for good.", "selfPaced"],
  ["With a live group", "Weekly sessions, office hours and feedback on what you're building.", "cohort"],
  ["One-on-one with Dr. Lee", "Six private sessions on your project.", "founder"],
];

export default async function Home() {
  const now = (await priced()).classes;
  const first = starters.map((s) => now.find((c) => c.slug === s)!);
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="wrap pb-20 pt-[120px] md:pb-28 md:pt-[136px]">
          <h1 className="display text-center whitespace-nowrap text-[min(8.2vw,5.6rem)]">
            Everyone else uses AI.
            <br />
            You&apos;ll build it.
          </h1>
          <p className="mx-auto mb-10 mt-6 max-w-[60ch] text-center text-lg [text-wrap:balance] text-mute md:text-xl">
            Masterclasses with Dr. Ernesto Lee, a pioneer in the field. Think executive education at a top university, where you leave with the thing you built.
          </p>
          <Builder />
        </section>

        <NotAFeed />

        <HowItWorks />

        <section className="on-dark bg-[#0B0E17] py-20 text-white md:py-28">
          <div className="wrap">
            <p className="font-semibold text-aqua">The signature masterclass. Coming soon.</p>
            <h2 className="display mt-4 text-[clamp(2.4rem,1.4rem+4.2vw,5.2rem)]">The Making of a Mind</h2>
            <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-white/80 md:text-xl">
              Most apps are exactly as smart on day 365 as they were on day 1. Learn how to build the other kind: an app with a living brain inside it, one that
              remembers, learns from every use and keeps getting better. Once you get the concept, you can put it in anything.
            </p>
            <div className="mt-10">
              <MindDemo />
            </div>
            <Link href="/courses/the-making-of-a-mind" className="mt-10 inline-flex min-h-[52px] items-center rounded-[14px] bg-white px-6 py-3 font-semibold text-[#0B0E17] hover:bg-aqua">
              See all {getClass("the-making-of-a-mind")!.chapters.length} modules
            </Link>
          </div>
        </section>

        <Flagships />

        <Setup home />

        <section className="py-20 md:py-28">
          <div className="wrap">
            <h2 className="display max-w-[18ch] text-4xl md:text-6xl">New to all this? Try one of these.</h2>
            <p className="mt-5 text-lg text-mute md:text-xl">All open now, and none of them asks you to train a model.</p>
            <ul className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {first.map((c) => (
                <li key={c.slug}>
                  <Link href={`/courses/${c.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-card">
                    <Cover c={c} className="block aspect-[16/10] w-full" />
                    <span className="flex flex-1 flex-col p-7">
                      <span className="text-2xl font-bold group-hover:text-accent">{c.name}</span>
                      <span className="mt-3 text-lg text-mute">{c.subtitle}</span>
                      <span className="mt-auto flex justify-between gap-4 pt-7 font-semibold">
                        <span>{levelLabel[c.level]}</span>
                        <span>From {money(c.price!.selfPaced)}</span>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>


        <section className="bg-coal py-20 text-white md:py-28">
          <div className="belts on-dark overflow-hidden">
            {rows.map((row, r) => (
              <div key={r} className={`belt ${r ? "belt-back mt-5" : ""} flex w-max`}>
                {[0, 1].map((copy) => (
                  <ul key={copy} aria-hidden={copy === 1} className="flex">
                    {row.map((c) => (
                      <li key={c.slug} className="w-[280px] shrink-0 pr-5">
                        <Link href={`/courses/${c.slug}`} tabIndex={copy ? -1 : undefined} className="group block">
                          <Cover c={c} className="block aspect-[16/10] w-full rounded-2xl ring-1 ring-white/15" />
                          <span className="mt-3 block h-12 font-semibold leading-snug group-hover:text-aqua">{c.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            ))}
          </div>
          <div className="wrap mt-14 grid items-end gap-8 lg:grid-cols-[7fr_5fr]">
            <h2 className="display text-4xl md:text-6xl">{classes.length} things you could walk out with</h2>
            <div className="on-dark">
              <p className="max-w-[44ch] text-lg text-white/75">An app on your phone. An agent that does your chores. A model you trained yourself.</p>
              <Link href="/catalog" className="mt-6 inline-flex min-h-[52px] items-center rounded-[14px] lit bg-aqua px-6 py-3 font-semibold text-ink hover:bg-card">
                See every masterclass
              </Link>
            </div>
          </div>
        </section>


        <section id="about" className="scroll-mt-[72px] py-20 md:py-28">
          <div className="wrap grid items-center gap-12 lg:grid-cols-[5fr_7fr]">
            <Image src="/DrLeeAI_Logo.png" alt="Dr. Lee's signature" width={790} height={261} className="logo w-full max-w-[420px]" />
            <div>
              <h2 className="display text-4xl md:text-6xl">Learn it from a pioneer</h2>
              <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-mute md:text-xl">
                Dr. Ernesto Lee builds this for a living and teaches it for a living. He holds a doctorate in business analytics and a master&apos;s in software
                engineering, wrote The Cognition Economy, and has built and sold two technology training companies.
              </p>
              <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-mute md:text-xl">
                What he&apos;s known for is taking the hardest ideas in AI and making them click. His rule: if you can&apos;t build it, you don&apos;t understand it
                yet. So in here, nobody sits and watches.
              </p>
            </div>
          </div>
        </section>

        <section id="prices" className="scroll-mt-[72px] bg-card py-20 md:py-28">
          <div className="wrap">
            <h2 className="display max-w-[18ch] text-4xl md:text-6xl">Same masterclass, three ways in</h2>
            <ul className="mt-12 border-b-2 border-ink">
              {ways.map(([n, d, k]) => (
                <li key={k} className="grid items-baseline gap-x-8 gap-y-1 border-t-2 border-ink py-7 md:grid-cols-[1.1fr_1.4fr_190px]">
                  <h3 className="text-2xl font-bold">{n}</h3>
                  <p className="text-lg text-mute">{d}</p>
                  <p className="text-xl font-bold tabular-nums md:text-right">{priceRange(k, now)}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-lg text-mute">
              Prices are per masterclass. Self-paced and live groups have a 14-day money-back guarantee.{" "}
              <Link href="/catalog#bundles" className="font-semibold text-accent underline underline-offset-4">
                Take a few and pay less
              </Link>
              .
            </p>
          </div>
        </section>

        <FAQ />

        <section className="wrap pb-20 md:pb-28">
          <div className="rounded-[32px] lit bg-rosa p-8 text-center md:p-20">
            <h2 className="display text-4xl md:text-7xl">So, what are you building?</h2>
            <Link href="/#build" className="btn-ink mt-9">
              Tell us your idea
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
