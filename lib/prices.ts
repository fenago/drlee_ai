import { CatalogClass, classes } from "@/lib/catalog";
import { Bundle, bundles } from "@/lib/bundles";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";

// Server only. The prices in lib/catalog.json and lib/bundles.ts are where each one started.
// A price changed in the admin is kept in Supabase (site_prices) and wins over those.

export type PriceSet = Partial<Record<"selfPaced" | "cohort" | "founder" | "bootcamp", number>>;
export const PRICES_TAG = "prices";

const url = `${SUPABASE_URL}/rest/v1/site_prices?select=item,prices`;

/** fresh: skip the saved copy. Checkout uses it, so nobody is charged an old price. */
async function changed(fresh: boolean): Promise<Map<string, PriceSet>> {
  const r = await fetch(url, { headers: { apikey: SUPABASE_KEY }, ...(fresh ? { cache: "no-store" as const } : { next: { tags: [PRICES_TAG], revalidate: 60 } }) });
  if (!r.ok) throw new Error(`prices: ${r.status}`);
  return new Map(((await r.json()) as { item: string; prices: PriceSet }[]).map((x) => [x.item, x.prices]));
}

const withSet = (c: CatalogClass, p?: PriceSet): CatalogClass =>
  p
    ? {
        ...c,
        price: p.selfPaced && p.cohort && p.founder ? { selfPaced: p.selfPaced, cohort: p.cohort, founder: p.founder } : c.price,
        headline: c.headline && p.bootcamp ? { ...c.headline, price: p.bootcamp } : c.headline,
      }
    : c;

/** Every masterclass and bundle at today's prices. Throws if a fresh answer can't be had. */
export async function priced(fresh = false): Promise<{ classes: CatalogClass[]; bundles: Bundle[] }> {
  let sets = new Map<string, PriceSet>();
  try {
    sets = await changed(fresh);
  } catch (e) {
    // While the site is being built, starting prices are fine, since pages check again within a minute.
    // After that, failing keeps the last good copy of the page up.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.warn("Using starting prices for this build:", e instanceof Error ? e.message : e);
  }
  const list = classes.map((c) => withSet(c, sets.get(c.slug)));
  return {
    classes: list,
    bundles: bundles.map((b) => ({ ...b, price: { ...b.price, ...sets.get(`bundle:${b.id}`) }, classes: b.classes.map((c) => list.find((x) => x.slug === c.slug)!) })),
  };
}
