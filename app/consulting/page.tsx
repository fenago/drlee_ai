import { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import ContactForm from "@/components/site/ContactForm";
import FAQ from "@/components/site/FAQ";
import SampleAudit from "@/components/site/SampleAudit";
import { money } from "@/lib/catalog";
import { FIRST_PROJECT, SEATS, plans } from "@/lib/consulting";
import { DONE_FOR_YOU } from "@/lib/doneForYou";

const title = "Embedded data science and AI consulting for small and mid-size businesses | DrLee.ai";
const description = "Put a doctorate-level data scientist inside your business. Dr. Ernesto Lee leads your data and AI work, with an engineer on your team. Start with a free audit. Three client seats, by application.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/consulting" },
  openGraph: { title, description, url: "/consulting", images: [{ url: "/share/consulting.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/share/consulting.png"] },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Embedded data science and AI consulting",
  serviceType: "AI consulting",
  description,
  url: "https://drlee.ai/consulting",
  provider: { "@type": "Organization", name: "DrLee.ai", legalName: "Learning Science Inc.", url: "https://drlee.ai" },
};

const steps: [string, string, string][] = [
  ["The free audit", "Free", "A 30-minute talk about how your business really runs. Then you get one page: three places you're losing time or money, and where we'd start. Keep it and use it, even if you never hire us."],
  ["The first project", `From ${money(FIRST_PROJECT)}`, "This is where you apply for a seat. If you get one, we start with the top item on your page, for a flat price agreed in writing first. You see how we work, on your own business, before you decide on anything else."],
  ["Embedded in your team", `From ${money(plans[0].price)} a month`, "If the first project earns its keep, we stay. We learn your business, look after what we've built, and keep finding the next thing worth doing."],
];

// The idea behind the offer: sell the finished work, not the tool. From Sequoia's "Services: The New Software".
const versus: [string, string][] = [
  ["You pay for a login", "You pay for the calls answered and the orders entered"],
  ["Your team has to learn it", "Your team gets the finished work"],
  ["It breaks and you wait on support", "It breaks and we get it running again"],
  ["AI improves, so you shop for the next tool", "AI improves, and so does what you already have"],
];
const ideas: [string, React.ReactNode][] = [
  ["The big money is in the work", <>For every dollar companies spend on software, they spend about six on services, <a key="s" href="https://sequoiacap.com/article/services-the-new-software" className="font-semibold underline underline-offset-4">according to Sequoia Capital</a>. So that&apos;s where we look for savings: the work, not the software bill.</>],
  ["We start with what you already pay for", "An answering service. Data entry. Someone outside who does the paperwork. There's already a bill for it, so it's easy to see if we're worth it."],
  ["AI follows the rules. People make the calls.", "AI is good at work with clear steps. Judgment stays with your people, and with ours."],
];

const work: [string, string][] = [
  ["Answers from your numbers", "What's selling, what's slowing down, and which customers have gone quiet, in plain words."],
  ["Reports that make themselves", "Your numbers pull themselves together, and everyone looks at the same ones."],
  ["Calls and leads", "Calls get answered, new leads hear back in minutes, and every quote gets a follow-up."],
  ["Orders and paperwork", "AI reads them and fills them in. A person checks them."],
  ["\u201CWhere's that file?\u201D", "Ask a question and get the answer from your own documents."],
  ["Straight advice", "Which AI tools are worth paying for, and which ones to skip."],
];

const promises: [string, string][] = [
  ["Everything stays yours", "The accounts are in your name and the work belongs to you. If we part ways, you keep all of it."],
  ["Nothing goes live without your yes", "You see it, try it and approve it first."],
  ["We mark what's a guess", "Every number on your audit says whether we counted it, you told us, or we estimated it."],
  ["Sometimes the answer isn't AI", "If something simpler would do the job, that's what we'll tell you."],
];

