import { Metadata } from "next";
import Link from "next/link";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import PartnerApply from "@/components/site/PartnerApply";
import { BUYER_OFF, HOLD_DAYS, RATE, REMEMBER_DAYS, pct } from "@/lib/partners";

const title = `Partner with DrLee.ai: earn ${pct(RATE)} of every masterclass you send | DrLee.ai`;
const description = `Share Dr. Ernesto Lee's AI masterclasses with your audience or your clients. They get ${BUYER_OFF}% off, you earn ${pct(RATE)} of every sale, paid monthly.`;

export const metadata: Metadata = { title, description, alternates: { canonical: "/partners" }, openGraph: { title, description, url: "/partners" } };

const steps: [string, string][] = [
  ["Apply", "Tell us who you are and where your audience is. We read every application."],
  ["Get your code and link", `Once you're approved you get your own code and a link. Anyone who uses either gets ${BUYER_OFF}% off any masterclass.`],
  ["Share it", "Link to a masterclass, a free lesson or a free tool. Every page works."],
  ["Get paid monthly", `You earn ${pct(RATE)} of what each buyer pays. It's paid each month, once a sale is ${HOLD_DAYS} days old, so any refund is settled first.`],
];

const terms = [
  `You earn ${pct(RATE)} of the amount the buyer pays, after their ${BUYER_OFF}% discount.`,
  `A sale counts for you if the buyer used your link in the ${REMEMBER_DAYS} days before buying, or typed your code at checkout.`,
  `Payouts are monthly, for sales older than ${HOLD_DAYS} days. A refunded sale earns nothing.`,
  "Your own purchases don't count.",
  "No spam, no fake reviews, and no paid search ads on the name DrLee.ai or Dr. Ernesto Lee.",
  "You see every sale and what you've earned on your own private stats page.",
];

export default function PartnersPage() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[900px] px-5">
            <p className="font-semibold uppercase tracking-wide text-[#f28c28]">Partner program</p>
            <h1 className="display mt-3 text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)]">Earn {pct(RATE)} of every masterclass you send our way</h1>
            <p className="mt-5 max-w-[52ch] text-xl text-white/85">Share Dr. Ernesto Lee&apos;s hands-on AI masterclasses with your audience or your clients. They get {BUYER_OFF}% off. You earn {pct(RATE)} of every sale, paid monthly.</p>
            <a href="#apply" className="btn-iris mt-8">Apply to be a partner</a>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 py-12">
          <h2 className="display text-3xl">How it works</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2">
            {steps.map(([h, p], i) => (
              <li key={h} className="rounded-3xl border border-line bg-card p-6">
                <p className="font-semibold text-accent">Step {i + 1}</p>
                <p className="display mt-2 text-2xl">{h}</p>
                <p className="mt-2 text-lg">{p}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="display text-2xl">Training companies and corporate teams</h2>
            <p className="mt-3 text-lg">Dr. Lee has taught for corporate training companies for years. If you deliver training to companies, we&apos;d like to work with you: reselling the masterclasses to your clients, co-delivering live cohorts, or private cohorts for one team. Apply below and pick &ldquo;Training company&rdquo;, and we&apos;ll set up the arrangement that fits.</p>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <h2 className="display text-3xl">What you can share</h2>
          <p className="mt-3 text-lg">
            Every page carries your link: the <Link href="/catalog" className="text-accent underline underline-offset-4">masterclasses</Link>, the{" "}
            <Link href="/learn" className="text-accent underline underline-offset-4">free interactive lessons</Link> and free tools like{" "}
            <Link href="/tools/ollama-models" className="text-accent underline underline-offset-4">which Ollama models fit your computer</Link> and <Link href="/tools/app-check" className="text-accent underline underline-offset-4">whether Google can see your app</Link>. Free lessons are the easiest thing to share: your audience gets something useful straight away, and the site remembers you sent them.
          </p>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <h2 className="display text-3xl">The terms</h2>
          <ul className="mt-5 grid gap-3 text-lg">
            {terms.map((t) => <li key={t} className="rounded-2xl border border-line bg-card p-4">{t}</li>)}
          </ul>
        </section>

        <section id="apply" className="mx-auto max-w-[900px] scroll-mt-24 px-5 pb-16">
          <h2 className="display mb-6 text-3xl">Apply</h2>
          <PartnerApply />
        </section>
      </main>
      <Footer />
    </>
  );
}
