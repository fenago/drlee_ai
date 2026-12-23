"use client";

import { useState } from "react";
import Link from "next/link";
import { getClass } from "@/lib/catalog";
import Chips from "./Chips";

const samples = ["agentic-systems", "the-10x-developer", "get-traffic-to-your-app", "private-ai-lab", "vibe-marketing", "graphrag", "large-language-models"].map((s) => getClass(s)!);

/** The same three steps, shown with the real chapters of whichever class you pick. */
export default function HowItWorks() {
  const [id, setId] = useState(samples[0].id);
  const c = samples.find((x) => x.id === id)!;
  return (
    <section id="how" className="scroll-mt-[72px] bg-card py-20 md:py-28">
      <div className="wrap">
        <h2 className="display text-4xl md:text-6xl">
          <span className="inline-block">Understand it.</span> <span className="inline-block">Build it.</span> <span className="inline-block">Make it yours.</span>
        </h2>
        <p className="mb-7 mt-6 max-w-[56ch] text-lg text-mute md:text-xl">Every module works this way. Here&apos;s a peek inside seven of our masterclasses. Pick one to see its first four modules.</p>
        <Chips items={samples.map((x) => ({ id: x.id, name: x.name }))} active={id} onPick={setId} label="Pick a masterclass" tone="paper" />
        <div key={id} className="scene-in">
          <ol className="mt-10">
            {c.chapters.slice(0, 4).map((h, i) => (
              <li key={h.title} className="grid gap-x-8 gap-y-2 border-t-2 border-ink py-6 md:grid-cols-[3rem_1fr_1.15fr_1.15fr]">
                <span className="display text-3xl text-accent">{i + 1}</span>
                <h3 className="text-xl font-bold">{h.title}</h3>
                <p className="text-[17px] leading-relaxed text-mute">
                  <b className="mb-1 block text-ink">You learn</b>
                  {h.theory}
                </p>
                <p className="text-[17px] leading-relaxed text-ink">
                  <b className="mb-1 block text-accent">You build</b>
                  {h.build}
                </p>
              </li>
            ))}
          </ol>
          <div className="rounded-[28px] lit bg-aqua p-7 md:p-10">
            <p className="display text-2xl !leading-[1.2] md:text-4xl">Then you do it again on your own project.{c.own ? ` Bring ${c.own}.` : ""}</p>
            <Link href={`/courses/${c.slug}`} className="btn-ink mt-6">
              See all {c.chapters.length} modules
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
