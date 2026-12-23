import Link from "next/link";
import { CatalogClass, levelLabel, money } from "@/lib/catalog";
import Cover from "./Cover";
import Tech from "./Tech";

export default function ClassCard({ c }: { c: CatalogClass }) {
  return (
    <Link href={`/courses/${c.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-card text-ink transition-shadow hover:shadow-[0_18px_40px_-18px_rgba(13,17,23,.35)]">
      <Cover c={c} className="block aspect-[16/9] w-full" />
      <span className="flex flex-1 flex-col p-6">
        <Tech c={c} className="mb-4" topic="text-accent" chip="bg-line" />
        <span className="text-xl font-bold leading-snug group-hover:text-accent">{c.name}</span>
        <span className="mt-2.5 text-mute">
          {c.subtitle}
        </span>
        <span className="mt-auto flex flex-wrap justify-between gap-x-4 gap-y-1 pt-6 text-[15px] font-semibold">
          <span>{levelLabel[c.level]}</span>
          {c.price && <span>From {money(c.price.selfPaced)}</span>}
          {c.status === "soon" && <span className="rounded-md lit bg-lilac px-2">Coming soon</span>}
        </span>
      </span>
    </Link>
  );
}
