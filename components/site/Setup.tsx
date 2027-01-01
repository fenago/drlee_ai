import { ArrowUpRight } from "lucide-react";

const clouds: [string, string, string, string][] = [
  ["Runpod", "Our first pick", "Claude Code starts and stops it for you through Runpod's own connection.", "https://docs.runpod.io/get-started/mcp-servers"],
  ["Thunder Compute", "Just as easy", "Also has its own connection to Claude Code, and you pay by the minute.", "https://www.thundercompute.com"],
  ["Lambda", "Tried and true", "No official connection yet, so Claude works it through a community tool or clicks through the site for you.", "https://lambda.ai"],
];

/** How you'll work: the lab, the AI partner, the rented GPU and the computer at home. */
export default function Setup({ gpu = true, home = false, copilot = false, codex = false, ownComputer = false }: { gpu?: boolean; home?: boolean; copilot?: boolean; codex?: boolean | "both"; ownComputer?: boolean }) {
  const parts: [string, string, string][] = [
    [
      "The lab",
      ownComputer ? "Your own app" : "CourseLabs.io",
      ownComputer
        ? "You do the work on the app you built, from your own computer. When something is safer to rehearse first, you get a practice app to try it on."
        : "Every hands-on lab runs there, in your browser. Your workspace is already set up when you open it, so you spend your time building instead of installing.",
    ],
    [
      "Your partner",
      copilot ? "Microsoft Copilot" : codex === "both" ? "Claude Code and Codex" : codex ? "Claude Code or Codex" : "Claude Code, mostly",
      copilot
        ? "Every masterclass is AI-assisted, and this one is about Copilot itself, so that's the one you'll use all the way through."
        : codex === "both"
        ? "Every masterclass is AI-assisted. In this one you use two: one builds, the other checks its work, and then they trade places."
        : codex
        ? "Every masterclass is AI-assisted. In this one, pick Claude Code or Codex, whichever you already use. Every build works with either."
        : "Every masterclass is AI-assisted. We use Claude Code for most of it, and Claude in Chrome and computer use when something needs clicking. Like a different AI? Bring it.",
    ],
    ...(gpu
      ? ([
          [
            "The muscle",
            "A GPU in the cloud",
            "The big training runs never touch your laptop. You rent a powerful machine by the hour, Claude turns it on, and Claude shuts it off when you're done.",
          ],
        ] as [string, string, string][])
      : []),
    [
      "Home base",
      "A computer that stays on",
      "Dr. Lee recommends a Mac mini or something like it. Your AI can keep working there while you're at lunch" + (gpu ? ", and the heavy lifting still happens in the cloud." : "."),
    ],
  ];
  return (
    <section id="setup" className="scroll-mt-[72px] bg-card py-20 md:py-28">
      <div className="wrap">
        <h2 className="display max-w-[17ch] text-4xl md:text-6xl">{gpu ? "Big builds don't belong on your laptop" : "Walk in ready to build"}</h2>
        <p className="mt-6 max-w-[60ch] text-lg text-mute md:text-xl">
          {gpu ? "So we won't put them there. Here's what you'll work with, and what to have ready before the first module." : "Here's what you'll work with, and what to have ready before the first module."}
        </p>
        <dl className="mt-12 border-b-2 border-ink">
          {parts.map(([k, t, d]) => (
            <div key={k} className="grid gap-x-8 gap-y-2 border-t-2 border-ink py-7 md:grid-cols-[170px_1fr_1.35fr]">
              <dt className="text-lg font-semibold text-accent">{k}</dt>
              <dd className="text-2xl font-bold">{t}</dd>
              <dd className="text-lg text-mute">{d}</dd>
            </div>
          ))}
        </dl>
        {gpu && (
          <div className="mt-14">
            <h3 className="text-2xl font-bold md:text-3xl">Pick your cloud</h3>
            <ul className="mt-6 grid gap-5 lg:grid-cols-3">
              {clouds.map(([n, tag, d, url]) => (
                <li key={n}>
                  <a href={url} target="_blank" rel="noreferrer" className="group flex h-full flex-col rounded-[24px] bg-paper p-7">
                    <span className="flex items-center justify-between gap-3 text-2xl font-bold group-hover:text-accent">
                      {n} <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden />
                    </span>
                    <span className="mt-1 font-semibold text-accent">{tag}</span>
                    <span className="mt-3 text-lg text-mute">{d}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-[70ch] text-mute">
              You open your own account and pay the cloud company directly for the hours you use. The first thing you&apos;ll learn is how to set a limit and make
              sure nothing is left running.
            </p>
          </div>
        )}
        {home && (
          <p className="mt-6 max-w-[70ch] text-mute">
            You&apos;ll want a paid Claude plan to follow along exactly. Not every masterclass trains a model, and each page tells you whether you&apos;ll need a GPU.
          </p>
        )}
      </div>
    </section>
  );
}
