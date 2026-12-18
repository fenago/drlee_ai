"use client";

import { CSSProperties } from "react";
import Link from "next/link";
import { BookOpen, Clock } from "lucide-react";
import { CatalogClass, levelLabel, listLink, money } from "@/lib/catalog";
import { useTheme } from "@/components/ThemeProvider";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import Cover, { trackColor } from "./Cover";

export default function ClassCard({ c }: { c: CatalogClass }) {
  const { theme } = useTheme();
  const dark = theme === "dark";
  return (
    <SpotlightCard
      theme={dark ? "dark" : "light"}
      spotlightColor={trackColor(c.track)}
      spotlightSize={320}
      intensity={dark ? 0.35 : 0.5}
      borderGlow={1}
      proximity={0}
      style={{ "--spotlight-card-border": dark ? "rgba(255,255,255,.1)" : "#e2e8f0" } as CSSProperties}
      className="group h-full bg-white dark:bg-slate-800/50 transition-shadow hover:shadow-xl hover:shadow-blue-500/10"
    >
      <article className="flex h-full flex-col">
        <div className="relative overflow-hidden">
          <Cover c={c} className="block aspect-[16/9] w-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="mb-3 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-slate-900/5 px-2.5 py-1 text-slate-700 dark:bg-white/10 dark:text-white/80">{levelLabel[c.level]}</span>
            {c.status === "soon" && <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-800 dark:text-amber-300">Coming soon</span>}
          </p>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            <Link href={`/courses/${c.slug}`} className="after:absolute after:inset-0 after:content-['']">
              {c.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm font-medium text-blue-600 dark:text-blue-400">{c.subtitle}</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-white/65">
            <span className="font-semibold text-slate-900 dark:text-white">You leave with </span>
            {c.leaveWith.charAt(0).toLowerCase() + c.leaveWith.slice(1)}
          </p>
          <div className="mt-auto flex items-center gap-4 pb-5 pt-5 text-xs text-slate-500 dark:text-white/55">
            {c.hours && (
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" aria-hidden /> {c.hours}h
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" aria-hidden /> {c.chapters.length} chapters
            </span>
          </div>
          {c.price ? (
            <>
              <dl className="mb-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-slate-100 dark:bg-slate-700/50 p-2">
                  <dt className="text-[11px] text-slate-500 dark:text-white/55">Self-paced</dt>
                  <dd className="text-sm font-bold text-slate-900 dark:text-white">{money(c.price.selfPaced)}</dd>
                </div>
                <div className="rounded-lg border border-blue-500/25 bg-blue-500/10 p-2">
                  <dt className="text-[11px] text-blue-700 dark:text-blue-300">Cohort</dt>
                  <dd className="text-sm font-bold text-blue-700 dark:text-blue-300">{money(c.price.cohort)}</dd>
                </div>
                <div className="rounded-lg bg-amber-500/10 p-2">
                  <dt className="text-[11px] text-amber-700 dark:text-amber-400">Founder</dt>
                  <dd className="text-sm font-bold text-amber-700 dark:text-amber-400">{money(c.price.founder)}</dd>
                </div>
              </dl>
              <span aria-hidden className="block rounded-xl bg-slate-900 dark:bg-white py-3 text-center text-sm font-semibold text-white dark:text-slate-900">
                View Masterclass
              </span>
            </>
          ) : (
            <a
              href={listLink(c.name)}
              className="relative z-[2] block rounded-xl border border-slate-300 dark:border-white/20 py-3 text-center text-sm font-semibold text-slate-900 dark:text-white hover:border-blue-500 transition-colors"
            >
              Save me a spot
            </a>
          )}
        </div>
      </article>
    </SpotlightCard>
  );
}
