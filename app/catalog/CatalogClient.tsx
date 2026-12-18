"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { CatalogClass, Level, classes, levelLabel, openClasses, tracks } from "@/lib/catalog";
import Heading from "@/components/site/Heading";
import Chips from "@/components/site/Chips";
import Cover from "@/components/site/Cover";
import ClassCard from "@/components/site/ClassCard";

const kinds = [
  { id: "all", name: "Everything", count: classes.length },
  { id: "open", name: "Open now", count: openClasses.length },
  ...(["start", "vibe", "deep"] as Level[]).map((l) => ({ id: l as string, name: levelLabel[l], count: classes.filter((c) => c.level === l).length })),
];

// The signature class gets the whole row.
function Feature({ c }: { c: CatalogClass }) {
  return (
    <div className="grid overflow-hidden rounded-3xl border border-violet-500/40 bg-white dark:bg-slate-900 md:grid-cols-2">
      <Cover c={c} className="block h-full min-h-[220px] w-full" />
      <div className="p-7 md:p-9">
        <p className="mb-3 inline-block rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300">Coming soon</p>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">{c.name}</h3>
        <p className="mt-2 font-medium text-blue-600 dark:text-blue-400">{c.subtitle}</p>
        <p className="mt-4 leading-relaxed text-slate-600 dark:text-white/70">{c.leaveWith}</p>
        <Link href={`/courses/${c.slug}`} className="mt-6 inline-flex rounded-full bg-slate-900 px-6 py-3 font-semibold text-white dark:bg-white dark:text-slate-900">
          See all {c.chapters.length} chapters
        </Link>
      </div>
    </div>
  );
}

// Words people type that the class pages don't use.
const alias: Record<string, string> = {
  scale: "swarm swarms agensh many agents",
  multi: "swarm team crew",
  app: "mobile iphone android expo ios",
  gemma: "mobile iphone android offline local",
  senses: "mobile camera",
  rag: "search documents pdf",
  graphrag: "rag knowledge graph",
  lab: "local private chatgpt",
  ml: "machine learning beginner grokking",
  dl: "deep learning neural network grokking",
  cc101: "beginner intro vibe coding",
  claude101: "beginner intro executive",
  copilot101: "beginner intro executive microsoft office",
  image: "diffusion midjourney pictures",
  custom: "fine-tune fine tuning lora",
  finetune: "fine-tune fine tuning lora",
};

/** Every word typed has to show up somewhere in the class. */
const hits = (q: string, text: string) => {
  const low = text.toLowerCase();
  return q.split(/\s+/).every((w) => low.includes(w));
};

export default function CatalogClient() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const q = query.trim().toLowerCase();

  const found = useMemo(
    () =>
      classes.filter(
        (c) =>
          (kind === "all" || (kind === "open" ? c.status === "open" : c.level === kind)) &&
          hits(q, [c.name, c.subtitle, c.leaveWith, c.formerly ?? "", alias[c.id] ?? "", ...c.chapters.flatMap((h) => [h.title, h.theory, h.build])].join(" "))
      ),
    [q, kind]
  );
  const groups = tracks.map((t) => ({ t, list: found.filter((c) => c.track === t.id) })).filter((g) => g.list.length);

  return (
    <section className="relative min-h-screen bg-slate-50 pb-24 pt-32 dark:bg-slate-950 md:pt-36">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-[420px] w-[420px] rounded-full bg-blue-600/15 blur-3xl" />
        <div className="absolute -top-32 right-1/4 h-[420px] w-[420px] rounded-full bg-emerald-500/10 blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <Heading as="h1" pill="The Full Masterclass Catalog" title={`${classes.length} Masterclasses.`} accent="One Project That's Yours.">
          Every chapter has a little theory and something to build. We do one sample together, then you do it again on your own idea.
        </Heading>

        <div className="mx-auto mb-6 max-w-xl">
          <label className="relative block">
            <span className="sr-only">Search masterclasses</span>
            <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 dark:text-white/50" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What do you want to build?"
              className="h-14 w-full rounded-full border border-slate-300 bg-white pl-14 pr-6 text-base text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/20 dark:border-white/15 dark:bg-slate-900 dark:text-white dark:placeholder:text-white/50"
            />
          </label>
        </div>
        <Chips items={kinds} active={kind} onPick={setKind} id="catalog-chip" label="Filter classes" />

        <p role="status" className="sr-only">
          {found.length} masterclasses shown
        </p>

        <div className="mt-14 grid gap-12 lg:grid-cols-[210px_1fr]">
          <nav aria-label="Topics" className="hidden lg:block">
            <ul className="sticky top-28 space-y-1 border-l border-slate-200 dark:border-white/10">
              {groups.map(({ t, list }) => (
                <li key={t.id}>
                  <a
                    href={`#${t.id}`}
                    className="-ml-px flex justify-between gap-3 border-l-2 border-transparent py-2 pl-4 text-sm font-medium text-slate-600 hover:border-blue-500 hover:text-slate-900 dark:text-white/65 dark:hover:text-white"
                  >
                    {t.name}
                    <span className="tabular-nums opacity-70">{list.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-20">
            {groups.map(({ t, list }) => (
              <div key={t.id} id={t.id} className="scroll-mt-28">
                <div className="mb-6 border-b border-slate-200 pb-4 dark:border-white/10">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">{t.name}</h2>
                  <p className="mt-2 max-w-2xl text-slate-600 dark:text-white/65">{t.description}</p>
                </div>
                {t.id === "mind" ? <Feature c={list[0]} /> : null}
                <div className={t.id === "mind" ? "hidden" : "grid gap-6 sm:grid-cols-2 xl:grid-cols-3"}>
                  {t.id !== "mind" && list.map((c) => (
                    <ClassCard key={c.id} c={c} />
                  ))}
                </div>
              </div>
            ))}
            {!groups.length && (
              <div className="py-20 text-center">
                <p className="mb-4 text-lg text-slate-600 dark:text-white/65">Nothing matches &ldquo;{query.trim()}&rdquo; yet.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setKind("all");
                  }}
                  className="min-h-[44px] font-semibold text-blue-600 dark:text-blue-400"
                >
                  Show every class
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
