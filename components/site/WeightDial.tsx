"use client";

import { useEffect, useRef, useState } from "react";

// The house from Chapters 2 and 3: 1,600 square feet, sold for $169,000. Both numbers are in thousands.
const INPUT = 1.6;
const TARGET = 169;
const ALPHA = 0.1;
const START = 40;
const MAX = 200;
const money = (k: number) => `$${Math.round(k * 1000).toLocaleString("en-US")}`;

/** One neuron with one weight. Turn it by hand, or let gradient descent turn it. */
export default function WeightDial() {
  const [weight, setWeight] = useState(START);
  const [steps, setSteps] = useState(0);
  const [learning, setLearning] = useState(false);
  const w = useRef(START);

  const put = (v: number) => {
    w.current = v;
    setWeight(v);
  };

  useEffect(() => {
    if (!learning) return;
    let n = 0;
    const timer = setInterval(() => {
      const delta = w.current * INPUT - TARGET;
      if (Math.abs(delta) < 0.05) return setLearning(false);
      put(w.current - ALPHA * delta * INPUT);
      setSteps(++n);
    }, 260);
    return () => clearInterval(timer);
  }, [learning]);

  const prediction = weight * INPUT;
  const delta = prediction - TARGET;
  const there = Math.abs(delta) < 0.5;
  const learn = () => {
    if (there) put(START);
    setSteps(0);
    setLearning(true);
  };

  return (
    <div className="rounded-3xl border border-line bg-card p-6 md:p-8">
      <div className="grid items-center gap-8 sm:grid-cols-[180px_1fr]">
        <svg viewBox="0 0 120 120" aria-hidden className="mx-auto w-[160px] sm:w-full">
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1="60" y1="7" x2="60" y2="14" transform={`rotate(${-135 + i * 27} 60 60)`} strokeWidth="2.5" strokeLinecap="round" className="stroke-[#F28C28]" />
          ))}
          <circle cx="60" cy="60" r="40" fill="#FFF4E6" stroke="#F28C28" strokeWidth="4" />
          <line x1="60" y1="56" x2="60" y2="28" stroke="#E0701A" strokeWidth="6" strokeLinecap="round" transform={`rotate(${-135 + (weight / MAX) * 270} 60 60)`} />
        </svg>
        <div>
          <label htmlFor="weight" className="flex items-baseline justify-between gap-4 font-semibold">
            Weight <span className="text-2xl font-bold">{weight.toFixed(1)}</span>
          </label>
          <input
            id="weight"
            type="range"
            min={0}
            max={MAX}
            step={0.5}
            value={weight}
            onChange={(e) => {
              setLearning(false);
              setSteps(0);
              put(Number(e.target.value));
            }}
            className="mt-3 h-8 w-full cursor-pointer accent-[#E0701A]"
          />
          <p className="mt-1 text-mute">Dollars for each square foot</p>
        </div>
      </div>

      <dl className="mt-7 space-y-4">
        {(
          [
            ["Prediction", prediction, "bg-iris"],
            ["Sold for", TARGET, "bg-[#1E8A5B]"],
          ] as const
        ).map(([name, v, color]) => (
          <div key={name}>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-mute">{name}</dt>
              <dd className="text-lg font-bold">{money(v)}</dd>
            </div>
            <div aria-hidden className="mt-1.5 h-3 overflow-hidden rounded-full bg-line">
              <div className={`h-full rounded-full ${color}`} style={{ width: `${(v / (MAX * INPUT)) * 100}%` }} />
            </div>
          </div>
        ))}
      </dl>

      <p className="mt-6 min-h-[3.5rem] text-lg font-semibold" aria-live={learning ? "off" : "polite"}>
        {there && !learning
          ? steps
            ? `The network found the weight by itself in ${steps} steps.`
            : "You found it. You just trained a neuron by hand."
          : `The prediction is ${money(Math.abs(delta))} too ${delta > 0 ? "high" : "low"}.${learning ? ` Step ${steps}.` : ""}`}
      </p>
      <button type="button" onClick={learn} disabled={learning} className="btn-ink mt-3 w-full disabled:opacity-60 sm:w-auto">
        {learning ? "Learning..." : there ? "Start over and let it learn" : "Let it learn by itself"}
      </button>
    </div>
  );
}
