"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CatalogClass, Level, classes, leadPrice, levelLabel, money, openClasses, soonClasses, tracks } from "@/lib/catalog";

function Row({ c }: { c: CatalogClass }) {
  const price = leadPrice(c);
  return (
    <li className="border-t border-rule">
      <Link href={`/courses/${c.slug}`} className="group grid gap-x-10 gap-y-2 py-6 md:grid-cols-[5fr_5fr_2fr]">
        <div>
          <h3 className="h-md text-hi group-hover:text-act">{c.name}</h3>
          <p className="mt-1.5">{c.subtitle}</p>
        </div>
        <p>
          <span className="font-semibold text-heart">You leave with </span>
          {c.leaveWith.charAt(0).toLowerCase() + c.leaveWith.slice(1)}
        </p>
        <div className="flex flex-wrap items-baseline gap-x-3 md:block md:text-right">
          {price ? (
            <p className="text-lg font-semibold tabular-nums text-hi">
              {c.headline ? "" : "From "}
              {money(price)}
            </p>
          ) : (
            <p className="text-lg font-semibold text-heart">Coming soon</p>
          )}
          <p className="text-sm text-low">
            {levelLabel[c.level]} · {c.chapters.length} chapters
          </p>
        </div>
      </Link>
    </li>
  );
}

export default function CatalogClient() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<Level | "">("");
  const [openOnly, setOpenOnly] = useState(false);

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return classes.filter((c) => {
      if (level && c.level !== level) return false;
      if (openOnly && c.status !== "open") return false;
      const text = [c.name, c.subtitle, c.leaveWith, c.formerly ?? "", ...c.chapters.map((h) => h.title)].join(" ").toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [query, level, openOnly]);

  const chip = (on: boolean) =>
    `min-h-[44px] rounded-full border px-4 text-[15px] font-medium transition-colors ${on ? "border-cyan bg-cyan text-ink" : "border-rule text-mid hover:border-act"}`;

  return (
    <div className="wrap pb-24 pt-32 md:pt-40">
      <h1 className="h-xl max-w-[14ch] text-hi">Pick what you want to build</h1>
      <p className="mt-6 max-w-[58ch] text-xl leading-relaxed">
        {classes.length} classes. {openClasses.length} are open now and {soonClasses.length} are on the way. Every one ends with
        something of your own.
      </p>

      <div className="mt-10 flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search: phone, agent, documents"
          aria-label="Search classes"
          className="min-h-[44px] w-full rounded-full border border-rule bg-panel px-5 text-hi placeholder:text-low sm:w-80"
        />
        {(Object.keys(levelLabel) as Level[]).map((l) => (
          <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(level === l ? "" : l)} className={chip(level === l)}>
            {levelLabel[l]}
          </button>
        ))}
        <button type="button" aria-pressed={openOnly} onClick={() => setOpenOnly(!openOnly)} className={chip(openOnly)}>
          Open now
        </button>
      </div>
      <p role="status" className="mt-4 text-sm text-low">
        Showing {shown.length} of {classes.length}
      </p>

      {shown.length === 0 && (
        <div className="border-t border-rule py-16">
          <p className="text-lg text-hi">Nothing matches that yet.</p>
          <button
            type="button"
            className="pill pill-line mt-4"
            onClick={() => {
              setQuery("");
              setLevel("");
              setOpenOnly(false);
            }}
          >
            Show every class
          </button>
        </div>
      )}

      {tracks.map((t) => {
        const list = shown.filter((c) => c.track === t.id);
        if (!list.length) return null;
        return (
          <section key={t.id} id={t.id} className="scroll-mt-24 pt-14">
            <h2 className="h-lg text-hi">{t.name}</h2>
            <p className="mb-6 mt-2 max-w-[58ch] text-lg">{t.description}</p>
            <ul className="border-b border-rule">
              {list.map((c) => (
                <Row key={c.slug} c={c} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
