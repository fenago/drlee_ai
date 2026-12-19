"use client";

import { useState } from "react";
import { CatalogClass } from "@/lib/catalog";
import Sculpture from "./Sculpture";

const stages = ["Module 1", "Halfway", "Capstone"];
const formed = [0.06, 0.45, 1];

/** One question, asked at three points in the masterclass. Every page gets its own. */
export default function StoryDemo({ slug, story }: { slug: string; story: NonNullable<CatalogClass["story"]> }) {
  const [at, setAt] = useState(2);
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[7fr_5fr]">
      <Sculpture slug={slug} grow={formed[at]} className="block h-[260px] w-full sm:h-[400px] lg:h-[520px]" />
      <div>
        <p className="text-lg text-white/70">The same question, every time:</p>
        <p className="mt-1 text-xl font-semibold text-white">&ldquo;{story.q}&rdquo;</p>
        <div role="group" aria-label="How far into the masterclass" className="mt-7 grid grid-cols-3 gap-2">
          {stages.map((d, i) => (
            <button
              key={d}
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className={`min-h-[44px] rounded-xl px-3 py-2 text-[15px] font-semibold transition-colors ${i === at ? "bg-white text-[#0B0E17]" : "bg-white/10 text-white hover:bg-white/20"}`}
            >
              {d}
            </button>
          ))}
        </div>
        <p key={at} aria-live="polite" className="scene-in mt-6 min-h-[170px] text-[26px] font-semibold leading-snug text-white md:text-[30px]">
          {story.a[at]}
        </p>
        <p className="text-sm text-white/60">Example answers</p>
      </div>
    </div>
  );
}
