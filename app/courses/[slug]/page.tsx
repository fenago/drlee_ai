import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import Chapters from "@/components/site/Chapters";
import ClassCard from "@/components/site/ClassCard";
import Cover from "@/components/site/Cover";
import Formats from "@/components/site/Formats";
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
        ["Self-paced", c.price.selfPaced, "text-ink"],
        ["Live cohort", c.price.cohort, "text-iris"],
        ["Founder's edition", c.price.founder, "text-ink"],
      ]
    : [];
  const steps: [string, string, string, string][] = [
    ["1", "Learn a little", "Just enough to get started, with an example from real life.", "text-iris"],
    ["2", "Build it", "You tell Claude what you want and check what comes back. We do one sample together.", "text-iris"],
    ["3", "Make it yours", c.own ? `You do it again on your own project. Bring ${c.own}.` : "You do it again on your own project, and that's the one you take home.", "text-iris"],
  ];

  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="relative bg-paper pb-14 pt-28 md:pt-36 lg:pb-20">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-10">
            <div className="max-w-3xl lg:max-w-none lg:pr-[440px]">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-mute">
                <Link href="/" className="hover:text-iris">Home</Link>
                <span className="mx-2">/</span>
                <Link href="/catalog" className="hover:text-iris">Catalog</Link>
                <span className="mx-2">/</span>
                <Link href={`/catalog#${track.id}`} className="hover:text-iris">{track.name}</Link>
              </nav>
              <div className="mb-5 flex flex-wrap gap-2 text-sm font-medium">
                <span className={`rounded-full px-3 py-1 ${open ? "bg-aqua text-ink" : "bg-lilac text-ink"}`}>{open ? "Open now" : "Coming soon"}</span>
                <span className="rounded-full bg-white px-3 py-1 text-ink">{levelLabel[c.level]}</span>
              </div>
              <h1 className="display text-[clamp(2.5rem,1.6rem+3.4vw,4.4rem)]">{c.name}</h1>
              <p className="mt-4 text-xl text-mute md:text-2xl">{c.subtitle}</p>
              {c.formerly && <p className="mt-3 text-sm text-mute">Formerly {c.formerly}</p>}
              <div className="mt-8 rounded-2xl border border-line bg-white p-6">
                <h2 className="text-sm font-semibold text-iris">You leave with</h2>
                <p className="mt-2 text-xl leading-relaxed text-ink">{c.leaveWith}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 lg:grid-cols-[1fr_380px] lg:px-10">
          <aside className="relative z-10 pt-10 lg:order-2 lg:pt-0">
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_24px_60px_-24px_rgba(13,17,23,.35)] lg:sticky lg:top-24 lg:-mt-[420px] lg:mb-16">
              <Cover c={c} className="block aspect-[16/9] w-full" />
              <div className="p-6">
                {open && c.headline && (
                  <p className="mb-4 flex items-baseline justify-between gap-3 rounded-xl border border-transparent bg-lilac/50 p-3 text-iris">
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
                  className="block rounded-xl bg-iris py-4 text-center font-semibold text-white transition-transform hover:scale-[1.02]"
                >
                  {open ? "Join this masterclass" : "Save me a spot"}
                </a>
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
            <h2 className="mb-6 display text-3xl md:text-4xl">How every chapter works</h2>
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

        {c.slug === "the-making-of-a-mind" && (
          <section className="bg-iris py-24">
            <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 lg:grid-cols-2 lg:px-10">
              <MindWheel />
              <div className="max-w-[54ch] space-y-4 text-lg leading-relaxed text-white">
                <h2 className="pb-2 display text-4xl text-white">The graph is the mind. The AI is only the voice.</h2>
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

        <section id="join" className="scroll-mt-20 bg-paper py-24">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-10">
            {open ? (
              <>
                <h2 className="display mb-10 text-4xl md:text-6xl">Three ways in</h2>
                {c.headline && (
                  <div className="mb-8 rounded-3xl bg-iris p-[2px]">
                    <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-white p-8">
                      <div>
                        <h3 className="text-2xl font-bold text-ink">{c.headline.label}</h3>
                        <p className="mt-1 max-w-[48ch] text-mute">Two full days, or four half-days over two weeks. You build everything live and leave with it working.</p>
                      </div>
                      <p className="text-5xl font-extrabold tracking-tight text-ink">{money(c.headline.price)}</p>
                      <a href={joinLink(c.name, c.headline.label)} className="rounded-xl bg-ink px-8 py-4 font-semibold text-white">
                        Join the bootcamp
                      </a>
                    </div>
                  </div>
                )}
                <Formats course={c} />
                <p className="mt-10 text-mute">
                  {c.headline ? "Bringing your whole team?" : "Want it as a bootcamp, or for your whole team?"}{" "}
                  <a className="font-medium text-iris hover:underline" href={joinLink(c.name, "team or bootcamp")}>
                    Email us
                  </a>
                  .
                </p>
              </>
            ) : (
              <div>
                <h2 className="display text-4xl md:text-6xl">Be first in</h2>
                <p className="mb-8 mt-5 max-w-[56ch] text-lg text-mute">
                  The outline is done and the class is being built. Save a spot, tell us what you want to make, and we&apos;ll write to you when it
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
