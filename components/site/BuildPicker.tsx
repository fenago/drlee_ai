"use client";

import { useState } from "react";
import Link from "next/link";

export interface Goal {
  label: string;
  slug: string;
  name: string;
  leaveWith: string;
  first: string;
  open: boolean;
  level: string;
}

// The landing page's front door: say what you want, see the class that gets you there.
export default function BuildPicker({ goals }: { goals: Goal[] }) {
  const [i, setI] = useState(0);
  const g = goals[i];
  return (
    <div id="start" className="scroll-mt-28 rounded-[28px] bg-panel p-6 sm:p-8">
      <h2 className="h-md text-hi">I want to build</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {goals.map((x, n) => (
          <button
            key={x.slug}
            type="button"
            aria-pressed={n === i}
            onClick={() => setI(n)}
            className={`min-h-[44px] rounded-full border px-4 py-2 text-left text-[15px] font-medium transition-colors ${
              n === i ? "border-cyan bg-cyan text-ink" : "border-rule text-mid hover:border-act"
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-6 border-t border-rule pt-6 sm:min-h-[250px]">
        <p className="text-sm font-medium text-low">
          {g.level} · {g.open ? "Open now" : "Coming soon"}
        </p>
        <p className="h-md mt-1 text-hi">{g.name}</p>
        <p className="mt-3 text-mid">
          <span className="font-semibold text-heart">You leave with </span>
          {g.leaveWith.charAt(0).toLowerCase() + g.leaveWith.slice(1)}
        </p>
        <p className="mt-3 text-mid">
          <span className="font-semibold text-act">First thing you do: </span>
          {g.first.charAt(0).toLowerCase() + g.first.slice(1)}.
        </p>
        <Link href={`/courses/${g.slug}`} className="pill pill-go mt-5">
          See the class
        </Link>
      </div>
    </div>
  );
}
