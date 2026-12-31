"use client";

import { useState } from "react";
import { samples } from "@/lib/consulting";

/** The one-page audit, for a few made-up businesses, so people can see what they'd get. */
export default function SampleAudit() {
  const [id, setId] = useState(samples[0].id);
  const s = samples.find((x) => x.id === id)!;
  return (
    <div>
      <div role="group" aria-label="Pick a business to see its sample audit" className="flex flex-wrap gap-2">
        {samples.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === id}
            onClick={() => setId(x.id)}
            className={`min-h-[44px] rounded-full px-4 text-[15px] font-semibold transition-colors ${x.id === id ? "bg-aqua text-[#04121B]" : "bg-white/10 text-white hover:bg-white/20"}`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <article aria-live="polite" className="lit mt-4 rounded-[28px] bg-card p-6 sm:p-8">
        <div key={s.id} className="scene-in">
          <p className="text-sm font-semibold text-mute">Sample audit. This business is made up.</p>
          <h2 className="mt-1 text-2xl font-bold leading-tight">{s.business}</h2>
          <ol className="mt-5">
            {s.findings.map((f, i) => (
              <li key={f.what} className="border-t-2 border-ink py-4 last:pb-0">
                <h3 className="text-lg font-bold leading-snug">
                  {i + 1}. {f.what}
                  {i === 0 && <span className="ml-2 inline-block whitespace-nowrap rounded-full bg-aqua px-2.5 py-0.5 align-middle text-xs font-bold">Start here</span>}
                </h3>
                <p className="mt-1">
                  {f.proof} <span className="whitespace-nowrap font-semibold text-accent">{f.source}.</span>
                </p>
                <p className="mt-1.5 text-mute"><b className="font-semibold text-ink">What we&apos;d do:</b> {f.help}</p>
              </li>
            ))}
          </ol>
        </div>
      </article>
    </div>
  );
}
