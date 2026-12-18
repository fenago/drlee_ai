import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import Chapters from "@/components/site/Chapters";
import ClassCard from "@/components/site/ClassCard";
import Cover from "@/components/site/Cover";
import Formats from "@/components/site/Formats";
import Heading from "@/components/site/Heading";
import MindWheel from "@/components/site/MindWheel";
import { classes, classesIn, getClass, joinLink, levelLabel, listLink, money, tracks } from "@/lib/catalog";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return classes.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const c = getClass(params.slug);
  if (!c) return { title: "Class not found" };
  const title = `${c.name} | DrLee.ai`;
  const description = `${c.subtitle}. You leave with: ${c.leaveWith}`;
  const url = `/courses/${c.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

export default function ClassPage({ params }: Props) {
  const c = getClass(params.slug);
  if (!c) notFound();

  const track = tracks.find((t) => t.id === c.track)!;
  const more = classesIn(c.track).filter((x) => x.slug !== c.slug).slice(0, 3);
  const open = c.status === "open";
  const facts: [string, string][] = [
    ["Chapters", String(c.chapters.length)],
    ...(c.hours ? ([["Time", `About ${c.hours} hours`]] as [string, string][]) : []),
    ["What you need", c.need],
    ["Where it runs", c.runsOn],
  ];

  const prices: [string, number, string][] = c.price
    ? [
        ["Self-paced", c.price.selfPaced, "text-slate-900 dark:text-white"],
        ["Live cohort", c.price.cohort, "text-blue-700 dark:text-blue-300"],
        ["Founder's edition", c.price.founder, "text-amber-700 dark:text-amber-400"],
      ]
    : [];
  const steps: [string, string, string, string][] = [
    ["01", "Theory", "Just enough to get started, with an example from real life.", "text-blue-600 dark:text-blue-400"],
    ["02", "Build", "You tell Claude what you want and check what comes back. We do one sample together.", "text-violet-600 dark:text-violet-400"],
    ["03", "Now yours", c.own ? `You do it again on your own project. Bring ${c.own}.` : "You do it again on your own project, and that's the one you take home.", "text-emerald-700 dark:text-emerald-400"],
  ];

  return (
    <>
      <HeaderNew />
      <main className="bg-white dark:bg-slate-950">
        <section className="relative bg-slate-50 pb-14 pt-28 dark:bg-gradient-to-br dark:from-slate-950 dark:via-blue-950 dark:to-slate-950 md:pt-36 lg:pb-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="max-w-3xl lg:max-w-none lg:pr-[440px]">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-600 dark:text-white/60">
                <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400">Home</Link>
                <span className="mx-2">/</span>
                <Link href="/catalog" className="hover:text-blue-600 dark:hover:text-blue-400">Catalog</Link>
                <span className="mx-2">/</span>
                <Link href={`/catalog#${track.id}`} className="hover:text-blue-600 dark:hover:text-blue-400">{track.name}</Link>
              </nav>
              <div className="mb-5 flex flex-wrap gap-2 text-sm font-medium">
                <span className={`rounded-full px-3 py-1 ${open ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300" : "bg-amber-500/15 text-amber-800 dark:text-amber-300"}`}>{open ? "Open now" : "Coming soon"}</span>
                <span className="rounded-full bg-slate-900/5 px-3 py-1 text-slate-700 dark:bg-white/10 dark:text-white/80">{levelLabel[c.level]}</span>
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">{c.name}</h1>
              <p className="mt-4 text-xl font-medium text-emerald-700 dark:text-emerald-400 md:text-2xl">{c.subtitle}</p>
              {c.formerly && <p className="mt-3 text-sm text-slate-500 dark:text-white/55">Formerly {c.formerly}</p>}
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/5">
                <h2 className="text-sm font-semibold text-blue-700 dark:text-blue-300">You leave with</h2>
                <p className="mt-2 text-xl leading-relaxed text-slate-900 dark:text-white">{c.leaveWith}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[1fr_380px] lg:px-8">
          <aside className="relative z-10 pt-10 lg:order-2 lg:pt-0">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 dark:border-white/10 dark:bg-slate-900 dark:shadow-black/40 lg:sticky lg:top-24 lg:-mt-[420px] lg:mb-16">
              <Cover c={c} className="block aspect-[16/9] w-full" />
              <div className="p-6">
                {open && c.headline && (
                  <p className="mb-4 flex items-baseline justify-between gap-3 rounded-xl border border-blue-500/25 bg-blue-500/10 p-3 text-blue-700 dark:text-blue-300">
                    {c.headline.label} <span className="text-xl font-bold">{money(c.headline.price)}</span>
                  </p>
                )}
                {prices.length > 0 && (
                  <dl className="mb-5 space-y-2.5">
                    {prices.map(([k, v, tone]) => (
                      <div key={k} className="flex items-baseline justify-between gap-3">
                        <dt className="text-slate-600 dark:text-white/70">{k}</dt>
                        <dd className={`text-lg font-bold ${tone}`}>{money(v)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <a
                  href={open ? "#join" : listLink(c.name)}
                  className="block rounded-xl bg-gradient-to-r from-blue-600 to-emerald-700 py-4 text-center font-semibold text-white transition-transform hover:scale-[1.02]"
                >
                  {open ? "Join this masterclass" : "Save me a spot"}
                </a>
                {!open && <p className="mt-3 text-center text-sm text-slate-600 dark:text-white/65">It&apos;s free to be on the list.</p>}
                <dl className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm dark:border-white/10">
                  {facts.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3">
                      <dt className="text-slate-500 dark:text-white/55">{k}</dt>
                      <dd className="text-slate-900 dark:text-white">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </aside>

          <div className="min-w-0 pb-20 lg:order-1 lg:pt-16">
            <h2 className="mb-6 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">How Every Chapter Works</h2>
            <div className="mb-16 grid gap-4 sm:grid-cols-3">
              {steps.map(([n, t, d, tone]) => (
                <div key={n} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-900/50">
                  <p className={`text-3xl font-black ${tone}`}>{n}</p>
                  <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{t}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600 dark:text-white/70">{d}</p>
                </div>
              ))}
            </div>
            <section id="chapters" className="scroll-mt-28">
              <Chapters chapters={c.chapters} />
            </section>
          </div>
        </div>

        {c.slug === "the-making-of-a-mind" && (
          <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-24">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:px-8">
              <MindWheel />
              <div className="max-w-[54ch] space-y-4 text-lg leading-relaxed text-white/75">
                <h2 className="pb-2 text-4xl font-bold tracking-tight text-white">The graph is the mind. The AI is only the voice.</h2>
                <p>You build a mind one part at a time: memory, understanding, associations, identity, story and intuition.</p>
                <p>
                  It has two halves. One knows the subject and one knows you. The best answers come from where they meet, like finding the one
                  small thing that&apos;s been holding you back.
                </p>
                <p>Then you add the loops that help it grow, and test whether it really got better.</p>
              </div>
            </div>
          </section>
        )}

        <section id="join" className="scroll-mt-20 bg-slate-50 py-24 dark:bg-slate-900/50">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            {open ? (
              <>
                <Heading pill="Join" title="Pick How You" accent="Want to Build" />
                {c.headline && (
                  <div className="mb-8 rounded-3xl bg-gradient-to-r from-blue-600 to-emerald-500 p-[2px]">
                    <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-white p-8 dark:bg-slate-900">
                      <div>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{c.headline.label}</h3>
                        <p className="mt-1 max-w-[48ch] text-slate-600 dark:text-white/70">Two full days, or four half-days over two weeks. You build everything live and leave with it working.</p>
                      </div>
                      <p className="text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">{money(c.headline.price)}</p>
                      <a href={joinLink(c.name, c.headline.label)} className="rounded-xl bg-slate-900 px-8 py-4 font-semibold text-white dark:bg-white dark:text-slate-900">
                        Join the bootcamp
                      </a>
                    </div>
                  </div>
                )}
                <Formats course={c} />
                <p className="mt-10 text-center text-slate-600 dark:text-white/65">
                  {c.headline ? "Bringing your whole team?" : "Want it as a bootcamp, or for your whole team?"}{" "}
                  <a className="font-medium text-blue-600 hover:underline dark:text-blue-400" href={joinLink(c.name, "team or bootcamp")}>
                    Email us
                  </a>
                  .
                </p>
              </>
            ) : (
              <div className="text-center">
                <Heading pill="Coming soon" color="amber" title="Be First" accent="in the Room">
                  The outline is done and the class is being built. Save a spot, tell us what you want to make, and we&apos;ll write to you when it
                  opens.
                </Heading>
                <a href={listLink(c.name)} className="inline-flex rounded-full bg-slate-900 px-8 py-4 text-lg font-semibold text-white transition-transform hover:scale-105 dark:bg-white dark:text-slate-900">
                  Save me a spot
                </a>
              </div>
            )}
          </div>
        </section>

        {more.length > 0 && (
          <section className="py-24">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
              <h2 className="mb-8 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">More in {track.name}</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {more.map((x) => (
                  <ClassCard key={x.slug} c={x} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