const questions: [string, string][] = [
  ["What's the catch with the free audit?", "There isn't one. It's how we find out if we can help, and how you find out if you like working with us. Some people take the page and do the work themselves. That's fine."],
  ["Why do I have to apply for the paid work?", `Dr. Lee checks everything we build, so there are only ${SEATS} client seats. That's how the work stays good. The free audit is open to anyone and doesn't hold a seat. After it, you can apply, and applying doesn't guarantee you a seat. If we don't think we can help, we'll say so before you pay for anything.`],
  ["What kind of business is this for?", "Small and mid-size companies with work that repeats: calls, leads, quotes, orders, paperwork, scheduling, reports. If you have around 5 to 250 people, there is probably something here for you."],
  ["Who will I be working with?", "Dr. Lee, who holds a doctorate in business analytics, leads the work. Day to day, you have an engineer trained by Dr. Lee, working with a team of AI agents. Dr. Lee runs your audit and reviews what gets built. You always have a person to talk to."],
  ["Will this replace my people?", "That isn't what we're after. We go for the work your people are glad to hand off, so they can spend the day on customers and the things only they can do."],
  ["Do you promise a certain amount of savings?", "No. Nobody can honestly promise that before doing the work. We write down the number before we start and the number after, so you can judge it yourself."],
  ["Do I pay for the software too?", "Some projects need a paid tool, like a phone service. You'd hold that account and pay the company directly, and we tell you the cost before you say yes."],
  ["Am I locked into a contract?", "No. The first project is a one-time price. After that it's month to month, and you can stop whenever you like."],
  ["Is my customers' information safe?", "We ask for the least access that will do the job, and we agree with you in writing on what the AI can and can't see. For the audit itself, we don't need any customer data."],
];

