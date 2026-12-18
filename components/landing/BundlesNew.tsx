import { CatalogClass, getClass, joinLink, money, openClasses } from "@/lib/catalog";

// Bundle prices are set by hand. The "bought one at a time" totals add themselves up
// from the catalog, so they can't drift from the class prices.
const pick = (slugs: string[]) => slugs.map(getClass).filter(Boolean) as CatalogClass[];

const bundles = [
  {
    name: "Founder's AI Stack",
    blurb: "The six classes to own the AI inside your product.",
    classes: pick(["large-language-models", "reasoning-models", "frontier-model-architecture", "agentic-systems", "multi-agent-systems", "the-ai-product-factory"]),
    list: true,
    price: { selfPaced: 4997, cohort: 19997, founder: 49997 },
  },
  {
    name: "AI Engineer Complete",
    blurb: "Every open class except the six for leaders and creators.",
    classes: openClasses.filter((c) => !["agentic-sdk", "vibe-marketing", "the-token-economy", "ai-for-decision-makers", "private-ai-lab", "ai-image-studio"].includes(c.slug)),
    list: false,
    price: { selfPaced: 8997, cohort: 34997, founder: 89997 },
  },
  {
    name: "Full Catalog",
    blurb: "Every class that's open today.",
    classes: openClasses,
    list: false,
    price: { selfPaced: 11997, cohort: 49997, founder: 119997 },
  },
];

const formats = [
  ["selfPaced", "Self-paced"],
  ["cohort", "Live cohort"],
  ["founder", "Founder's edition"],
] as const;

export default function BundlesNew() {
  return (
    <section id="bundles" className="scroll-mt-20 bg-page pb-20 md:pb-28">
      <div className="wrap">
        <h2 className="h-lg text-hi">Take a few and pay less</h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {bundles.map((b) => (
            <div key={b.name} className="flex flex-col rounded-[28px] bg-panel p-7">
              <h3 className="h-md text-hi">{b.name}</h3>
              <p className="mt-1">
                {b.blurb} {b.classes.length} classes.
              </p>
              <dl className="mt-5">
                {formats.map(([k, label]) => {
                  const apart = b.classes.reduce((n, c) => n + (c.price?.[k] ?? 0), 0);
                  return (
                    <div key={k} className="flex items-baseline justify-between gap-4 border-t border-rule py-3">
                      <dt>{label}</dt>
                      <dd className="text-right">
                        <span className="text-lg font-semibold tabular-nums text-hi">{money(b.price[k])}</span>
                        <span className="block text-sm tabular-nums text-low">{money(apart)} one at a time</span>
                      </dd>
                    </div>
                  );
                })}
              </dl>
              {b.list && <p className="mb-6 mt-3 text-sm text-low">{b.classes.map((c) => c.name).join(" · ")}</p>}
              <a href={joinLink(`the ${b.name} bundle`)} className="pill pill-line mt-auto">
                Ask for this bundle
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
