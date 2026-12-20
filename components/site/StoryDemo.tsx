"use client";

import { CatalogClass } from "@/lib/catalog";
import Answer from "./Answer";
import Sculpture from "./Sculpture";
import { useAutoplay } from "./useAutoplay";

const stages = ["Module 1", "Halfway", "Capstone"];
const formed = [0.06, 0.45, 1];
const beats = [2800, 4200, 6500];

/** The masterclass's own picture, and one question asked at three points along the way. */
export default function StoryDemo({ c }: { c: Pick<CatalogClass, "id" | "track" | "slug"> & { story: NonNullable<CatalogClass["story"]> } }) {
  const { box, step: at, playing, toggle, pick } = useAutoplay<HTMLDivElement>(3, beats);
  return (
    <div ref={box}>
      <Sculpture id={c.id} track={c.track} slug={c.slug} grow={formed[at]} className="block h-[270px] w-full sm:h-[380px] lg:h-[410px]" />
      <div role="group" aria-label="How far into the masterclass" className="mt-3 grid grid-cols-3 gap-2">
        {stages.map((d, i) => (
          <button
            key={d}
            type="button"
            aria-pressed={i === at}
            data-track="demo_step"
            data-what={`${c.slug}: ${d}`}
            onClick={() => pick(i)}
            className={`min-h-[44px] rounded-xl px-3 py-2 text-[15px] font-semibold transition-colors ${i === at ? "bg-white text-[#0B0E17]" : "bg-white/10 text-white hover:bg-white/20"}`}
          >
            {d}
          </button>
        ))}
      </div>
      <p className="mt-5 text-white/70">You ask: &ldquo;{c.story.q}&rdquo;</p>
      <Answer small all={c.story.a} at={at} playing={playing} onToggle={toggle} />
    </div>
  );
}
