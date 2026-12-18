import Link from "next/link";
import { classes, tracks } from "@/lib/catalog";
import Cover from "./Cover";

// Deal one class from each track at a time, so neighbors never share a color.
const dealt = (() => {
  const piles = tracks.map((t) => classes.filter((c) => c.track === t.id));
  const out = [];
  for (let i = 0; i < 3; i++) for (const p of piles) if (p[i]) out.push(p[i]);
  return out;
})();

/** A slow shelf of class covers right under the hero. Stops on hover, and scrolls by hand when motion is off. */
export default function Shelf() {
  return (
    <section aria-label="A few of the masterclasses" className="shelf relative overflow-hidden bg-[#FAFAFC] dark:bg-[#0A0A14] pb-16 pt-4">
      <div className="shelf-track flex w-max gap-5">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex gap-5">
            {dealt.map((c) => (
              <li key={c.slug} className="w-[260px] shrink-0">
                <Link
                  href={`/courses/${c.slug}`}
                  tabIndex={copy ? -1 : undefined}
                  className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-blue-500/60 dark:border-white/10 dark:bg-slate-900"
                >
                  <Cover c={c} className="block aspect-[16/9] w-full" />
                  <span className="flex h-[84px] items-center px-4 text-[15px] font-semibold leading-snug text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                    {c.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
