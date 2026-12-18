"use client";

import { useState } from "react";
import Link from "next/link";
import { classes, classesIn, getClass, openClasses, tracks } from "@/lib/catalog";
import Heading from "@/components/site/Heading";
import Chips from "@/components/site/Chips";
import ClassCard from "@/components/site/ClassCard";

const picks = ["large-language-models", "agentic-systems", "make-the-model-yours", "graphrag", "vibe-marketing", "private-ai-lab"].map((s) => getClass(s)!);
const chips = [{ id: "popular", name: "Start here" }, ...tracks.map((t) => ({ id: t.id, name: t.name, count: classesIn(t.id).length }))];

export default function CatalogNew() {
  const [active, setActive] = useState("popular");
  const list = active === "popular" ? picks : classesIn(active);
  const shown = list.slice(0, 6);
  return (
    <section id="catalog" className="relative overflow-hidden scroll-mt-20 bg-slate-50 dark:bg-slate-900/50 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <Heading pill={`${classes.length} Masterclasses · ${openClasses.length} open now`} title="Choose Your Path to" accent="Mastery">
          Every chapter gives you a little theory and something to build. You finish with a project that&apos;s yours.
        </Heading>
        <div className="mb-12">
          <Chips items={chips} active={active} onPick={setActive} id="home-chip" label="Pick a topic" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => (
            <ClassCard key={c.id} c={c} />
          ))}
        </div>
        <div className="mt-14 text-center">
          <Link
            href={active === "popular" ? "/catalog" : `/catalog#${active}`}
            className="inline-flex items-center rounded-full bg-slate-900 px-8 py-4 font-semibold text-white transition-transform hover:scale-105 dark:bg-white dark:text-slate-900"
          >
            {list.length > 6 ? `See all ${list.length} in ${tracks.find((t) => t.id === active)?.name}` : `Browse all ${classes.length} masterclasses`}
          </Link>
        </div>
      </div>
    </section>
  );
}
