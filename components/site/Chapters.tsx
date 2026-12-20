"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, Hammer } from "lucide-react";
import { CatalogClass } from "@/lib/catalog";

/** Module list you can open one at a time or all at once. Each module is a theory half and a build half. */
export default function Chapters({ chapters }: { chapters: CatalogClass["chapters"] }) {
  const [open, setOpen] = useState<number[]>([0]);
  const all = open.length === chapters.length;
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="display text-3xl md:text-4xl">What&apos;s inside</h2>
          <p className="mt-2 text-mute">{chapters.length} modules. Every one ends with something you built.</p>
        </div>
        <button type="button" data-track={all ? undefined : "open_module"} data-what="All of them" onClick={() => setOpen(all ? [] : chapters.map((_, i) => i))} className="min-h-[44px] font-medium text-accent hover:underline">
          {all ? "Close all" : "Open all"}
        </button>
      </div>
      <ol className="space-y-3">
        {chapters.map((h, i) => {
          const on = open.includes(i);
          return (
            <li key={h.title} className={`rounded-2xl border bg-card transition-colors ${on ? "border-accent" : "border-line hover:border-accent"}`}>
              <h3>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`ch-${i}`}
                  data-track={on ? undefined : "open_module"}
                  data-what={h.title}
                  onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}
                  className="flex min-h-[64px] w-full items-center gap-4 px-5 py-4 text-left md:px-6"
                >
                  <span className="w-7 shrink-0 text-lg font-bold tabular-nums text-accent">{i + 1}</span>
                  <span className="flex-1 text-lg font-semibold text-ink">{h.title}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-mute transition-transform ${on ? "rotate-180" : ""}`} aria-hidden />
                </button>
              </h3>
              <div id={`ch-${i}`} hidden={!on} className="px-5 pb-5 md:px-6 md:pb-6">
                <div className="grid gap-3 md:ml-11 md:grid-cols-2">
                  <div className="rounded-xl bg-lilac/50 dark:bg-lilac/15 p-4">
                    <p className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-accent">
                      <BookOpen className="h-4 w-4" aria-hidden /> You learn
                    </p>
                    <p className="text-ink">{h.theory}</p>
                  </div>
                  <div className="rounded-xl bg-aqua/35 dark:bg-aqua/15 p-4">
                    <p className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-ink">
                      <Hammer className="h-4 w-4" aria-hidden /> You build
                    </p>
                    <p className="text-ink">{h.build}</p>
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
