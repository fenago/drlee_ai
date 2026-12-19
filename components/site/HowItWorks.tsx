"use client";

import { useState } from "react";
import Link from "next/link";
import { getClass } from "@/lib/catalog";
import Chips from "./Chips";

const samples = ["agentic-systems", "the-10x-developer", "private-ai-lab", "vibe-marketing", "graphrag", "large-language-models"].map((s) => getClass(s)!);

/** The same three steps, shown with the real chapters of whichever class you pick. */
export default function HowItWorks() {
  const [id, setId] = useState(samples[0].id);
  const c = samples.find((x) => x.id === id)!;
  return (
    <section id="how" className="scroll-mt-[72px] bg-white py-20 md:py-28">
      <div className="wrap">
        <h2 className="display text-4xl md:text-6xl">
          <span className="inline-block">Learn a little.</span> <span className="inline-block">Build it.</span> <span className="inline-block">Make it yours.</span>
        </h2>
        <p className="mb-7 mt-6 max-w-[56ch] text-lg text-mute md:text-xl">Every class works this way, and every class is different. Pick one and see how it starts.</p>
        <Chips items={samples.map((x) => ({ id: x.id, name: x.name }))} active={id} onPick={setId} label="Pick a class" tone="paper" />
        <div key={id} className="scene-in">
          <ol className="mt-10">
            {c.chapters.slice(0, 4).map((h, i) => (
              <li key={h.title} className="grid gap-x-8 gap-y-2 border-t-2 border-ink py-6 md:grid-cols-[3rem_1.1fr_1fr_1fr]">
                <span className="display text-3xl text-iris">{i + 1}</span>
                <h3 className="text-xl font-bold">{h.title}</h3>
                <p className="text-mute">
                  <b className="block text-ink">You learn</b>
                  {h.theory}
                </p>
                <p className="text-mute">
                  <b className="block text-ink">You build</b>
                  {h.build}
                </p>
              </li>
            ))}
          </ol>
          <div className="rounded-[28px] bg-aqua p-7 md:p-10">
            <p className="display text-2xl !leading-[1.2] md:text-4xl">Then you do it again with your own thing.{c.own ? ` For this class, bring ${c.own}.` : ""}</p>
            <Link href={`/courses/${c.slug}`} className="btn-ink mt-6">
              See all {c.chapters.length} chapters
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
