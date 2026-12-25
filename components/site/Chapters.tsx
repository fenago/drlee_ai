"use client";

import { Fragment, useState } from "react";
import { BookOpen, ChevronDown, Hammer } from "lucide-react";
import { CatalogClass } from "@/lib/catalog";

function Halves({ h, className = "" }: { h: CatalogClass["chapters"][number]; className?: string }) {
  return (
    <div className={`grid gap-3 md:grid-cols-2 ${className}`}>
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
  );
}

/** Module list you can open one at a time or all at once. Each module is a theory half and a build half. */
export default function Chapters({ chapters, parts, start }: { chapters: CatalogClass["chapters"]; parts?: CatalogClass["parts"]; start?: CatalogClass["start"] }) {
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
      {start && (
        <div className="mb-10 rounded-2xl border-2 border-accent bg-card p-5 md:p-6">
          <p className="font-semibold text-accent">Before Module 1</p>
          <h3 className="mt-1 text-2xl font-bold leading-tight text-ink">{start.title}</h3>
          <div className="mt-4">
            <Halves h={start} />
          </div>
        </div>
      )}
      <ol className="space-y-3">
        {chapters.map((h, i) => {
          const on = open.includes(i);
          const part = parts?.find((x) => x.from === i + 1);
          const Title = parts ? "h4" : "h3";
          return (
            <Fragment key={h.title}>
              {part && (
                <li className="list-none pb-1 pt-8 first:pt-0">
                  <h3 className="text-2xl font-bold leading-tight text-ink">{part.name}</h3>
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold text-accent">{part.team}</span>
                    {part.command && <code className="rounded-md bg-ink px-2 py-0.5 text-[15px] text-paper">{part.command}</code>}
                  </p>
                  <p className="mt-1.5 max-w-[62ch] text-mute">{part.does}</p>
                </li>
              )}
              <li className={`rounded-2xl border bg-card transition-colors ${on ? "border-accent" : "border-line hover:border-accent"}`}>
                <Title>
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
                </Title>
                <div id={`ch-${i}`} hidden={!on} className="px-5 pb-5 md:px-6 md:pb-6">
                  <Halves h={h} className="md:ml-11" />
                </div>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
