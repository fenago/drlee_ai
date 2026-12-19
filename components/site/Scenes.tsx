import { ReactNode } from "react";
import { Check } from "lucide-react";
import { Idea, Peek } from "@/lib/ideas";

const Window = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="w-full max-w-[560px] lit overflow-hidden rounded-2xl bg-card text-ink shadow-[0_24px_60px_-20px_rgba(13,17,23,.45)]">
    <p className="flex items-center gap-2 border-b border-line px-5 py-3 text-sm font-semibold">
      <span className="h-2.5 w-2.5 rounded-full bg-line" />
      <span className="h-2.5 w-2.5 rounded-full bg-line" />
      <span className="ml-2">{title}</span>
    </p>
    {children}
  </div>
);

const Phone = ({ children }: { children: ReactNode }) => (
  <div className="lit w-[270px] overflow-hidden rounded-[36px] border-[7px] border-ink bg-card text-ink shadow-[0_24px_60px_-20px_rgba(13,17,23,.5)]">{children}</div>
);

const dots: [number, number, string, number][] = [
  [52, 58, "Nana", 13],
  [150, 30, "Cornbread", 10],
  [170, 92, "Aunt Ruth", 10],
  [62, 136, "Peach pie", 10],
];

const wave = [14, 26, 44, 30, 58, 72, 40, 64, 88, 52, 76, 94, 60, 82, 48, 70, 36, 54, 28, 18];

