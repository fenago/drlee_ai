import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import AdminPage from "@/components/site/AdminPage";
import Chapters from "@/components/site/Chapters";
import ClassCard from "@/components/site/ClassCard";
import Formats from "@/components/site/Formats";
import bookList from "@/lib/books.json";
import { chapterLabel, forSale, memberBook, readable } from "@/lib/memberBooks";
import Journey from "@/components/site/Journey";
import JoinButton from "@/components/site/JoinButton";
import CouponNote from "@/components/site/CouponNote";
import SampleLab from "@/components/site/SampleLab";
import Tech from "@/components/site/Tech";
import Team from "@/components/site/Team";
import Setup from "@/components/site/Setup";
import Waitlist from "@/components/site/Waitlist";
import StoryDemo from "@/components/site/StoryDemo";
import MindDemo from "@/components/site/MindDemo";
import { sampleLab } from "@/lib/samples";
import { lessonFor } from "@/lib/learn";
import { classes, COHORT_TBA, getClass, isFlagship, joinLink, levelLabel, listLink, money, tracks } from "@/lib/catalog";
import { priced } from "@/lib/prices";
import { DONE_FOR_YOU } from "@/lib/doneForYou";
import LabCard from "@/components/site/LabCard";
import { checkerLink, labCourses, labsFor } from "@/lib/courselabs";

// Free book chapters, by masterclass slug. The chapter builder writes lib/books.json.
const books: Record<string, { book: string; title: string; chapters: { n: number; title: string }[] }> = bookList;

// Well-known products a title or subtitle names or compares the masterclass to.
const alike: Record<string, string> = { rag: "Google, which makes NotebookLM", recs: "Netflix or Amazon", gemma: "OpenAI or Google", image: "Midjourney", subs: "Anthropic, OpenAI or the open source projects it uses", consult: "Anthropic or OpenAI" };

