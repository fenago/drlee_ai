import { Metadata } from "next";
import Link from "next/link";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import LabCard from "@/components/site/LabCard";
import { catalogLink, checkerLink, labCourses } from "@/lib/courselabs";

export const revalidate = 3600;

const title = "Hands-on AI labs in your browser, on CourseLabs | DrLee.ai";
const description = "Dr. Ernesto Lee's hands-on labs run on CourseLabs: a real terminal, editor and tools in your browser, with a guide beside them that adapts as you go. Nothing to install.";

export const metadata: Metadata = { title, description, alternates: { canonical: "/labs" }, openGraph: { title, description, url: "/labs" } };

export default async function LabsPage() {
  const all = await labCourses();
  // The AI courses first, then the rest of the catalog.
  const ai = (c: { tags: string[] }) => c.tags.some((t) => /claude|ai|copilot|codex|agent|vision|language/i.test(t));
  const courses = [...all.filter(ai), ...all.filter((c) => !ai(c))];
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[1000px] px-5">
            <p className="font-semibold uppercase tracking-wide text-[#f28c28]">Hands-on labs · CourseLabs</p>
            <h1 className="display mt-3 text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)]">Learn it by doing it, in a real environment in your browser</h1>
            <p className="mt-5 max-w-[56ch] text-xl text-white/85">
              CourseLabs is DrLee.ai&apos;s lab platform. Each lab opens a real terminal, editor and tools in your browser, with a step-by-step guide beside them that gives hints when you&apos;re stuck. Nothing to install.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={catalogLink("labs-hero")} className="btn-iris">See every lab on CourseLabs</a>
              <Link href="/catalog" className="btn-line !border-white/40 !text-white">Or browse the masterclasses</Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1000px] px-5 py-12">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ["Masterclasses on DrLee.ai", "Dr. Lee teaches the ideas and builds the real thing with you, live or self-paced."],
              ["Labs on CourseLabs", "You practise each skill yourself in a real environment, with hints that respond to what you typed."],
              ["For your team", "Run the same labs for a whole team or a corporate program, with a report of who can now do what."],
            ].map(([h, p]) => (
              <div key={h} className="rounded-3xl border border-line bg-card p-6">
                <p className="display text-xl">{h}</p>
                <p className="mt-2 text-lg">{p}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 pb-16 lg:px-10">
          <h2 className="display mb-8 text-3xl md:text-4xl">The lab courses</h2>
          {courses.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => <LabCard key={c.slug} c={c} from="labs" />)}
            </div>
          ) : (
            <p className="rounded-3xl border border-line bg-card p-6 text-lg">
              The lab list didn&apos;t load just now. <a href={catalogLink("labs-fallback")} className="text-accent underline underline-offset-4">See every lab on CourseLabs</a>.
            </p>
          )}
          <p className="mt-10 text-lg">
            Running out of Claude Code usage? <a href={checkerLink("labs")} className="text-accent underline underline-offset-4">See what ate your limit</a>. It&apos;s a free tool, and your file stays on your computer.
          </p>
          <p className="mt-4 text-lg">
            Training a team, or running training for clients? <a href="https://courselabs.io/#pricing" className="text-accent underline underline-offset-4">See CourseLabs for organizations</a>, or{" "}
            <Link href="/partners" className="text-accent underline underline-offset-4">partner with DrLee.ai</Link>.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
