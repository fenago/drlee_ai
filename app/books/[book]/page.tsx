import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import CouponNote from "@/components/site/CouponNote";
import BuyBook from "@/components/site/BuyBook";
import Journey from "@/components/site/Journey";
import WeightDial from "@/components/site/WeightDial";
import bookList from "@/lib/books.json";
import { ENROLL_EMAIL, getClass } from "@/lib/catalog";
import { forSale, memberBooks } from "@/lib/memberBooks";

type Props = { params: { book: string } };
// Only books sold on their own have a page here. The others are on their masterclass's page.
export const dynamicParams = false;
export const generateStaticParams = () => Object.values(memberBooks).filter((b) => b.price !== null).map((b) => ({ book: b.book }));

const find = (book: string) => Object.entries(memberBooks).find(([, b]) => b.book === book);
const mail = (subject: string) => `mailto:${ENROLL_EMAIL}?subject=${encodeURIComponent(subject)}`;

export function generateMetadata({ params }: Props): Metadata {
  const b = find(params.book)?.[1];
  if (!b) return {};
  const title = `${b.title}: the deep learning book by Dr. Ernesto Lee | DrLee.ai`;
  const description = "Deep learning from first principles. Start with one neuron and finish with your own small language model, using arithmetic and basic algebra. The first three chapters are free.";
  const url = `/books/${b.book}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, images: [{ url: "/opengraph-image", width: 1200, height: 630 }] } };
}

// What each free chapter leaves you able to do, in the chapter's own terms.
const free: Record<number, string> = {
  1: "Know what a neuron is, watch a machine learn to read, then have it read your handwriting.",
  2: "Build your own network and use it to price 2,002 real homes.",
  3: "Measure the error, use the derivative, and let the network fix its own weights.",
};

const inside: [string, string][] = [
  ["A film that shows you the idea", "Each chapter has a film of about 90 seconds. You see the whole idea move before you read a word of it."],
  ["The picture beside the code", "From Chapter 2 on, the network code sits next to a drawing of the network, with an arrow to the part each line changes."],
  ["Things to turn and break", "Move the weights, change alpha, and watch what happens, right there on the page."],
  ["Practice that sticks", "Run the code and change it without leaving the page. Every chapter ends with a quiz and three assignments."],
];

export default function BookPage({ params }: Props) {
  const found = find(params.book);
  const c = found && getClass(found[0]);
  if (!found || !c) notFound();
  const [course, b] = found;
  const selling = forSale(b);
  const open = c.status === "open";
  const freeChapters = (bookList as Record<string, { chapters: { n: number; title: string }[] }>)[course]?.chapters ?? [];
  const ready = new Set(b.chapters.map((x) => x.n));
  const chapters = [
    ...freeChapters.map((x) => ({ ...x, about: free[x.n] ?? "", kind: "Free" as const, href: `/books/${b.book}/chapter-${x.n}` })),
    ...b.chapters.map((x) => ({ ...x, kind: "In the book" as const, href: `/read/${course}/${x.n}` })),
    ...b.next.filter((x) => !ready.has(x.n)).map((x) => ({ ...x, kind: "Being written" as const, href: "" })),
  ].sort((x, y) => x.n - y.n);
  // Nothing left to write: the page stops promising new chapters.
  const complete = chapters.length > 0 && !chapters.some((x) => x.kind === "Being written");
  const firstPaid = chapters.find((x) => x.kind !== "Free")?.n;
  const tell = mail(`Tell me when Chapter ${firstPaid} of ${b.title} is ready`);

  const button = "lit inline-flex min-h-[54px] items-center justify-center rounded-[14px] bg-white px-7 text-center font-semibold text-ink hover:bg-aqua";

  const questions: [string, string][] = [
    ["Do I need to know how to code or do math?", "If you can vibe code, you're ready. The code is short. The math is arithmetic and basic algebra, worked out one step at a time with real numbers. Where others reach for calculus, we show you the same idea with numbers."],
    ["Will I really build a language model?", "Yes, a small one. In the last chapter you put together the parts you built along the way and train the model on writing you choose. It won't replace ChatGPT, but you'll know how every part of it works."],
    ["What should I take after this?", "Build Your Own LLM from an Empty File. You build a language model there again, at a much bigger scale, on a rented GPU."],
    ["Which chapters do I get?", `Chapters 1 to ${freeChapters.length} are free for everyone. ${complete ? `The book opens the other ${b.chapters.length}, up to Chapter ${chapters[chapters.length - 1].n}, and you pay once.` : "The book opens every chapter after that as soon as it's ready. You pay once, and new chapters show up in the same place."}`],
    ["How do I read it?", "On this site, in your browser, on a phone or a computer. Sign in with the same email you paid with and the chapters open."],
    ["What do I need to run the code?", "Just your browser. The Python runs right on the page, so there's nothing to set up. You write the network yourself with NumPy and pandas, and no deep learning framework does it for you. Later on you write your own small framework, and then you meet PyTorch."],
    ["Can I get a refund?", `Book sales are final. That's why the first ${freeChapters.length} chapters are free: read them all before you buy. The masterclasses have a 14-day money-back guarantee.`],
    ["Should I get the book or the masterclass?", `The ${c.name} masterclass includes the book, so you never need to buy both.${open ? "" : " The masterclass isn't open yet. If you want to start now, start with the book."}`],
  ];

  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="on-dark overflow-hidden bg-[#0B0E17] pb-16 pt-[104px] text-white lg:pb-24 lg:pt-[128px]">
          <div className="wrap grid items-center gap-12 lg:grid-cols-[7fr_5fr]">
            <div>
              <p className="text-lg font-semibold text-aqua">Start here: the foundation for every AI class that follows</p>
              <h1 className="display mt-4 text-[clamp(3rem,1.6rem+5vw,5.6rem)]">{b.title}</h1>
              <p className="mt-6 max-w-[34ch] text-xl font-semibold leading-snug md:text-[27px]">Deep learning from first principles. Start with one neuron and finish with your own small language model, using arithmetic and basic algebra.</p>
              <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-white/75">
                A book by Dr. Ernesto Lee. You make every part yourself in Python, so you know what&apos;s going on inside the AI you use.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={selling ? "#get" : tell} className={button}>
                  {selling ? `Get the book for $${b.price}` : `Tell me when Chapter ${firstPaid} is ready`}
                </a>
                <a href={`/books/${b.book}/chapter-1`} className="inline-flex min-h-[54px] items-center rounded-[14px] px-6 font-semibold ring-1 ring-inset ring-white/40 hover:text-aqua hover:ring-aqua">
                  Read Chapter 1 free
                </a>
              </div>
              <p className="mt-5 text-white/75">
                {selling ? (complete ? `All ${chapters.length} chapters are ready. Pay once.` : "Pay once. New chapters open as they come out.") : `The book will be $${b.price}, paid once. The first ${freeChapters.length} chapters are free now.`}
              </p>
            </div>
            <Image
              src={`/books/${b.book}/img/cover-cut.webp`}
              alt={`The cover of ${b.title}: a blue book with rows of dials, one of them lit up`}
              width={684}
              height={1153}
              priority
              className="mx-auto w-[min(62vw,250px)] drop-shadow-[0_30px_60px_rgba(84,74,233,.55)] lg:w-[340px]"
            />
          </div>
        </section>

        <section aria-labelledby="path" className="py-20 md:py-28">
          <div className="wrap">
            <h2 id="path" className="display max-w-[20ch] text-4xl md:text-6xl">From one neuron to your own language model</h2>
            <p className="mb-12 mt-6 max-w-[60ch] text-lg leading-relaxed text-mute md:text-xl">
              Each stage is built from the one before it. By the last chapter you have a language model you made yourself. It&apos;s a small one, and it works on the same ideas as the big ones.
            </p>
            <Journey />
          </div>
        </section>

        <section className="bg-card py-20 md:py-28">
          <div className="wrap grid items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="display text-4xl md:text-6xl">Try it. Train a neuron.</h2>
              <p className="mt-6 max-w-[50ch] text-lg leading-relaxed text-mute md:text-xl">
                This home is 1,600 square feet, and it sold for $169,000. The neuron multiplies the size by one number, called a weight, to make its prediction.
              </p>
              <p className="mt-4 max-w-[50ch] text-lg leading-relaxed text-mute md:text-xl">
                Turn the weight until the prediction is right. Then let the network do it by itself. That&apos;s gradient descent, and you&apos;ll write it from scratch in Chapter 3.
              </p>
            </div>
            <WeightDial />
          </div>
        </section>

        <section className="py-20 md:py-28">
          <div className="wrap">
            <h2 className="display max-w-[24ch] text-4xl md:text-6xl">The math is arithmetic and basic algebra</h2>
            <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-mute md:text-xl">Where others reach for calculus, we show you the same idea with numbers. You still learn the real terms, like derivative and gradient descent, and you see where each one comes from.</p>
            <h2 className="display mt-20 max-w-[16ch] text-4xl md:text-6xl">How the book teaches</h2>
            <dl className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
              {inside.map(([t, d]) => (
                <div key={t} className="border-t-2 border-ink pt-5">
                  <dt className="text-2xl font-bold">{t}</dt>
                  <dd className="mt-2 max-w-[48ch] text-lg leading-relaxed text-mute">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="chapters" className="scroll-mt-[72px] bg-card py-20 md:py-28">
          <div className="wrap">
            <h2 className="display text-4xl md:text-6xl">The chapters</h2>
            <p className="mt-6 max-w-[56ch] text-lg text-mute md:text-xl">Each one builds on the last. Start with the free ones and see if it clicks.</p>
            <ol className="mt-12 border-b-2 border-ink">
              {chapters.map((x) => (
                <li key={x.n} className="grid gap-x-8 gap-y-2 border-t-2 border-ink py-7 md:grid-cols-[3rem_1.2fr_1.3fr_9rem] md:items-baseline">
                  <span aria-hidden className="text-2xl font-bold text-accent">
                    {x.n}
                  </span>
                  <h3 className="text-2xl font-bold leading-tight">
                    {x.href ? (
                      <a href={x.href} className="underline decoration-2 underline-offset-4 hover:text-accent">
                        {x.title}
                      </a>
                    ) : (
                      x.title
                    )}
                  </h3>
                  <p className="text-lg text-mute">{x.about}</p>
                  <p className={`font-semibold md:text-right ${x.kind === "Being written" ? "text-mute" : "text-accent"}`}>{x.kind === "Free" ? "Read it free" : x.kind}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="get" className="scroll-mt-[72px] py-20 md:py-28">
          <div className="wrap">
            <div className="on-dark grid items-center gap-10 rounded-[28px] bg-iris p-7 text-white md:p-12 lg:grid-cols-[7fr_5fr]">
              <div>
                <h2 className="display text-4xl md:text-6xl">{selling ? "Get the book" : "Be there when it opens"}</h2>
                <p className="mt-5 max-w-[46ch] text-lg leading-relaxed md:text-xl">
                  {selling
                    ? complete
                      ? `You get all ${b.chapters.length} paid chapters right away. It's one payment, not a subscription.`
                      : "You get every chapter that's ready now, and each new one the day it comes out. It's one payment, not a subscription."
                    : `Read the first ${freeChapters.length} chapters free while Chapter ${firstPaid} is being finished. Send us an email and we'll write to you when it's ready.`}
                </p>
              </div>
              <div>
                <p className="text-7xl font-extrabold tracking-tight">${b.price}</p>
                <p className="mb-6 mt-1 text-white/85">Paid once</p>
                {selling ? (
                  <BuyBook course={course} price={b.price} email={mail(`I'd like the ${b.title} book`)} className={button} />
                ) : (
                  <a href={tell} className={button}>
                    Tell me when Chapter {firstPaid} is ready
                  </a>
                )}
              </div>
            </div>
            {selling && <CouponNote />}
          </div>
        </section>

        <section className="bg-card py-20 md:py-28">
          <div className="wrap grid items-center gap-12 lg:grid-cols-[5fr_7fr]">
            <Image src="/DrLeeAI_Logo.png" alt="Dr. Lee's signature" width={790} height={261} className="logo w-full max-w-[420px]" />
            <div>
              <h2 className="display text-4xl md:text-6xl">Who wrote it</h2>
              <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-mute md:text-xl">
                Dr. Ernesto Lee builds AI for a living and teaches it for a living. He holds a doctorate in business analytics and a master&apos;s in software engineering, and he wrote The Cognition Economy.
              </p>
              <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-mute md:text-xl">His rule: if you can&apos;t build it, you don&apos;t understand it yet. So in this book, you build it.</p>
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-[72px] py-20 md:py-28">
          <div className="wrap grid gap-10 lg:grid-cols-[5fr_7fr]">
            <h2 className="display text-4xl md:text-6xl">Before you ask</h2>
            <div>
              <div className="border-b-2 border-ink">
                {questions.map(([q, a]) => (
                  <details key={q} className="group border-t-2 border-ink">
                    <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-xl font-bold [&::-webkit-details-marker]:hidden">
                      {q}
                      <span aria-hidden className="text-3xl font-normal text-accent transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="max-w-[60ch] pb-7 text-lg text-mute">{a}</p>
                  </details>
                ))}
              </div>
              <p className="mt-8 text-lg text-mute">
                Want the full class?{" "}
                <Link href={`/courses/${course}`} className="font-semibold text-accent underline underline-offset-4">
                  See the {c.name} masterclass
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
