import Stripe from "stripe";
import { CatalogClass, formatNames, FormatId, openClasses as startingClasses, orderName } from "@/lib/catalog";
import { forSale, memberBook } from "@/lib/memberBooks";

// Server only. The real site takes only a live key, so a test key can never hand out a free class there.
// Previews and local runs take only a test key, so nobody gets charged by accident.
export function stripeFor(host: string) {
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  const live = /^(www\.)?drlee\.ai$/.test(host);
  if (!(live ? /^(sk|rk)_live_/ : /^(sk|rk)_test_/).test(key)) return null;
  return new Stripe(key, { apiVersion: "2023-08-16", typescript: true, timeout: 8000, maxNetworkRetries: 0 });
}

const priceOf = (c: CatalogClass, f: FormatId) => (f === "bootcamp" ? c.headline?.price : c.price?.[f]);

/** One thing someone can buy: a masterclass in one format. It has a fixed product id in Stripe, so a coupon can be tied to it. */
export interface Offer {
  id: string;
  slug: string;
  format: FormatId | "book";
  name: string;
  about: string;
  price: number;
}

/**
 * Everything that's for sale, or just one masterclass, or just one of its formats.
 * For anything that charges or shows a price, pass the list from priced().
 */
export const offers = (slug?: string, format?: FormatId, list: CatalogClass[] = startingClasses): Offer[] =>
  list
    .filter((c) => c.status === "open" && (!slug || c.slug === slug))
    .flatMap((c) =>
      (Object.keys(formatNames) as FormatId[])
        .filter((f) => (!format || f === format) && priceOf(c, f))
        .map((f) => ({ id: `drlee_${c.slug}_${f}`, slug: c.slug, format: f, name: `${c.name}: ${formatNames[f]}`, about: c.promise, price: priceOf(c, f)! }))
    );

/** A masterclass's book on its own, once it has a paid chapter to read. */
export function bookOffer(c: CatalogClass): Offer | undefined {
  const b = memberBook(c.slug);
  return forSale(b) ? { id: `drlee_${c.slug}_book`, slug: c.slug, format: "book", name: `${c.name}: ${orderName("book")}`, about: `Every paid chapter of ${b.title}${b.next.length ? ", including new ones as they come out" : ""}.`, price: b.price } : undefined;
}

/** Makes sure Stripe has a product for each of these, under its current name. A renamed masterclass gets its new name here. */
export async function ensureProducts(stripe: Stripe, list: Offer[]) {
  const have = new Map<string, string>();
  for (let i = 0; i < list.length; i += 100) {
    const page = await stripe.products.list({ ids: list.slice(i, i + 100).map((o) => o.id), limit: 100 });
    page.data.forEach((p) => have.set(p.id, p.name));
  }
  const missing = list.filter((o) => !have.has(o.id));
  for (let i = 0; i < missing.length; i += 20)
    await Promise.all(missing.slice(i, i + 20).map((o) => stripe.products.create({ id: o.id, name: o.name, description: o.about, metadata: { site: "drlee.ai", masterclass: o.slug, format: o.format } })));
  const renamed = list.filter((o) => have.has(o.id) && have.get(o.id) !== o.name);
  for (let i = 0; i < renamed.length; i += 20) await Promise.all(renamed.slice(i, i + 20).map((o) => stripe.products.update(o.id, { name: o.name })));
}
