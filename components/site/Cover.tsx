import { CatalogClass } from "@/lib/catalog";

/** Cover art: one light sculpture per masterclass, rendered ahead of time into public/covers. */
export default function Cover({ c, className = "" }: { c: Pick<CatalogClass, "slug">; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/covers/${c.slug}.webp`} alt="" width={960} height={540} loading="lazy" decoding="async" className={`bg-[#0B0E17] object-cover ${className}`} />;
}
