import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import BizAudit from "@/components/tools/BizAudit";
import { enrollLink } from "@/lib/catalog";

const title = "Free AI audit for a small business: find what to fix first | DrLee.ai";
const description = "Pick what eats up the week, add rough numbers, and get a one-page audit: three things to fix, the one to start with, and what to leave with a person. Free, no sign-up.";
const CLASS = "/courses/ai-projects-for-small-businesses";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/business-audit" },
  openGraph: { title, description, url: "/tools/business-audit", images: [{ url: "/share/business-audit.png", width: 1200, height: 630 }] },
};

const TALK: [string, string][] = [
  ["Walk me through yesterday.", "Real days beat general answers. Write down every time they say \u201Cthen I have to.\u201D"],
  ["What do you do more than ten times a week?", "Repeated work is where a fix pays you back every week."],
  ["What slips when it gets busy?", "Missed calls and forgotten quotes rarely show up on a to-do list."],
  ["Can we look at the log and count?", "A number you counted is worth more than one you remember. Ask before you open anything with customer details in it."],
  ["What should never be handed to a machine?", "Write the answer down. It belongs on the page too."],
];

const FAQ: [string, string][] = [
  ["How does it decide what to fix first?", "It ranks each item by how much it hurts and how clear the steps are, then by hours. Work that takes judgment is never put on the list to fix, however long it takes."],
  ["Is the yearly cost what I'd save?", "No. It's the size of the work: hours a week, times your hourly cost, times 50 weeks. For missed calls and forgotten quotes, that's work nobody is doing yet. How much of that you'd get back depends on the fix, so measure before and after."],
  ["Does AI write the audit?", "No. It uses simple rules that you can check, and the same answers always give the same page."],
  ["Who can see what I type?", "Nobody but you. It stays in your browser and is never sent to us. We only count that an audit was made and how many items it had."],
];

export default function BusinessAuditPage() {
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", name: "Free AI audit for a small business", url: "https://drlee.ai/tools/business-audit", applicationCategory: "BusinessApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description },
      { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[900px] px-5">
            <p className="font-semibold uppercase tracking-wide text-[#f28c28]">Free tool</p>
            <h1 className="display mt-3 text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)]">Audit a small business in 30 minutes</h1>
            <p className="mt-5 max-w-[54ch] text-xl text-white/85">Do it for your own business, or sit down with an owner you know. You&apos;ll get one page: up to three things to fix, the one to start with, and what to leave with a person.</p>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 py-12"><BizAudit /></section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <h2 className="display text-3xl">Doing this with an owner? Ask these five</h2>
          <ol className="mt-6 border-b border-line">
            {TALK.map(([q, why], i) => (
              <li key={q} className="border-t border-line py-4"><h3 className="text-xl font-bold">{i + 1}. {q}</h3><p className="mt-1 text-lg text-mute">{why}</p></li>
            ))}
          </ol>
        </section>

        <section className="mx-auto grid max-w-[900px] gap-5 px-5 pb-12 sm:grid-cols-2">
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="text-2xl font-bold">Want to do this for clients?</h2>
            <p className="mt-2 text-lg">The masterclass takes you from the first conversation to a working fix, built with Claude and Codex.</p>
            <Link href={CLASS} data-track="business_audit_to_class" className="btn-iris mt-5">See the masterclass</Link>
          </div>
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="text-2xl font-bold">Want help with your page?</h2>
            <p className="mt-2 text-lg">Copy your audit as text, paste it into an email to Dr. Lee, and say what you&apos;d like to fix.</p>
            <a href={enrollLink("My business audit", "Hi Dr. Lee,\n\nHere's my audit:\n\n")} data-track="business_audit_to_email" className="btn-line mt-5">Email Dr. Lee</a>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-20">
          <h2 className="display text-3xl">Questions</h2>
          <dl className="mt-6 grid gap-6">
            {FAQ.map(([q, a]) => <div key={q}><dt className="text-xl font-bold">{q}</dt><dd className="mt-1 max-w-[62ch] text-lg text-mute">{a}</dd></div>)}
          </dl>
        </section>
      </main>
      <Footer />
    </>
  );
}
