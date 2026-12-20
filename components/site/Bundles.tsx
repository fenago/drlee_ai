import { joinLink, money } from "@/lib/catalog";
import { apart } from "@/lib/bundles";
import { priced } from "@/lib/prices";

const rows = [
  ["selfPaced", "On your own time"],
  ["cohort", "With a live group"],
  ["founder", "One-on-one"],
] as const;

export default async function Bundles() {
  const { bundles } = await priced();
  return (
    <section id="bundles" className="scroll-mt-[72px] bg-card py-20 md:py-28">
      <div className="wrap">
        <h2 className="display text-4xl md:text-6xl">Take a few and pay less</h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {bundles.map((b) => (
            <div key={b.id} className="flex flex-col rounded-[28px] bg-paper p-7">
              <h3 className="text-2xl font-bold">{b.name}</h3>
              <p className="mt-1 text-lg text-mute">
                {b.classes.length} masterclasses. {b.tagline}.
              </p>
              <dl className="mt-6">
                {rows.map(([k, label]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 border-t border-line py-3">
                    <dt>{label}</dt>
                    <dd className="text-right">
                      <b className="text-xl tabular-nums">{money(b.price[k])}</b>
                      <span className="block text-sm tabular-nums text-mute">{money(apart(b, k))} one at a time</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mb-7 mt-3 text-mute">{(b.includes ?? b.classes.map((c) => c.name)).join(" · ")}</p>
              <a href={joinLink(`the ${b.name} bundle`)} className="btn-line mt-auto">
                Ask for this bundle
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
