import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { asCaller, fail, staffOnly } from "@/lib/adminAuth";
import { getClass } from "@/lib/catalog";
import { bundles } from "@/lib/bundles";
import { priced, PRICES_TAG, PriceSet } from "@/lib/prices";
import type { PriceRow } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  const now = await priced(true).catch((): null => null);
  if (!now) return fail(502, "Couldn't load the prices. Please try again.");
  const rows: PriceRow[] = [
    ...now.bundles.map((b) => ({ item: `bundle:${b.id}`, name: b.name, about: `Bundle of ${b.classes.length}`, open: true, prices: b.price as PriceSet, formats: ["selfPaced", "cohort", "founder"] as PriceRow["formats"] })),
    ...now.classes.map((c) => ({
      item: c.slug,
      name: c.name,
      about: c.topic,
      open: c.status === "open",
      prices: { ...c.price, ...(c.headline ? { bootcamp: c.headline.price } : {}) } as PriceSet,
      formats: ["selfPaced", "cohort", "founder", ...(c.headline ? ["bootcamp"] : [])] as PriceRow["formats"],
    })),
  ];
  return NextResponse.json({ rows });
}

export async function POST(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  if (me.role === "manager") return fail(403, "Only an admin can change prices.");
  const b = await req.json().catch((): null => null);
  const item = String(b?.item ?? "");
  const c = getClass(item);
  if (!c && !bundles.some((x) => `bundle:${x.id}` === item)) return fail(400, "Pick something to price.");
  const formats = ["selfPaced", "cohort", "founder", ...(c?.headline ? ["bootcamp"] : [])] as (keyof PriceSet)[];
  const prices: PriceSet = {};
  for (const f of formats) {
    const n = b?.prices?.[f];
    if (!Number.isInteger(n) || n < 1 || n > 999999) return fail(400, "Fill in every price with a whole number of dollars.");
    prices[f] = n;
  }
  const r = await asCaller(req, "admin_set_prices", { target: item, new_prices: prices }).catch((): null => null);
  if (!r?.ok) return fail(r?.status === 403 ? 403 : 502, "That didn't save. Please try again.");
  revalidateTag(PRICES_TAG); // every page with a price gets rebuilt the next time someone opens it
  return NextResponse.json({ prices });
}
