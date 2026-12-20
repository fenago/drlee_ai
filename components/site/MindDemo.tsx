"use client";

import Answer from "./Answer";
import Brain from "./Brain";
import { useAutoplay } from "./useAutoplay";

const days = ["Day 1", "Day 30", "Day 365"];
const beats = [3600, 4200, 5600];
const awake = [0.07, 0.42, 1];
const apps: { name: string; q: string; a: [string, string, string] }[] = [
  {
    name: "A coach",
    q: "What should I do today?",
    a: [
      "Here's a beginner plan. Run two miles.",
      "You skip Mondays, so I moved your long run to Wednesday. Easy three today.",
      "You slept badly and your knee hates the cold. Swim today. That's what got you to the starting line last winter.",
    ],
  },
  {
    name: "A tutor",
    q: "Can you help me with fractions?",
    a: [
      "Sure! A fraction is part of a whole.",
      "You get it faster with money. A pizza costs $12 and you're paying for a quarter. How much?",
      "It isn't the fractions. It's the dividing underneath them. Ten minutes on that, and these will feel easy.",
    ],
  },
  {
    name: "A sales tool",
    q: "Who should I call first?",
    a: [
      "Here's your list, in alphabetical order.",
      "Start with Dana. She answers on Fridays.",
      "Marcus, before noon. He's gone quiet the same way Dana did last spring, and one call is what kept her.",
    ],
  },
  {
    name: "A restaurant",
    q: "What should I order this week?",
    a: [
      "Same as last week?",
      "Less salmon. It's supposed to rain Thursday, and your regulars don't order fish in the rain.",
      "Double the short rib. The school play lets out Friday at 8. Last year you ran out by 9.",
    ],
  },
];

/** Same app, same question, a year apart. The whole idea of The Making of a Mind in one picture. */
export default function MindDemo({ top = false }: { top?: boolean }) {
  const { box, step, playing, toggle, pick } = useAutoplay<HTMLDivElement>(apps.length * 3, beats);
  const app = Math.floor(step / 3);
  const day = step % 3;
  const x = apps[app];
  const pill = (on: boolean) => `min-h-[44px] rounded-xl px-4 py-2 text-[15px] font-semibold transition-colors ${on ? "bg-white text-[#0B0E17]" : "bg-white/10 text-white hover:bg-white/20"}`;
  return (
    <div ref={box} className={top ? "" : "grid items-center gap-8 lg:grid-cols-[7fr_5fr]"}>
      <Brain grow={awake[day]} className={top ? "block h-[290px] w-full sm:h-[400px] lg:h-[400px]" : "-my-4 block h-[320px] w-full sm:h-[440px] lg:h-[600px]"} />
      <div>
        <div role="group" aria-label="Pick an app" className="flex flex-wrap gap-2">
          {apps.map((a, i) => (
            <button key={a.name} type="button" data-track="demo_step" data-what={`Mind: ${a.name}`} aria-pressed={i === app} onClick={() => pick(i * 3 + day)} className={pill(i === app)}>
              {a.name}
            </button>
          ))}
        </div>
        {top ? (
          <p className="mt-4 text-white/70">You ask: &ldquo;{x.q}&rdquo;</p>
        ) : (
          <>
            <p className="mt-8 text-lg text-white/70">The same question, every time:</p>
            <p className="mt-1 text-xl font-semibold text-white">&ldquo;{x.q}&rdquo;</p>
          </>
        )}
        <div role="group" aria-label="How long people have used it" className={`${top ? "mt-3" : "mt-7"} grid grid-cols-3 gap-2`}>
          {days.map((d, i) => (
            <button key={d} type="button" data-track="demo_step" data-what={`Mind: ${d}`} aria-pressed={i === day} onClick={() => pick(app * 3 + i)} className={pill(i === day)}>
              {d}
            </button>
          ))}
        </div>
        <Answer small={top} all={apps.flatMap((a) => a.a)} at={step} playing={playing} onToggle={toggle} />
      </div>
    </div>
  );
}
