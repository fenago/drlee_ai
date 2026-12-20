import type { CatalogClass } from "@/lib/catalog";

/** What a masterclass teaches in the field's own words: the topic, then the technologies. */
export default function Tech({ c, className = "", topic = "", chip }: { c: CatalogClass; className?: string; topic?: string; chip: string }) {
  return (
    <span className={`block ${className}`}>
      <span className={`block font-bold leading-snug ${topic}`}>{c.topic}</span>
      <span className="mt-2.5 flex flex-wrap gap-1.5">
        {c.tech.map((t) => (
          <span key={t} className={`rounded-md px-2 py-0.5 text-[13px] font-semibold leading-relaxed ${chip}`}>
            {t}
          </span>
        ))}
      </span>
    </span>
  );
}
