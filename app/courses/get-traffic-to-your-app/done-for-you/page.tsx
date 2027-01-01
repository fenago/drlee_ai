import { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import DoneForYouApply from "@/components/site/DoneForYouApply";
import { getClass, money } from "@/lib/catalog";
import { DONE_FOR_YOU } from "@/lib/doneForYou";

const { price, monthly, path, slug, seats } = DONE_FOR_YOU;
const title = "Done for you: we get traffic to your app | DrLee.ai";
const description = `Dr. Ernesto Lee and his team of AI agents build your marketing department of synthetic employees, run a real campaign for 30 days, then hand it over. ${money(price)} one time. Only ${seats} seats, by application.`;

export const metadata: Metadata = { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path, images: [{ url: "/share/get-traffic-to-your-app.png", width: 1200, height: 630 }] } };

const gets: [string, string][] = [
  ["Your own synthetic employees", "We set up your marketing department: AI agents with job titles, briefed on your app, your customers and your goal. You keep running them after the handover."],
  ["Your site, ready for visitors", "We audit it and fix what slows it down, breaks it, or keeps Google and AI tools from reading it."],
  ["Tracking that tells you the truth", "You'll see where people come from, what they do, and where they quit."],
  ["One private admin page", "Your numbers in one place, as charts, with what each one means and what to do about it."],
  ["A one-page plan", "What you're aiming for, who you want, and which kinds of traffic to go after first. You approve it before we start."],
  ["A real campaign, run for you", "We build it and run it for 30 days, with the pages, posts, outreach or ads your plan calls for. We track what each part brings and adjust as the numbers come in."],
  ["The handover", "We walk you through all of it, so you can run it yourself. The self-paced masterclass is included."],
];

const steps: [string, string][] = [
  ["You apply", "Tell us about your app. It's free, and Dr. Lee reads every one."],
  ["We talk", "If it looks like a fit, we go over your app and your goal, and put the work, the dates and the refund terms in writing. You pay only after you've agreed to that."],
  ["We set it up", "Your synthetic employees, site, tracking, admin page and plan. Accounts are in your name, so they stay yours."],
  ["We run it for 30 days", "Nothing gets published and no ad money gets spent without your yes."],
  ["You take over", "Keep running it yourself, or have us keep going."],
];

const questions: [string, string][] = [
  ["Do you promise a number of visitors or sales?", "No. Nobody can honestly promise that. We promise the work: your synthetic employees, the setup, the plan, the campaign and 30 days of running it. You see the real numbers the whole way."],
  ["Is ad money included?", "No. If we run ads, you pay the ad company directly and you set the limit. Ads are optional, and we'll tell you if it's too early for them."],
  ["What does my app need to have?", "It should be live, or ready to go live, and it should work. We bring people to it. We don't build it."],
  [`What's the ${money(monthly)} a month?`, "It's optional. After the 30 days, we can keep running your marketing for you. If you'd rather run it yourself, you don't need it."],
  ["What do I need to keep the agents running?", "A paid Claude plan and the AgentRoster membership. The membership comes with the class that's included, for your first 6 months. After that it's $15 a month until you cancel."],
  ["Why do I have to apply?", `Dr. Lee works on each one, so there are only ${seats} seats. That's how the work stays good. Applying doesn't guarantee you a seat, and we'll tell you no before we'll take your money for something that won't help.`],
];

export default function DoneForYouPage() {
  const c = getClass(slug)!;
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[900px] px-5">
            <p className="font-semibold text-aqua">Done for you. Only {seats} seats, by application</p>
            <h1 className="display mt-3 text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)]">You built the app. We&apos;ll go get the people.</h1>
            <p className="mt-5 max-w-[54ch] text-xl text-white/85">We build your marketing department out of synthetic employees, run a real campaign with them for 30 days, then hand it all to you, working.</p>
            <p className="mt-8 text-5xl font-extrabold tracking-tight">{money(price)} <span className="text-xl font-semibold text-white/75">one time</span></p>
            <p className="mt-2 text-lg text-white/75">Then {money(monthly)} a month if you want us to keep going. Ads are extra, and you set the budget.</p>
            <a href="#apply" className="btn-iris mt-8">Apply for a seat</a>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 py-12">
          <h2 className="display text-3xl">What you get</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {gets.map(([h, p]) => (
              <li key={h} className="rounded-3xl border border-line bg-card p-6">
                <h3 className="flex gap-2.5 text-xl font-bold"><Check className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden /> {h}</h3>
                <p className="mt-2 text-lg text-mute">{p}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <h2 className="display text-3xl">How it goes</h2>
          <ol className="mt-6 grid gap-3">
            {steps.map(([h, p], i) => (
              <li key={h} className="grid grid-cols-[2.5rem_1fr] rounded-2xl border border-line bg-card p-5">
                <span className="text-2xl font-black text-accent">{i + 1}</span>
                <div>
                  <h3 className="text-xl font-bold">{h}</h3>
                  <p className="mt-1 text-lg text-mute">{p}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <h2 className="display text-3xl">Before you apply</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {questions.map(([q, a]) => (
              <div key={q} className="py-5">
                <dt className="text-xl font-bold">{q}</dt>
                <dd className="mt-2 max-w-[62ch] text-lg text-mute">{a}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-lg">
            Rather learn to do it yourself? That&apos;s the masterclass:{" "}
            <Link href={`/courses/${slug}`} className="font-semibold text-accent underline underline-offset-4">{c.name}</Link>.
          </p>
        </section>

        <section id="apply" className="mx-auto max-w-[900px] scroll-mt-24 px-5 pb-16">
          <h2 className="display mb-6 text-3xl">Tell us about your app</h2>
          <DoneForYouApply />
        </section>
      </main>
      <Footer />
    </>
  );
}
