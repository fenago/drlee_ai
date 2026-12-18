import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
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

  return (
    <>
      <HeaderNew />
      <main className="bg-page text-mid">
        <section
          className="pb-16 pt-28 md:pb-20 md:pt-36"
          style={{ backgroundImage: "radial-gradient(at 10% 20%, #544AE938, transparent 55%), radial-gradient(at 92% 30%, #61D8FE1F, transparent 55%)" }}
        >
          <div className="wrap">
            <nav aria-label="Breadcrumb" className="text-[15px] text-low">
              <Link href="/catalog" className="underline underline-offset-4 hover:text-act">
                All classes
              </Link>{" "}
              /{" "}
              <Link href={`/catalog#${track.id}`} className="underline underline-offset-4 hover:text-act">
                {track.name}
              </Link>
            </nav>
            <h1 className="h-xl mt-6 max-w-[16ch] text-hi">{c.name}</h1>
            <p className="mt-5 max-w-[44ch] text-xl leading-relaxed text-act md:text-2xl">{c.subtitle}</p>
            {c.formerly && <p className="mt-3 text-sm text-low">Formerly {c.formerly}</p>}

            <div className="mt-12 grid gap-10 lg:grid-cols-[7fr_5fr]">
              <div className="rounded-[28px] bg-panel p-7 md:p-9">
                <h2 className="h-md text-heart">You leave with</h2>
                <p className="mt-2 text-xl leading-relaxed text-hi">{c.leaveWith}</p>
                {c.own && (
                  <p className="mt-5 border-t border-rule pt-5">
                    We build one sample together. Then you do it again on something of your own. Bring {c.own}.
                  </p>
                )}
              </div>
              <div>
                <dl>
                  {facts.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 border-t border-rule py-3">
                      <dt className="text-low">{k}</dt>
                      <dd className="text-hi">{v}</dd>
                    </div>
                  ))}
                </dl>
                {open && c.price ? (
                  <div className="mt-6 flex flex-wrap items-center gap-5">
                    <a href="#join" className="pill pill-go">
                      Join this class
                    </a>
                    <p className="text-hi">
                      {c.headline ? (
                        <>
                          <span className="text-2xl font-semibold tabular-nums">{money(c.headline.price)}</span> for the{" "}
                          {c.headline.label.toLowerCase()}
                        </>
                      ) : (
                        <>
                          From <span className="text-2xl font-semibold tabular-nums">{money(c.price.selfPaced)}</span>
                        </>
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="mt-6">
                    <a href={listLink(c.name)} className="pill pill-go">
                      Save me a spot
                    </a>
                    <p className="mt-3 text-sm text-low">Coming soon. It&apos;s free to be on the list.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {c.slug === "the-making-of-a-mind" && (
          <section className="bg-plum py-16 md:py-24">
            <div className="wrap grid items-center gap-12 lg:grid-cols-2">
              <MindWheel />
              <div className="max-w-[52ch] space-y-4 text-lg">
                <h2 className="h-lg text-hi">The graph is the mind. The AI is only the voice.</h2>
                <p>You build a mind one part at a time: memory, understanding, associations, identity, story and intuition.</p>
                <p>
                  It has two halves. One knows the subject and one knows you. The best answers come from where they meet, like
                  finding the one small thing that&apos;s been holding you back.
                </p>
                <p>Then you add the loops that help it grow, and test whether it really got better.</p>
              </div>
            </div>
          </section>
        )}

        <section id="chapters" className="scroll-mt-20 py-16 md:py-24">
          <div className="wrap">
            <h2 className="h-lg text-hi">What&apos;s inside</h2>
            <p className="mt-3 max-w-[58ch] text-lg">{c.chapters.length} chapters. A little theory, then you build.</p>
            <ol className="mt-10 border-b border-rule">
              {c.chapters.map((h, i) => (
                <li key={h.title} className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-t border-rule py-6">
                  <span className="text-lg tabular-nums text-low">{i + 1}</span>
                  <div>
                    <h3 className="h-md text-hi">{h.title}</h3>
                    <div className="mt-2.5 grid gap-x-10 gap-y-2 md:grid-cols-2">
                      <p>
                        <span className="font-semibold text-act">Theory: </span>
                        {h.theory}
                      </p>
                      <p>
                        <span className="font-semibold text-act">Build: </span>
                        {h.build}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="join" className="scroll-mt-20 bg-panel py-16 md:py-24">
          <div className="wrap">
            {open ? (
              <>
                <h2 className="h-lg text-hi">Ways to take it</h2>
                {c.headline && (
                  <div className="mt-10 flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-plum p-7 md:p-9">
                    <div>
                      <h3 className="h-md text-hi">{c.headline.label}</h3>
                      <p className="mt-1 max-w-[48ch]">Two full days, or four half-days over two weeks. You build everything live and leave with it working.</p>
                    </div>
                    <p className="text-4xl font-semibold tabular-nums text-hi">{money(c.headline.price)}</p>
                    <a href={joinLink(c.name, c.headline.label)} className="pill pill-go">
                      Join the bootcamp
                    </a>
                  </div>
                )}
                <div className="mt-12">
                  <Formats course={c} />
                </div>
                <p className="mt-10">
                  {c.headline ? "Bringing your whole team?" : "Want it as a bootcamp, or for your whole team?"}{" "}
                  <a className="text-act underline underline-offset-4" href={joinLink(c.name, "team or bootcamp")}>
                    Email us
                  </a>
                  .
                </p>
              </>
            ) : (
              <div className="max-w-[56ch]">
                <h2 className="h-lg text-hi">Be first in the room</h2>
                <p className="mt-4 text-lg">
                  The outline is done and the class is being built. Save a spot, tell us what you want to make, and we&apos;ll
                  write to you when it opens.
                </p>
                <a href={listLink(c.name)} className="pill pill-go mt-7">
                  Save me a spot
                </a>
              </div>
            )}
          </div>
        </section>

        {more.length > 0 && (
          <section className="py-16 md:py-24">
            <div className="wrap">
              <h2 className="h-md text-hi">More in {track.name}</h2>
              <ul className="mt-5 grid gap-x-10 gap-y-6 md:grid-cols-3">
                {more.map((x) => (
                  <li key={x.slug} className="border-t border-rule pt-4">
                    <Link href={`/courses/${x.slug}`} className="group">
                      <span className="text-lg font-semibold text-hi group-hover:text-act">{x.name}</span>
                      <span className="mt-1 block">{x.subtitle}</span>
                      <span className="mt-1 block text-sm text-low">
                        {levelLabel[x.level]}
                        {x.status === "soon" ? " · Coming soon" : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
