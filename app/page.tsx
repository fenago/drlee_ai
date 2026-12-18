import Link from "next/link";
import HeaderNew from "@/components/landing/HeaderNew";
import CatalogNew from "@/components/landing/CatalogNew";
import BundlesNew from "@/components/landing/BundlesNew";
import BuildPicker, { Goal } from "@/components/site/BuildPicker";
import MindWheel from "@/components/site/MindWheel";
import Pricing from "@/components/Pricing";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import { classes, getClass, levelLabel } from "@/lib/catalog";

const wants: [string, string][] = [
  ["an AI nobody else can read", "private-ai-lab"],
  ["my weekly report", "put-claude-on-the-payroll"],
  ["my very first web page", "claude-code-from-zero"],
  ["an app for my phone", "talk-it-into-the-app-store"],
  ["a helper that does my chores", "agentic-systems"],
  ["answers from my files", "graphrag"],
  ["a brain that learns", "bring-it-to-life"],
  ["my own ChatGPT", "large-language-models"],
  ["an AI plan for my team", "ai-for-decision-makers"],
  ["marketing that runs itself", "vibe-marketing"],
  ["a mind of its own", "the-making-of-a-mind"],
];

const goals: Goal[] = wants.map(([label, slug]) => {
  const c = getClass(slug)!;
  return {
    label,
    slug,
    name: c.name,
    leaveWith: c.leaveWith,
    first: c.chapters[0].build,
    open: c.status === "open",
    level: levelLabel[c.level],
  };
});

export default function Home() {
  const sample = getClass("make-the-model-yours")!;
  const chapter = sample.chapters[0];
  return (
    <>
      <HeaderNew />
      <main className="bg-page text-mid">
        <section
          className="pb-20 pt-32 md:pb-28 md:pt-40"
          style={{
            backgroundImage:
              "radial-gradient(at 12% 30%, #544AE940, transparent 55%), radial-gradient(at 60% 8%, #E8458B22, transparent 50%), radial-gradient(at 96% 40%, #61D8FE22, transparent 55%)",
          }}
        >
          <div className="wrap grid items-center gap-12 lg:grid-cols-[6fr_6fr] lg:gap-16">
            <div>
              <h1 className="h-xl text-hi">
                Stop consuming. <span className="text-act">Start building.</span>
              </h1>
              <p className="mt-6 max-w-[46ch] text-xl leading-relaxed text-mid">
                If you can describe it, you can build it. Bring an idea you care about. Leave with a working AI that&apos;s
                yours.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/catalog" className="pill pill-go">
                  See all {classes.length} classes
                </Link>
                <a href="#how" className="pill pill-line">
                  How a class works
                </a>
              </div>
            </div>
            <BuildPicker goals={goals} />
          </div>
        </section>

        <section id="how" className="scroll-mt-20 bg-panel py-20 md:py-28">
          <div className="wrap">
            <h2 className="h-lg max-w-[20ch] text-hi">A little theory. Then you build it.</h2>
            <p className="mt-4 max-w-[58ch] text-lg">
              Every chapter in every class has the same two halves. Here&apos;s chapter 1 of{" "}
              <Link href={`/courses/${sample.slug}`} className="text-act underline underline-offset-4">
                {sample.name}
              </Link>
              .
            </p>
            <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-3">
              <div className="border-t-2 border-act pt-5">
                <h3 className="h-md text-hi">Theory</h3>
                <p className="mt-3 text-xl text-hi">{chapter.theory}</p>
                <p className="mt-3">Just enough to get started, with an example from real life. The big word comes after the idea makes sense.</p>
              </div>
              <div className="border-t-2 border-act pt-5">
                <h3 className="h-md text-hi">Build</h3>
                <p className="mt-3 text-xl text-hi">{chapter.build}</p>
                <p className="mt-3">You tell Claude what you want and check what comes back. We do one sample together, so nobody gets stuck.</p>
              </div>
              <div className="border-t-2 border-[#FF5CAD] pt-5">
                <h3 className="h-md text-hi">Now do it with yours</h3>
                <p className="mt-3 text-xl text-hi">Bring {sample.own}</p>
                <p className="mt-3">Then you do it again on your own project. By the last chapter, that project is finished and you take it home.</p>
              </div>
            </div>
          </div>
        </section>

        <CatalogNew />

        <section id="mind" className="scroll-mt-20 bg-plum py-20 md:py-28">
          <div className="wrap grid items-center gap-12 lg:grid-cols-2">
            <MindWheel />
            <div>
              <h2 className="h-lg text-hi">The Making of a Mind</h2>
              <p className="mt-5 max-w-[50ch] text-lg">
                Take the chatbot away and most AI apps know nothing about you. In our signature class you build the part that
                stays: a private memory on your phone that connects things, learns from your yes and no, and can tell you how it
                knows. The AI is only the voice.
              </p>
              <p className="mt-4 max-w-[50ch] text-lg">
                Point it at anything you love: your family history, a sport, your small business.
              </p>
              <Link href="/courses/the-making-of-a-mind" className="pill pill-go mt-8">
                See all 20 chapters
              </Link>
              <p className="mt-3 text-sm text-low">Coming soon</p>
            </div>
          </div>
        </section>

        <Pricing />
        <BundlesNew />

        <section id="about" className="scroll-mt-20 bg-page pb-20 md:pb-28">
          <div className="wrap grid gap-8 border-t border-rule pt-14 lg:grid-cols-[5fr_7fr]">
            <h2 className="h-lg text-hi">Complicated things, made easy</h2>
            <div className="max-w-[60ch] space-y-4 text-lg">
              <p>
                That&apos;s what Dr. Ernesto Lee does. He&apos;s an AI professor in South Florida, the author of The Cognition
                Economy, and a builder who ships his own apps. He teaches with the same tools he uses.
              </p>
              <p>
                His rule is simple: if you can&apos;t build it, you don&apos;t understand it yet. So you won&apos;t sit and
                watch. You&apos;ll build something in every chapter.
              </p>
            </div>
          </div>
        </section>

        <FAQ />
      </main>
      <Footer />
    </>
  );
}
