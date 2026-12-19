import Image from "next/image";
import Link from "next/link";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import Builder from "@/components/site/Builder";
import Cover from "@/components/site/Cover";
import FAQ from "@/components/site/FAQ";
import MindWheel from "@/components/site/MindWheel";
import { classes, getClass, levelLabel, money, priceRange, tracks } from "@/lib/catalog";

// Deal one class from each track at a time, so neighbors never share a color.
const dealt = (() => {
  const piles = tracks.map((t) => classes.filter((c) => c.track === t.id));
  const out = [];
  for (let i = 0; i < 9; i++) for (const p of piles) if (p[i]) out.push(p[i]);
  return out;
})();
const rows = [dealt.slice(0, 14), dealt.slice(14, 28)];
const first = ["the-10x-developer", "private-ai-lab", "agentic-systems"].map((s) => getClass(s)!);
const sample = getClass("graphrag")!;
const ways: [string, string, "selfPaced" | "cohort" | "founder"][] = [
  ["On your own time", "Every chapter, all the code, yours for good.", "selfPaced"],
  ["With a live group", "Weekly sessions, office hours and feedback on what you're building.", "cohort"],
  ["One-on-one with Dr. Lee", "Six private sessions on your project.", "founder"],
];

export default function Home() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="wrap pb-20 pt-[120px] md:pb-28 md:pt-[136px]">
          <h1 className="display text-center whitespace-nowrap text-[min(9.7vw,6rem)]">
            Bring an idea.
            <br />
            Leave with it built.
          </h1>
          <p className="mx-auto mb-10 mt-6 max-w-[60ch] text-center text-lg [text-wrap:balance] text-mute md:text-xl">
            Hands-on AI classes with Dr. Lee. If you can describe it, you can build it.
          </p>
          <Builder />
        </section>

        <section id="how" className="scroll-mt-[72px] bg-white py-20 md:py-28">
          <div className="wrap">
            <h2 className="display text-4xl md:text-6xl"><span className="inline-block">Learn a little.</span>{" "}<span className="inline-block">Build it.</span>{" "}<span className="inline-block">Make it yours.</span></h2>
            <p className="mt-6 max-w-[56ch] text-lg text-mute md:text-xl">
              That&apos;s every chapter. Here are the first four from{" "}
              <Link href={`/courses/${sample.slug}`} className="font-semibold text-iris underline underline-offset-4">
                {sample.name}
              </Link>
              .
            </p>
            <ol className="mt-12">
              {sample.chapters.slice(0, 4).map((h, i) => (
                <li key={h.title} className="grid gap-x-8 gap-y-2 border-t-2 border-ink py-6 md:grid-cols-[3rem_1.1fr_1fr_1fr]">
                  <span className="display text-3xl text-iris">{i + 1}</span>
                  <h3 className="text-xl font-bold">{h.title}</h3>
                  <p className="text-mute">
                    <b className="block text-ink">You learn</b>
                    {h.theory}
                  </p>
                  <p className="text-mute">
                    <b className="block text-ink">You build</b>
                    {h.build}
                  </p>
                </li>
              ))}
            </ol>
            <p className="display rounded-[28px] bg-aqua p-7 text-2xl !leading-[1.2] md:p-10 md:text-4xl">
              Then you do it again with your own thing. For this class, bring {sample.own}.
            </p>
          </div>
        </section>

        <section className="bg-ink py-20 text-white md:py-28">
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
              <Link href="/catalog" className="mt-6 inline-flex min-h-[52px] items-center rounded-[14px] bg-aqua px-6 py-3 font-semibold text-ink hover:bg-white">
                See every class
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20 md:py-28">
          <div className="wrap">
            <h2 className="display max-w-[18ch] text-4xl md:text-6xl">Three good first builds</h2>
            <p className="mt-5 text-lg text-mute md:text-xl">All open now. Pick the one that sounds like you.</p>
            <ul className="mt-12 grid gap-6 lg:grid-cols-3">
              {first.map((c) => (
                <li key={c.slug}>
                  <Link href={`/courses/${c.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-white">
                    <Cover c={c} className="block aspect-[16/10] w-full" />
                    <span className="flex flex-1 flex-col p-7">
                      <span className="text-2xl font-bold group-hover:text-iris">{c.name}</span>
                      <span className="mt-3 text-lg text-mute">{c.leaveWith}</span>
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

        <section className="wrap">
          <div className="on-dark grid items-center gap-10 rounded-[32px] bg-iris p-7 text-white md:p-14 lg:grid-cols-2">
            <div>
              <p className="font-semibold">The big one. Coming soon.</p>
              <h2 className="display mt-4 text-4xl md:text-6xl">The Making of a Mind</h2>
              <p className="mt-6 max-w-[48ch] text-lg">
                Build a private AI that lives on your phone, remembers what matters, learns from your yes and no, and can tell you how it knows.
              </p>
              <Link href="/courses/the-making-of-a-mind" className="mt-8 inline-flex min-h-[52px] items-center rounded-[14px] bg-white px-6 py-3 font-semibold text-ink hover:bg-aqua">
                See all {getClass("the-making-of-a-mind")!.chapters.length} chapters
              </Link>
            </div>
            <MindWheel />
          </div>
        </section>

        <section id="about" className="scroll-mt-[72px] py-20 md:py-28">
          <div className="wrap grid items-center gap-12 lg:grid-cols-[5fr_7fr]">
            <Image src="/DrLeeAI_Logo.png" alt="Dr. Lee's signature" width={790} height={261} className="w-full max-w-[420px]" />
            <div>
              <h2 className="display text-4xl md:text-6xl">He makes complicated things easy</h2>
              <p className="mt-6 max-w-[56ch] text-lg text-mute md:text-xl">
                Dr. Ernesto Lee is an AI professor in South Florida, the author of The Cognition Economy, and a builder who ships his own apps. His rule: if you can&apos;t build it, you
                don&apos;t understand it yet. So nobody sits and watches.
              </p>
            </div>
          </div>
        </section>

        <section id="prices" className="scroll-mt-[72px] bg-white py-20 md:py-28">
          <div className="wrap">
            <h2 className="display max-w-[18ch] text-4xl md:text-6xl">Same class, three ways in</h2>
            <ul className="mt-12 border-b-2 border-ink">
              {ways.map(([n, d, k]) => (
                <li key={k} className="grid items-baseline gap-x-8 gap-y-1 border-t-2 border-ink py-7 md:grid-cols-[1.1fr_1.4fr_190px]">
                  <h3 className="text-2xl font-bold">{n}</h3>
                  <p className="text-lg text-mute">{d}</p>
                  <p className="text-xl font-bold tabular-nums md:text-right">{priceRange(k)}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-lg text-mute">
              Prices are per class. Self-paced and live classes have a 30-day money-back guarantee.{" "}
              <Link href="/catalog#bundles" className="font-semibold text-iris underline underline-offset-4">
                Take a few and pay less
              </Link>
              .
            </p>
          </div>
        </section>

        <FAQ />

        <section className="wrap pb-20 md:pb-28">
          <div className="rounded-[32px] bg-rosa p-8 text-center md:p-20">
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