// Masterclasses with their own picture when someone shares the link.
const shared: Record<string, string> = { "get-traffic-to-your-app": "/share/get-traffic-to-your-app.png" };

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return classes.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const c = getClass(params.slug);
  if (!c) return { title: "Masterclass not found" };
  const title = `${c.name} | DrLee.ai`;
  const description = `${c.topic}. ${c.promise}`;
  const url = `/courses/${c.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, images: [{ url: shared[c.slug] ?? "/opengraph-image", width: 1200, height: 630 }] } };
}

export default async function ClassPage({ params }: Props) {
  const now = (await priced()).classes;
  const c = now.find((x) => x.slug === params.slug);
  if (!c) notFound();

  const track = tracks.find((t) => t.id === c.track)!;
  const more = now.filter((x) => x.track === c.track && x.slug !== c.slug).slice(0, 3);
  // The CourseLabs labs that go with this masterclass, if any.
  const want = labsFor[c.slug] ?? [];
  const labs = want.length ? (await labCourses()).filter((l) => want.includes(l.slug)).sort((a, b) => want.indexOf(a.slug) - want.indexOf(b.slug)) : [];
  const open = c.status === "open";
  const spot = open || c.waitlist ? "#join" : listLink(c.name);
  const book = memberBook(c.slug);
  const paid = readable(book) ? book : null;
  const facts: [string, string][] = [
    ["Modules", String(c.chapters.length)],
    ...(c.hours ? ([["Time", `About ${c.hours} hours`]] as [string, string][]) : []),
    ["What you need", c.need],
    ["Hands-on labs", c.ownComputer ? "On your own app, with practice files for your computer" : "CourseLabs.io, in your browser"],
    ["Your AI partner", c.id === "copilot101" ? "Microsoft Copilot" : c.id === "subs" ? "Claude Code or Codex" : c.id === "consult" ? "Claude Code and Codex, together" : `${c.level === "start" ? "Claude" : "Claude Code"}, or any AI you like`],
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
    ["2", "Build it", `Hands on the keyboard, ${c.ownComputer ? "on your own computer" : "in your own lab on CourseLabs.io"}, with an AI beside you. We build it, break it, and figure out why.`, "text-accent"],
    ["3", "Make it yours", c.own ? `You do it again on your own project. Bring ${c.own}.` : "You do it again on your own project, and that's the one you keep.", "text-accent"],
  ];

  return (
    <>
      <HeaderNew />
      <main data-item={c.slug} data-name={c.name} data-price={c.headline?.price ?? c.price?.selfPaced} className="bg-paper text-ink">
        <section className="on-dark bg-[#0B0E17] pb-16 pt-[104px] text-white lg:pb-20 lg:pt-[112px]">
          <div className="mx-auto grid max-w-[1320px] items-center gap-x-14 gap-y-10 px-5 lg:grid-cols-2 lg:px-10">
            <div className="min-w-0">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/65">
                <Link href="/" className="hover:text-aqua">Home</Link>
                <span className="mx-2">/</span>
                <Link href="/catalog" className="hover:text-aqua">Catalog</Link>
                <span className="mx-2">/</span>
                <Link href={`/catalog#${track.id}`} className="hover:text-aqua">{track.name}</Link>
              </nav>
              <div className="mb-5 flex flex-wrap gap-2 text-sm font-medium">
                <span className={`lit rounded-full px-3 py-1 text-ink ${open ? "bg-aqua" : "bg-lilac"}`}>{open ? "Open now" : "Coming soon"}</span>
                <span className="rounded-full bg-white/10 px-3 py-1">{levelLabel[c.level]}</span>
                {c.id === "dl" && <span className="lit rounded-2xl bg-aqua px-3 py-1 text-ink">Start here: the foundation for every AI class that follows</span>}
                {isFlagship(c) && <span className="rounded-full bg-white px-3 py-1 text-[#0B0E17]">Flagship</span>}
              </div>
              <Tech c={c} className="mb-7" topic="text-xl text-aqua md:text-2xl" chip="bg-white/15 text-white" />
              <h1 className="display text-[clamp(2.4rem,1.5rem+2.9vw,4rem)]">{c.name.replace(/(\w)-(\w)/g, "$1\u2011$2")}</h1>
              <p className="mt-6 max-w-[40ch] text-xl font-semibold leading-snug md:text-[27px]">{c.subtitle}</p>
              <p className="mt-4 max-w-[52ch] text-lg text-white/75">{c.promise}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={spot} className="lit inline-flex min-h-[54px] items-center rounded-[14px] bg-white px-7 font-semibold text-ink hover:bg-aqua">
                  {open ? "Join this masterclass" : "Save me a spot"}
                </a>
                {sampleLab(c.slug) && (
                  <a href="#sample" className="inline-flex min-h-[54px] items-center rounded-[14px] px-6 font-semibold ring-1 ring-inset ring-white/40 hover:text-aqua hover:ring-aqua">
                    Try a lab for free
                  </a>
                )}
              </div>
              {books[c.slug] && (
                <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                  {books[c.slug].chapters.map((x) => (
                    <a key={x.n} href={`/books/${books[c.slug].book}/chapter-${x.n}`} className="font-semibold text-aqua underline underline-offset-4">
                      Read chapter {x.n} of the book, free
                    </a>
                  ))}
                  {paid?.chapters.map((x) => (
                    <Link key={x.n} href={`/read/${c.slug}/${x.n}`} className="font-semibold text-white underline underline-offset-4">
                      {chapterLabel(x)}
                    </Link>
                  ))}
                  <span className="w-full text-white/75">{!paid ? "The rest of the book comes with the masterclass." : forSale(paid) ? `These are free. Chapter ${paid.chapters[0].n} on is $${paid.price}, or comes with the masterclass.` : "The other chapters come with the masterclass. Join, and you can read the ones above right away."}</span>
                  {book && book.price !== null && (
                    <Link href={`/books/${book.book}`} className="font-semibold text-aqua underline underline-offset-4">
                      About the book
                    </Link>
                  )}
                </p>
              )}
              {lessonFor(c.slug) && (
                <p className="mt-6">
                  <Link href={`/learn/${lessonFor(c.slug)!.slug}`} className="font-semibold text-aqua underline underline-offset-4">Read module 1 free: {lessonFor(c.slug)!.title}</Link>
                </p>
              )}
              {c.id === "traffic" && (
                <p className="mt-6">
                  <Link href="/tools/app-check" data-track="class_to_app_check" className="font-semibold text-aqua underline underline-offset-4">Free check: can Google and ChatGPT see your app?</Link>
                </p>
              )}
              {c.id === "consult" && (
                <p className="mt-6">
                  <Link href="/tools/business-audit" data-track="class_to_business_audit" className="font-semibold text-aqua underline underline-offset-4">Free tool: audit a small business in 30 minutes</Link>
                </p>
              )}
              {c.price && <p className="mt-5 text-white/75">From {money(c.price.selfPaced)}</p>}
            </div>
            {c.story ? <StoryDemo c={{ id: c.id, track: c.track, slug: c.slug, story: c.story }} /> : <MindDemo top />}
          </div>
        </section>

        {c.id === "dl" && (
          <section aria-labelledby="path" className="bg-card py-16 md:py-20">
            <div className="mx-auto max-w-[1240px] px-5 lg:px-10">
              <h2 id="path" className="display max-w-[20ch] text-3xl md:text-[44px]">From one neuron to your own language model</h2>
              <p className="mb-10 mt-5 max-w-[62ch] text-lg leading-relaxed text-mute md:text-xl">
                Modules match the chapters of the book. The math is arithmetic and basic algebra. Where others reach for calculus, we show you the same idea with numbers. The language model you finish with is small, and it works on the same ideas as the big ones.
              </p>
              <Journey />
            </div>
          </section>
        )}

        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 lg:grid-cols-[1fr_380px] lg:px-10">
          <aside className="relative z-10 pt-10 lg:order-2 lg:pb-16 lg:pt-16">
            <div className="overflow-hidden rounded-3xl border border-line bg-card shadow-[0_24px_60px_-24px_rgba(13,17,23,.35)] lg:sticky lg:top-24">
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
                  href={spot}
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
            <h2 className="display max-w-[18ch] text-3xl md:text-[44px]">{c.story ? c.story.title : "Same app. Same question. A year apart."}</h2>
            <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-mute md:text-xl">
              {c.story
                ? c.story.intro
                : "That's what you're learning to build, and it works for anything that should know people better over time: a coach, a tutor, a sales tool, a restaurant, or whatever you've got in mind."}
            </p>
            <p className="mb-12 mt-5 max-w-[62ch] text-mute empty:mt-0">
              {[
                c.formerly && `Formerly ${c.formerly}.`,
                alike[c.id] && `An independent masterclass, not affiliated with or endorsed by ${alike[c.id]}.`,
                c.id === "music" && "An independent masterclass, not affiliated with or endorsed by Suno.",
                c.id === "deepseek" && "Based on the papers DeepSeek published. Not affiliated with or endorsed by DeepSeek.",
              ]
                .filter(Boolean)
                .join(" ")}
            </p>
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
              <Chapters chapters={c.chapters} parts={c.parts} start={c.start} />
            </section>
          </div>
        </div>

        {c.id === "traffic" && <AdminPage />}
        {c.team && (
          <Team
            team={c.team}
            {...(c.id === "traffic"
              ? {
                  goal: "get people to the app you built",
                  tools: "Google Analytics, PostHog or tawk.to",
                  title: "Meet your new marketing department",
                  intro: "These are synthetic employees: AI agents with a job title, a boss and a list of things to do. You don't write them from scratch. You install four ready-made teams, brief them on your app, and run one real campaign with them. Each team goes to work when its module starts. A fifth, for phone calls, is optional.",
                }
              : { goal: "get more people to your site and your socials", tools: "GoHighLevel, GA4 or tawk.to" })}
          />
        )}
        <SampleLab slug={c.slug} />
        <Setup gpu={c.gpu} copilot={c.id === "copilot101"} codex={c.id === "consult" ? "both" : c.id === "subs"} ownComputer={c.ownComputer} />

        <section id="join" className="scroll-mt-20 bg-paper py-24">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-10">
            {open ? (
              <>
                <h2 className="display mb-10 text-4xl md:text-6xl">Three ways in</h2>
                {c.cohortTba && <p className="-mt-4 mb-10 max-w-[62ch] text-lg text-ink">{COHORT_TBA}</p>}
                {c.headline && (
                  <div className="mb-8 rounded-3xl lit bg-iris p-[2px]">
                    <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-card p-8">
                      <div>
                        <h3 className="text-2xl font-bold text-ink">{c.headline.label}</h3>
                        <p className="mt-1 max-w-[48ch] text-mute">Two full days, or four half-days over two weeks. You build everything live and leave with it working.</p>
                      </div>
                      <p className="text-5xl font-extrabold tracking-tight text-ink">{money(c.headline.price)}</p>
                      <JoinButton slug={c.slug} format="bootcamp" email={joinLink(c.name, c.headline.label)} className="rounded-xl bg-ink px-8 py-4 font-semibold text-paper">
                        Join the bootcamp
                      </JoinButton>
                    </div>
                  </div>
                )}
                <Formats course={c} />
                <CouponNote />
                {c.slug === DONE_FOR_YOU.slug && (
                  <div className="mb-6 mt-8 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-line bg-card p-8">
                    <div>
                      <h3 className="text-2xl font-bold text-ink">Rather have it done for you?</h3>
                      <p className="mt-1 max-w-[52ch] text-mute">We build your team of synthetic employees, run a real campaign on your app for 30 days, then hand it over. Only {DONE_FOR_YOU.seats} seats, by application.</p>
                    </div>
                    <p className="text-4xl font-extrabold tracking-tight text-ink">{money(DONE_FOR_YOU.price)}</p>
                    <Link href={DONE_FOR_YOU.path} data-track="class_to_done_for_you" className="rounded-xl bg-ink px-8 py-4 font-semibold text-paper">
                      See what you get
                    </Link>
                  </div>
                )}
                <p className="mt-3 text-mute">
                  {c.headline ? "Bringing your whole team?" : "Want it as a bootcamp, or for your whole team?"}{" "}
                  <a className="font-medium text-accent hover:underline" href={joinLink(c.name, "team or bootcamp")}>
                    Email us
                  </a>
                  .
                </p>
              </>
            ) : c.waitlist ? (
              <div>
                <h2 className="display text-4xl md:text-6xl">Be first in</h2>
                <p className="mb-8 mt-5 max-w-[56ch] text-lg text-mute">
                  The outline is done and the masterclass is being built. Leave your email and we&apos;ll write to you when it opens. It&apos;s free, and there&apos;s nothing to pay now.
                </p>
                <Waitlist slug={c.slug} name={c.name} />
              </div>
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

        {labs.length > 0 && (
          <section aria-labelledby="more-labs" className="border-t border-line py-24">
            <div className="mx-auto max-w-[1240px] px-5 lg:px-10">
              <p className="font-semibold uppercase tracking-wide text-accent">Hands-on labs · CourseLabs</p>
              <h2 id="more-labs" className="mt-2 display text-3xl md:text-4xl">Want more practice? Lab courses that go with this one</h2>
              <p className="mt-3 max-w-[60ch] text-lg text-mute">
                {c.ownComputer ? "These separate lab courses, on CourseLabs, are" : "This masterclass's own labs are included and run on CourseLabs. These separate lab courses, also on CourseLabs, are"} for more practice on your own: a real environment in your browser, with hints when you&apos;re stuck. Each is sold on CourseLabs, and some are free.
              </p>
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {labs.map((l) => (
                  <LabCard key={l.slug} c={l} from={c.slug} />
                ))}
              </div>
              {want.includes("claude-code-from-the-command-line") && (
                <p className="mt-8 max-w-[60ch] text-lg">
                  Running out of Claude Code usage? <a href={checkerLink(c.slug)} className="font-semibold text-accent underline underline-offset-4">See what ate your limit</a>. It&apos;s a free tool, and your file stays on your computer.
                </p>
              )}
              <Link href="/labs" className="mt-8 inline-block font-semibold text-accent underline underline-offset-4">See all hands-on labs</Link>
            </div>
          </section>
        )}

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