export default function ConsultingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="on-dark bg-[#0B0E17] pb-20 pt-[112px] text-white md:pb-28 lg:pt-[136px]">
          <div className="wrap grid items-start gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            <div>
              <p className="font-semibold text-aqua">Embedded data science and AI for small and mid-size businesses</p>
              <h1 className="display mt-4 text-[clamp(2.4rem,1.5rem+3.1vw,4.4rem)]">Put a doctorate-level data scientist inside your business.</h1>
              <p className="mt-6 max-w-[46ch] text-xl leading-relaxed text-white/85">
                Dr. Ernesto Lee leads the work, with an engineer on your team who gets to know how your business runs. Together they find what your data can tell you, build the AI that helps, and stay to look after it. It starts with a free audit.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <a href="#audit" className="btn-iris">Get my free audit</a>
                <a href="#how" className="font-semibold text-white underline underline-offset-4 hover:text-aqua">See how it works</a>
              </div>
              <p className="mt-6 text-white/75">30 minutes of your time. Nothing to sign. The audit is open to anyone. Paid work is limited to {SEATS} client seats, by application.</p>
              <p className="mt-3"><Link href="/tools/business-audit" data-track="consulting_to_audit_tool" className="font-semibold text-aqua underline underline-offset-4">Rather start on your own? Try the free audit tool</Link></p>
            </div>
            <SampleAudit />
          </div>
        </section>

        <section id="plans" className="scroll-mt-[72px] py-20 md:py-28">
          <div className="wrap">
            <h2 className="display max-w-[18ch] text-4xl md:text-6xl">A data scientist on your team, by the month</h2>
            <p className="mt-6 max-w-[58ch] text-lg text-mute md:text-xl">A full-time senior hire is a big step for a smaller company. This is a way to have that kind of help for part of the week. You choose a plan after your first project, not before. All of them are month to month.</p>
            <p className="mt-5 max-w-[58ch] border-l-4 border-iris pl-4 text-lg font-semibold md:text-xl">Only {SEATS} client seats, by application. Applying doesn&apos;t guarantee you one. It starts with the free audit.</p>
            <ul className="mt-12 grid gap-5 lg:grid-cols-3">
              {plans.map((x) => (
                <li key={x.name} className={`flex flex-col rounded-[28px] p-7 md:p-8 ${x.pick ? "on-dark bg-iris text-white" : "border border-line bg-card"}`}>
                  <h3 className="text-2xl font-bold">{x.name}</h3>
                  <p className="mt-3 text-5xl font-extrabold tracking-tight">{money(x.price)}<span className="text-lg font-semibold tracking-normal"> a month</span></p>
                  <p className="mt-4 text-lg font-semibold">{x.line}</p>
                  <ul className="mt-5 grid gap-3 text-lg">
                    {x.gets.map((g) => (
                      <li key={g} className="flex gap-3"><Check className={`mt-1 h-5 w-5 shrink-0 ${x.pick ? "" : "text-accent"}`} aria-hidden /> {g}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <a href="#audit" className="btn-iris mt-8">Start with the free audit</a>
            <p className="mt-7 max-w-[70ch] text-mute">
              Paid tools and phone services are separate, and you pay those companies directly. Is what you need more visitors to an app?{" "}
              <Link href={DONE_FOR_YOU.path} className="font-semibold text-accent underline underline-offset-4">That&apos;s a different service</Link>.
            </p>
          </div>
        </section>

        <section className="on-dark bg-plum py-20 text-white md:py-28">
          <div className="wrap grid gap-14 lg:grid-cols-[5fr_6fr] lg:gap-20">
            <div>
              <h2 className="display text-4xl md:text-6xl">Who you&apos;ll be working with</h2>
              <p className="mt-6 text-lg leading-relaxed text-white/85 md:text-xl">
                Dr. Ernesto Lee builds AI for a living and teaches it for a living. He holds a doctorate in business analytics and a master&apos;s in software engineering, wrote The Cognition Economy, and has built and sold two technology training companies.
              </p>
              <p className="mt-5 text-lg leading-relaxed text-white/85 md:text-xl">
                Dr. Lee runs your audit and leads the work. Day to day, you have an engineer trained by Dr. Lee, backed by the AI agents we build at{" "}
                <a href="https://agentroster.net/?utm_source=drlee.ai&utm_medium=referral&utm_campaign=consulting" className="font-semibold text-aqua underline underline-offset-4">Agent Roster</a>. Dr. Lee checks the work before you see it.
              </p>
            </div>
            <dl className="grid content-start gap-8">
              {promises.map(([h, p]) => (
                <div key={h}>
                  <dt className="text-2xl font-bold">{h}</dt>
                  <dd className="mt-2 text-lg text-white/80">{p}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="bg-card py-20 md:py-28">
          <div className="wrap">
            <h2 className="display max-w-[18ch] text-4xl md:text-6xl">What they work on</h2>
            <ul className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {work.map(([h, p]) => (
                <li key={h}>
                  <h3 className="text-2xl font-bold">{h}</h3>
                  <p className="mt-2 max-w-[36ch] text-lg text-mute">{p}</p>
                </li>
              ))}
            </ul>
            <p className="mt-12 max-w-[60ch] text-lg">Yours isn&apos;t on the list? If someone on your team does it over and over, ask us about it.</p>
          </div>
        </section>

        <section id="how" className="scroll-mt-[72px] py-20 md:py-28">
          <div className="wrap">
            <h2 className="display max-w-[16ch] text-4xl md:text-6xl">How it starts</h2>
            <ol className="mt-12 border-b-2 border-ink">
              {steps.map(([h, price, p], i) => (
                <li key={h} className="grid gap-x-10 gap-y-3 border-t-2 border-ink py-8 md:grid-cols-[1fr_1.5fr]">
                  <div>
                    <h3 className="text-2xl font-bold md:text-3xl">{i + 1}. {h}</h3>
                    <p className="mt-1 text-xl font-semibold text-accent">{price}</p>
                  </div>
                  <p className="max-w-[58ch] text-lg leading-relaxed text-mute md:text-xl">{p}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lit bg-lilac py-20 md:py-28">
          <div className="wrap">
            <h2 className="display max-w-[17ch] text-4xl md:text-6xl">You don&apos;t need another AI tool. You need the work done.</h2>
            <table className="mt-12 w-full border-b-2 border-ink text-left text-lg md:text-2xl">
              <thead>
                <tr className="align-bottom"><th scope="col" className="w-[44%] pb-4 pr-5 text-base font-semibold md:text-lg">Buying a tool</th><th scope="col" className="pb-4 text-base font-semibold md:text-lg">Hiring us</th></tr>
              </thead>
              <tbody>
                {versus.map(([a, b]) => (
                  <tr key={a} className="border-t-2 border-ink align-top"><td className="py-5 pr-5 md:py-6">{a}</td><td className="py-5 font-bold md:py-6">{b}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="mt-14 grid gap-9 md:grid-cols-3 md:gap-10">
              {ideas.map(([h, p]) => (
                <div key={h}>
                  <h3 className="text-2xl font-bold leading-tight">{h}</h3>
                  <p className="mt-3 text-lg">{p}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <FAQ items={questions} />

        <section id="audit" className="scroll-mt-[72px] bg-card py-20 md:py-28">
          <div className="wrap grid gap-12 lg:grid-cols-[5fr_7fr]">
            <div>
              <h2 className="display text-4xl md:text-6xl">Get your free audit</h2>
              <p className="mt-6 max-w-[42ch] text-lg text-mute md:text-xl">Tell us a little about your business. Dr. Lee reads every request, and if it&apos;s a fit, we&apos;ll email you to set up the talk.</p>
              <p className="mt-4 max-w-[42ch] text-lg text-mute">Anyone can ask. It doesn&apos;t commit you to anything, and it doesn&apos;t hold one of the {SEATS} client seats. You can apply for one after the audit.</p>
              <p className="mt-6 text-lg">Just have a question? <Link href="/contact" className="font-semibold text-accent underline underline-offset-4">Send us a message</Link>.</p>
            </div>
            <ContactForm kind="audit" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
