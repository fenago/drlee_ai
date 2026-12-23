"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { CatalogClass, Level, classes, flagships, isFlagship, levelLabel, openClasses, tracks } from "@/lib/catalog";
import { matches } from "@/lib/search";
import Chips from "@/components/site/Chips";
import Cover from "@/components/site/Cover";
import ClassCard from "@/components/site/ClassCard";
import Tech from "@/components/site/Tech";

const kinds = [
  { id: "all", name: "Everything", count: classes.length },
  { id: "flagship", name: "Flagships", count: flagships.length },
  { id: "open", name: "Open now", count: openClasses.length },
  ...(["start", "vibe", "deep"] as Level[]).map((l) => ({ id: l as string, name: levelLabel[l], count: classes.filter((c) => c.level === l).length })),
];

// The signature class gets the whole row.
function Feature({ c }: { c: CatalogClass }) {
  return (
    <div className="grid overflow-hidden rounded-[28px] bg-card md:grid-cols-2">
      <Cover c={c} className="block h-full min-h-[220px] w-full" />
      <div className="p-7 md:p-10">
        <Tech c={c} className="mb-5" topic="text-lg text-accent" chip="bg-line" />
        <h3 className="text-3xl font-bold">{c.name}</h3>
        <p className="mt-3 text-lg text-mute">{c.subtitle}</p>
        <p className="mt-4 font-semibold">Coming soon</p>
        <Link href={`/courses/${c.slug}`} className="btn-ink mt-6">
          See all {c.chapters.length} modules
        </Link>
      </div>
    </div>
  );
}

/** prices: today's price for each masterclass, by slug. */
export default function CatalogClient({ prices }: { prices: Record<string, CatalogClass["price"]> }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const q = query.trim();
  const found = useMemo(
    () => classes.filter((c) => (kind === "all" || (kind === "flagship" ? isFlagship(c) : kind === "open" ? c.status === "open" : c.level === kind)) && matches(c, q)),
    [q, kind]
  );
  const groups = tracks.map((t) => ({ t, list: found.filter((c) => c.track === t.id) })).filter((g) => g.list.length);

  return (
    <section className="wrap pb-24 pt-[120px] md:pt-[136px]">
      <h1 className="display max-w-[14ch] text-[clamp(2.6rem,1.4rem+4.6vw,5.2rem)]">Find the thing you want to build</h1>
      <label className="relative mt-9 block max-w-[760px]">
        <span className="sr-only">Search masterclasses</span>
        <Search className="absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try phone, marketing or recipes"
          className="h-16 w-full rounded-2xl border-2 border-ink bg-card pl-14 pr-5 text-lg text-ink placeholder:text-mute"
        />
      </label>
      <div className="mt-6">
        <Chips items={kinds} active={kind} onPick={setKind} label="Filter masterclasses" />
      </div>
      <p role="status" className="mt-5 text-mute">
        {found.length} {found.length === 1 ? "masterclass" : "masterclasses"}
      </p>

      {kind === "all" && !q && (
        <div className="on-dark mt-10 rounded-[28px] bg-coal p-6 text-white md:p-10">
          <h2 className="display text-3xl md:text-5xl">The flagships</h2>
          <p className="mt-4 max-w-[60ch] text-lg text-white/75">Where you build the AI itself. Taught like executive education at one of the best universities, with a lab attached.</p>
          <ol className="mt-8 grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {flagships.filter((f) => f.c.id !== "mind").map(({ c, line }) => (
              <li key={c.id}>
                <Link href={`/courses/${c.slug}`} className="group block">
                  <Cover c={c} className="block aspect-[16/9] w-full rounded-2xl ring-1 ring-white/15" />
                  <span className="mt-3 block text-lg font-bold leading-snug group-hover:text-aqua">{c.name}</span>
                  <span className="mt-1 block text-white/70">{line}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-14 grid gap-12 lg:grid-cols-[210px_1fr]">
        <nav aria-label="Topics" className="hidden lg:block">
          <ul className="sticky top-28">
            {groups.map(({ t }) => (
              <li key={t.id}>
                <a href={`#${t.id}`} className="block py-2 font-medium text-mute hover:text-accent">
                  {t.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-20">
          {groups.map(({ t, list }) => (
            <div key={t.id} id={t.id} className="scroll-mt-28">
              <h2 className="display text-3xl md:text-4xl">{t.name}</h2>
              <p className="mb-7 mt-3 max-w-2xl text-lg text-mute">{t.description}</p>
              {t.id === "mind" ? (
                <Feature c={list[0]} />
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {list.map((c) => (
                    <ClassCard key={c.id} c={{ ...c, price: prices[c.slug] }} />
                  ))}
                </div>
              )}
            </div>
          ))}
          {!groups.length && (
            <div>
              <p className="mb-5 text-xl">Nothing matches &ldquo;{q}&rdquo; yet.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setKind("all");
                }}
                className="btn-ink"
              >
                Show every masterclass
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
