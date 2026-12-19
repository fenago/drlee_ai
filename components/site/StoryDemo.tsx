"use client";

import { CatalogClass } from "@/lib/catalog";
import Answer from "./Answer";
import Sculpture from "./Sculpture";
import { useAutoplay } from "./useAutoplay";

const stages = ["Module 1", "Halfway", "Capstone"];
const formed = [0.06, 0.45, 1];

/** One question, asked at three points in the masterclass. Every page gets its own. */
export default function StoryDemo({ slug, story }: { slug: string; story: NonNullable<CatalogClass["story"]> }) {
  const { box, step: at, playing, toggle, pick } = useAutoplay<HTMLDivElement>(3);
  return (
    <div ref={box} className="grid items-center gap-8 lg:grid-cols-[7fr_5fr]">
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
              onClick={() => pick(i)}
              className={`min-h-[44px] rounded-xl px-3 py-2 text-[15px] font-semibold transition-colors ${i === at ? "bg-white text-[#0B0E17]" : "bg-white/10 text-white hover:bg-white/20"}`}
            >
              {d}
            </button>
          ))}
        </div>
        <Answer all={story.a} at={at} playing={playing} onToggle={toggle} />
      </div>
    </div>
  );
}