const drawn: Record<string, ReactNode> = {
  "graphrag": (
      <Window title="Nana's Kitchen">
        <div className="grid sm:grid-cols-[230px_1fr]">
          <svg viewBox="0 0 230 180" aria-hidden="true" className="hidden h-full w-full border-r border-line bg-paper sm:block">
            {dots.slice(1).map(([x, y]) => (
              <line key={x} x1="52" y1="58" x2={x} y2={y} stroke="#544AE9" strokeWidth="2" />
            ))}
            <line x1="170" y1="92" x2="62" y2="136" stroke="#544AE9" strokeWidth="2" strokeDasharray="4 4" />
            {dots.map(([x, y, n, r]) => (
              <g key={n}>
                <circle cx={x} cy={y} r={r} fill={n === "Cornbread" ? "#FF5CAD" : "#544AE9"} />
                <text x={x} y={y + r + 14} textAnchor="middle" fontSize="11" fontWeight="600" fill="#0D1117">
                  {n}
                </text>
              </g>
            ))}
          </svg>
          <div className="p-5">
            <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[15px] text-paper">How did she keep the cornbread from drying out?</p>
            <p className="mt-3 max-w-[95%] rounded-2xl rounded-bl-md bg-paper px-4 py-2.5 text-[15px]">She laid a damp towel over the pan for ten minutes. Aunt Ruth does it too.</p>
            <p className="mt-3 w-fit rounded-lg bg-rosa/25 px-3 py-1.5 text-sm font-semibold">From card 14, 1978</p>
          </div>
        </div>
      </Window>
  ),
  "agentic-systems": (
      <Window title="Shop inbox, 8:02 AM">
        <ul className="divide-y divide-line">
          {[
            ["Do you ship to Canada?", "Answered from your shipping page", 1],
            ["Order 2210 arrived cracked", "Replacement sent, label emailed", 1],
            ["Can I book the room for 40 people?", "Needs you: it's over the limit you set", 0],
          ].map(([q, a, done]) => (
            <li key={q as string} className="flex items-start gap-4 px-5 py-4">
              <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${done ? "lit bg-aqua" : "lit bg-rosa"}`}>{done ? <Check className="h-4 w-4" aria-hidden /> : <b>!</b>}</span>
              <span>
                <b className="block">{q}</b>
                <span className="text-[15px] text-mute">{a}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="bg-paper px-5 py-3 text-sm font-semibold">2 handled. 1 waiting on you.</p>
      </Window>
  ),
  "the-phone-that-sees-hears-and-remembers": (
      <Phone>
        <div className="px-5 pb-6 pt-7">
          <p className="text-sm font-semibold text-mute">Listening</p>
          <div className="mt-4 flex h-24 items-center gap-[5px]" aria-hidden="true">
            {wave.map((h, i) => (
              <span key={i} className="w-full rounded-full lit bg-iris" style={{ height: `${h}%` }} />
            ))}
          </div>
          <p className="display mt-5 text-[26px]">Northern cardinal</p>
          <p className="mt-2 text-[15px] text-mute">You&apos;ve heard this one 6 times. The first was by the back fence in March.</p>
          <p className="mt-5 rounded-xl bg-ink py-3 text-center text-sm font-semibold text-paper">Add to my bird list</p>
          <p className="mt-3 text-center text-sm font-medium">Works with no signal</p>
        </div>
      </Phone>
  ),
  "teach-it-by-example": (
      <Window title="Regulars to call this week">
        <ul className="space-y-5 p-5">
          {[
            ["Maya R.", 84, "No visit in 41 days"],
            ["The Ortiz family", 67, "Stopped booking Saturdays"],
            ["Dev P.", 22, "Same as always"],
          ].map(([n, v, w]) => (
            <li key={n as string}>
              <p className="flex justify-between font-semibold">
                {n} <span className="tabular-nums">{v}% likely to leave</span>
              </p>
              <p className="mt-2 h-3 overflow-hidden rounded-full bg-paper">
                <span className={`block h-full rounded-full ${(v as number) > 50 ? "lit bg-rosa" : "lit bg-iris"}`} style={{ width: `${v}%` }} />
              </p>
              <p className="mt-1.5 text-[15px] text-mute">{w}</p>
            </li>
          ))}
        </ul>
      </Window>
  ),
  "large-language-models": (
      <Window title="my-first-gpt">
        <div className="p-5">
          <svg viewBox="0 0 500 130" aria-hidden="true" className="w-full">
            <path d="M0 128H500M0 86H500M0 44H500" stroke="#D9DCE5" strokeWidth="1.5" />
            <path d="M0 8C40 60 70 78 120 88S220 104 300 110S430 117 500 119" fill="none" stroke="#FF5CAD" strokeWidth="5" strokeLinecap="round" />
            <circle cx="497" cy="119" r="7" fill="#FF5CAD" stroke="#fff" strokeWidth="3" />
          </svg>
          <p className="mt-1 flex justify-between text-sm font-medium text-mute">
            <span>First try: random letters</span>
            <span>Step 5,000: sentences</span>
          </p>
          <p className="mt-5 rounded-xl bg-paper px-4 py-3 text-[15px]">
            <b>You type:</b> The summer we moved
          </p>
          <p className="mt-2 rounded-xl bg-plum px-4 py-3 text-[15px] text-white">
            <b className="text-aqua">It writes:</b> to the lake house, my brother learned to whistle.
          </p>
        </div>
      </Window>
  ),
};

function PeekView({ peek }: { peek: Peek }) {
  if (peek.kind === "chat")
    return (
      <Window title={peek.title}>
        <div className="p-5">
          <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-paper">{peek.q}</p>
          <p className="mt-3 w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-paper px-4 py-2.5">{peek.a}</p>
          <p className="mt-3 w-fit rounded-lg bg-rosa/25 px-3 py-1.5 text-sm font-semibold">{peek.tag}</p>
        </div>
      </Window>
    );
  if (peek.kind === "list")
    return (
      <Window title={peek.title}>
        <ul className="divide-y divide-line">
          {peek.rows.map(([h, d, ok]) => (
            <li key={h} className="flex items-start gap-4 px-5 py-4">
              <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${ok ? "lit bg-aqua" : "lit bg-rosa"}`}>{ok ? <Check className="h-4 w-4" aria-hidden /> : <b>!</b>}</span>
              <span>
                <b className="block">{h}</b>
                <span className="text-[15px] text-mute">{d}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="bg-paper px-5 py-3 text-sm font-semibold">{peek.foot}</p>
      </Window>
    );
  return (
    <Window title={peek.title}>
      <ul className="space-y-5 p-5">
        {peek.rows.map(([h, d, v], i) => (
          <li key={h}>
            <p className="flex flex-wrap justify-between gap-x-4 font-semibold">
              {h} <span className="text-[15px] font-medium text-mute">{d}</span>
            </p>
            <p className="mt-2 h-3 overflow-hidden rounded-full bg-paper">
              <span className={`block h-full rounded-full ${i ? "lit bg-iris" : "lit bg-rosa"}`} style={{ width: `${v}%` }} />
            </p>
          </li>
        ))}
      </ul>
      <p className="bg-paper px-5 py-3 text-sm font-semibold">{peek.foot}</p>
    </Window>
  );
}

export default function Scene({ idea }: { idea: Idea }) {
  return <>{drawn[idea.slug] ?? (idea.peek && <PeekView peek={idea.peek} />)}</>;
}
