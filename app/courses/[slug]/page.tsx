import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import Chapters from "@/components/site/Chapters";
import ClassCard from "@/components/site/ClassCard";
import Cover from "@/components/site/Cover";
import Formats from "@/components/site/Formats";
import SampleLab from "@/components/site/SampleLab";
import Team from "@/components/site/Team";
import Setup from "@/components/site/Setup";
import StoryDemo from "@/components/site/StoryDemo";
import MindDemo from "@/components/site/MindDemo";
import { sampleLab } from "@/lib/samples";
import { classes, classesIn, getClass, isFlagship, joinLink, levelLabel, listLink, money, tracks } from "@/lib/catalog";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return classes.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const c = getClass(params.slug);
  if (!c) return { title: "Masterclass not found" };
  const title = `${c.name} | DrLee.ai`;
  const description = c.promise;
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
    ["Modules", String(c.chapters.length)],
    ...(c.hours ? ([["Time", `About ${c.hours} hours`]] as [string, string][]) : []),
    ["What you need", c.need],
    ["Hands-on labs", "CourseLabs.io, in your browser"],
    ["Your AI partner", c.id === "copilot101" ? "Microsoft Copilot" : `${c.level === "start" ? "Claude" : "Claude Code"}, or any AI you like`],
    ...(c.gpu ? ([["Big training runs", "On a GPU you rent by the hour"]] as [string, string][]) : []),
    ...(c.runsOn ? ([["Also have ready", c.runsOn]] as [string, string][]) : []),
  ];

  const prices: [string, number, string][] = c.price
    ? [
        ["Self-paced", c.price.selfPaced, "text-ink"],
        ["Live cohort", c.price.cohort, "text-accent"],
        ["Founder's edition", c.price.founder, "text-ink"],
      ]
    : [];
  const steps: [string, string, string, string][] = [
    ["1", "Understand it", "The idea underneath, explained so it sticks, with the reasons most people never hear.", "text-accent"],
    ["2", "Build it", "Hands on the keyboard, in your own lab on CourseLabs.io, with an AI beside you. We build it, break it, and figure out why.", "text-accent"],
    ["3", "Make it yours", c.own ? `You do it again on your own project. Bring ${c.own}.` : "You do it again on your own project, and that's the one you keep.", "text-accent"],
  ];

  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="relative bg-paper pb-14 pt-28 md:pt-36 lg:pb-20">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-10">
            <div className="max-w-3xl lg:max-w-none lg:pr-[440px]">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-mute">
                <Link href="/" className="hover:text-accent">Home</Link>
                <span className="mx-2">/</span>
                <Link href="/catalog" className="hover:text-accent">Catalog</Link>
                <span className="mx-2">/</span>
                <Link href={`/catalog#${track.id}`} className="hover:text-accent">{track.name}</Link>
              </nav>
              <div className="mb-5 flex flex-wrap gap-2 text-sm font-medium">
                <span className={`rounded-full px-3 py-1 ${open ? "lit bg-aqua text-ink" : "lit bg-lilac text-ink"}`}>{open ? "Open now" : "Coming soon"}</span>
                <span className="rounded-full bg-card px-3 py-1 text-ink">{levelLabel[c.level]}</span>
                {isFlagship(c) && <span className="rounded-full bg-ink px-3 py-1 text-paper">Flagship</span>}
              </div>
              <h1 className="display text-[clamp(2.5rem,1.6rem+3.4vw,4.4rem)]">{c.name}</h1>
              <p className="mt-6 max-w-[34ch] text-2xl font-semibold leading-snug md:text-[32px]">{c.promise}</p>
              <p className="mt-5 max-w-[60ch] text-lg text-mute">
                {c.subtitle}.{c.formerly && ` Formerly ${c.formerly}.`}
              </p>
              {c.id === "music" && <p className="mt-3 max-w-[60ch] text-mute">An independent masterclass. Not affiliated with or endorsed by Suno.</p>}
              {c.id === "deepseek" && (
                <p className="mt-3 max-w-[60ch] text-mute">Based on the papers DeepSeek published. Not affiliated with or endorsed by DeepSeek.</p>
              )}
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 lg:grid-cols-[1fr_380px] lg:px-10">
          <aside className="relative z-10 pt-10 lg:order-2 lg:pt-0">
            <div className="overflow-hidden rounded-3xl border border-line bg-card shadow-[0_24px_60px_-24px_rgba(13,17,23,.35)] lg:sticky lg:top-24 lg:-mt-[420px] lg:mb-16">
              <Cover c={c} className="block aspect-[16/9] w-full" />
              <div className="p-6">
                {open && c.headline && (
                  <p className="mb-4 flex items-baseline justify-between gap-3 rounded-xl border border-transparent bg-lilac/50 dark:bg-lilac/15 p-3 text-accent">
                    {c.headline.label} <span className="text-xl font-bold">{money(c.headline.price)}</span>
                  </p>
                )}
                {prices.length > 0 && (
                  <dl className="mb-5 space-y-2.5">
                    {prices.map(([k, v, tone]) => (
                      <div key={k} className="flex items-baseline justify-between gap-3">
                        <dt className="text-mute">{k}</dt>
                        <dd className={`text-lg font-bold ${tone}`}>{money(v)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <a
                  href={open ? "#join" : listLink(c.name)}
                  className="block rounded-xl lit bg-iris py-4 text-center font-semibold text-white transition-transform hover:scale-[1.02]"
                >
                  {open ? "Join this masterclass" : "Save me a spot"}
                </a>
                {sampleLab(c.slug) && (
                  <a href="#sample" className="mt-3 block rounded-xl border border-ink py-3.5 text-center font-semibold text-ink hover:border-accent hover:text-accent">
                    Try a lab for free
                  </a>
                )}
                {!open && <p className="mt-3 text-center text-sm text-mute">It&apos;s free to be on the list.</p>}
                <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
                  {facts.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3">
                      <dt className="text-mute">{k}</dt>
                      <dd className="text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </aside>

          <div className="min-w-0 pb-20 lg:order-1 lg:pt-16">
            <section aria-labelledby="value" className="on-dark mb-16 rounded-[28px] lit bg-iris p-7 text-white md:p-10">
              <h2 id="value" className="display text-3xl md:text-[44px]">What you walk out with</h2>
              <dl className="mt-8 space-y-7">
                {(
                  [
                    ["The thing you built", c.wins.own],
                    ["What you can do from now on", c.wins.able],
                    ["Where you can point it", c.wins.use],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="border-t border-white/35 pt-5">
                    <dt className="font-semibold text-aqua">{k}</dt>
                    <dd className="mt-2 text-xl font-medium leading-snug md:text-2xl">{v}.</dd>
                  </div>
                ))}
              </dl>
            </section>
            <h2 className="mb-6 display text-3xl md:text-4xl">How every module works</h2>
            <div className="mb-16 grid gap-4 sm:grid-cols-3">
              {steps.map(([n, t, d, tone]) => (
                <div key={n} className="rounded-2xl border border-line bg-paper p-5">
                  <p className={`text-3xl font-black ${tone}`}>{n}</p>
                  <h3 className="mt-3 text-lg font-bold text-ink">{t}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-mute">{d}</p>
                </div>
              ))}
            </div>
            <section id="chapters" className="scroll-mt-28">
              <Chapters chapters={c.chapters} />
            </section>
          </div>
        </div>

        {c.team && <Team team={c.team} />}
        {c.slug === "the-making-of-a-mind" && (
          <section className="on-dark bg-[#0B0E17] py-20 text-white md:py-28">
            <div className="mx-auto max-w-[1240px] px-5 lg:px-10">
              <h2 className="display max-w-[18ch] text-4xl md:text-6xl">Same app. Same question. A year apart.</h2>
              <p className="mb-8 mt-6 max-w-[58ch] text-lg leading-relaxed text-white/80 md:text-xl">
                This is what you&apos;re learning to build, and it works for anything that should know people better over time. Pick an app, then move through the year.
              </p>
              <MindDemo />
            </div>
          </section>
        )}
        {c.story && (
          <section className="on-dark bg-[#0B0E17] py-20 text-white md:py-28">
            <div className="mx-auto max-w-[1240px] px-5 lg:px-10">
              <h2 className="display max-w-[18ch] text-4xl md:text-6xl">{c.story.title}</h2>
              <p className="mb-8 mt-6 max-w-[58ch] text-lg leading-relaxed text-white/80 md:text-xl">{c.story.intro}</p>
              <StoryDemo slug={c.slug} story={c.story} />
            </div>
          </section>
        )}
        <SampleLab slug={c.slug} />
        <Setup gpu={c.gpu} copilot={c.id === "copilot101"} />

        <section id="join" className="scroll-mt-20 bg-paper py-24">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-10">
            {open ? (
              <>
                <h2 className="display mb-10 text-4xl md:text-6xl">Three ways in</h2>
                {c.headline && (
                  <div className="mb-8 rounded-3xl lit bg-iris p-[2px]">
                    <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-card p-8">
                      <div>
                        <h3 className="text-2xl font-bold text-ink">{c.headline.label}</h3>
                        <p className="mt-1 max-w-[48ch] text-mute">Two full days, or four half-days over two weeks. You build everything live and leave with it working.</p>
                      </div>
                      <p className="text-5xl font-extrabold tracking-tight text-ink">{money(c.headline.price)}</p>
                      <a href={joinLink(c.name, c.headline.label)} className="rounded-xl bg-ink px-8 py-4 font-semibold text-paper">
                        Join the bootcamp
                      </a>
                    </div>
                  </div>
                )}
                <Formats course={c} />
                <p className="mt-10 text-mute">
                  {c.headline ? "Bringing your whole team?" : "Want it as a bootcamp, or for your whole team?"}{" "}
                  <a className="font-medium text-accent hover:underline" href={joinLink(c.name, "team or bootcamp")}>
                    Email us
                  </a>
                  .
                </p>
              </>
            ) : (
              <div>
                <h2 className="display text-4xl md:text-6xl">Be first in</h2>
                <p className="mb-8 mt-5 max-w-[56ch] text-lg text-mute">
                  The outline is done and the masterclass is being built. Save a spot, tell us what you want to make, and we&apos;ll write to you when it
                  opens.
                </p>
                <a href={listLink(c.name)} className="btn-ink">
                  Save me a spot
                </a>
              </div>
            )}
          </div>
        </section>

        {more.length > 0 && (
          <section className="py-24">
            <div className="mx-auto max-w-[1240px] px-5 lg:px-10">
              <h2 className="mb-8 display text-3xl md:text-4xl">More in {track.name}</h2>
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
