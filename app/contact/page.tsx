import { Metadata } from "next";
import Link from "next/link";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import ContactForm from "@/components/site/ContactForm";
import { ENROLL_EMAIL } from "@/lib/catalog";

const title = "Contact Dr. Lee | DrLee.ai";
const description = "Ask about AI consulting, masterclasses, training for your team, or having Dr. Ernesto Lee speak at your event.";

export const metadata: Metadata = { title, description, alternates: { canonical: "/contact" }, openGraph: { title, description, url: "/contact" } };

const shortcuts: [string, string, string, string][] = [
  ["Want help in your business?", "Ask for the free audit. It has the questions we'd need to ask you anyway.", "Get a free audit", "/consulting#audit"],
  ["Already taking a masterclass?", "The support page has quick answers on signing in, videos and your account.", "Go to support", "/support"],
  ["Want to share our masterclasses?", "Partners earn a share of every sale they send us.", "See the partner program", "/partners"],
];

export default function ContactPage() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="wrap grid gap-12 pb-20 pt-[120px] md:pb-28 lg:grid-cols-[5fr_7fr] lg:pt-[144px]">
          <div>
            <h1 className="display text-[clamp(2.6rem,1.6rem+3.4vw,4.6rem)]">Talk to us</h1>
            <p className="mt-6 max-w-[40ch] text-lg text-mute md:text-xl">Send a message and it lands in Dr. Lee&apos;s inbox. We usually reply within one business day.</p>
            <p className="mt-5 text-lg">
              Rather use email?{" "}
              <a href={`mailto:${ENROLL_EMAIL}`} className="font-semibold text-accent underline underline-offset-4">{ENROLL_EMAIL}</a>
            </p>
            <ul className="mt-10 border-b border-line">
              {shortcuts.map(([h, p, a, href]) => (
                <li key={href} className="border-t border-line py-5">
                  <h2 className="text-xl font-bold">{h}</h2>
                  <p className="mt-1 text-mute">{p}</p>
                  <Link href={href} className="mt-2 inline-block py-1 font-semibold text-accent underline underline-offset-4">{a}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div><ContactForm kind="message" /></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
