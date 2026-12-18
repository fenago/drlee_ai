"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, Hammer } from "lucide-react";
import { CatalogClass } from "@/lib/catalog";

/** Chapter list you can open one at a time or all at once. Each chapter is a theory half and a build half. */
export default function Chapters({ chapters }: { chapters: CatalogClass["chapters"] }) {
  const [open, setOpen] = useState<number[]>([0]);
  const all = open.length === chapters.length;
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">What&apos;s Inside</h2>
          <p className="mt-2 text-slate-600 dark:text-white/65">{chapters.length} chapters. A little theory, then you build.</p>
        </div>
        <button type="button" onClick={() => setOpen(all ? [] : chapters.map((_, i) => i))} className="min-h-[44px] font-medium text-blue-600 hover:underline dark:text-blue-400">
          {all ? "Close all" : "Open all"}
        </button>
      </div>
      <ol className="space-y-3">
        {chapters.map((h, i) => {
          const on = open.includes(i);
          return (
            <li key={h.title} className={`rounded-2xl border bg-white transition-colors dark:bg-slate-800/50 ${on ? "border-blue-500/50" : "border-slate-200 hover:border-blue-500/40 dark:border-white/10"}`}>
              <h3>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`ch-${i}`}
                  onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}
                  className="flex min-h-[64px] w-full items-center gap-4 px-5 py-4 text-left md:px-6"
                >
                  <span className="w-7 shrink-0 text-lg font-bold tabular-nums text-blue-600 dark:text-blue-400">{i + 1}</span>
                  <span className="flex-1 text-lg font-semibold text-slate-900 dark:text-white">{h.title}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-slate-500 transition-transform dark:text-white/55 ${on ? "rotate-180" : ""}`} aria-hidden />
                </button>
              </h3>
              <div id={`ch-${i}`} hidden={!on} className="px-5 pb-5 md:px-6 md:pb-6">
                <div className="grid gap-3 md:ml-11 md:grid-cols-2">
                  <div className="rounded-xl bg-blue-500/10 p-4">
                    <p className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-300">
                      <BookOpen className="h-4 w-4" aria-hidden /> Theory
                    </p>
                    <p className="text-slate-700 dark:text-white/80">{h.theory}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-500/10 p-4">
                    <p className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                      <Hammer className="h-4 w-4" aria-hidden /> Build
                    </p>
                    <p className="text-slate-700 dark:text-white/80">{h.build}</p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
