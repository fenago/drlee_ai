import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { formatNames, FormatId } from "@/lib/catalog";
import { ensureProducts, offers } from "@/lib/pay";
import { Coupon, MANAGER_MAX_PERCENT } from "@/lib/admin";
import { fail, withStripe } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

// The Stripe account also sells other things, so only coupons made here are listed or changed here.
const SITE = "drlee.ai";

const show = (p: Stripe.PromotionCode): Coupon => {
  const c = p.coupon;
  return {
    id: p.id,
    code: p.code,
    active: p.active,
    free: c.percent_off === 100,
    off: c.percent_off === 100 ? "Free" : c.percent_off ? `${c.percent_off}% off` : `$${((c.amount_off ?? 0) / 100).toLocaleString("en-US")} off`,
    slug: p.metadata?.masterclass || null,
    format: p.metadata?.format || null,
    used: p.times_redeemed,
    max: p.max_redemptions,
    expires: p.expires_at,
    note: p.metadata?.note ?? "",
    by: p.metadata?.by ?? "",
  };
};

export const GET = (req: NextRequest) =>
  withStripe(req, async (stripe) => {
    const all: Stripe.PromotionCode[] = [];
    for await (const p of stripe.promotionCodes.list({ limit: 100 })) {
      if (p.metadata?.site === SITE) all.push(p);
      if (all.length >= 300) break;
    }
    return NextResponse.json({ coupons: all.map(show) });
  });

export const POST = (req: NextRequest) =>
  withStripe(req, async (stripe, me) => {
    const b = await req.json().catch((): null => null);
    const code = String(b?.code ?? "").trim().toUpperCase();
    const kind = b?.kind as "free" | "percent" | "amount";
    const value = kind === "free" ? 100 : Number(b?.value);
    const slug = b?.slug ? String(b.slug) : undefined;
    const format = b?.format ? (String(b.format) as FormatId) : undefined;
    const max = b?.max ? Number(b.max) : undefined;
    const note = String(b?.note ?? "").trim().slice(0, 200);
    const list = offers(slug, format);

    if (!/^[A-Z0-9]{3,40}$/.test(code)) return fail(400, "The code needs 3 to 40 letters and numbers, with no spaces.");
    if (!["free", "percent", "amount"].includes(kind)) return fail(400, "Pick what the coupon does.");
    if (!Number.isInteger(value) || value < 1 || (kind !== "amount" && value > 100)) return fail(400, "Use a whole number for the discount, and no more than 100 for a percent.");
    if (!list.length) return fail(400, "That masterclass isn't for sale in that format.");
    if (max !== undefined && (!Number.isInteger(max) || max < 1 || max > 100000)) return fail(400, "The number of uses needs to be a whole number.");
    if (me.role === "manager" && (kind !== "percent" || value > MANAGER_MAX_PERCENT)) return fail(403, `Managers can give up to ${MANAGER_MAX_PERCENT}% off. Ask an admin for this one.`);
    let expires: number | undefined;
    if (b?.expires) {
      // Good through the end of that day, Eastern time.
      expires = /^\d{4}-\d{2}-\d{2}$/.test(b.expires) ? Date.parse(`${b.expires}T23:59:59-05:00`) / 1000 : NaN;
      if (!(expires > Date.now() / 1000)) return fail(400, "Pick an end date that hasn't passed.");
    }

    await ensureProducts(stripe, list);
    const what = kind === "free" ? "Free" : kind === "percent" ? `${value}% off` : `$${value} off`;
    const metadata = { site: SITE, masterclass: slug ?? "", format: format ?? "", note };
    const coupon = await stripe.coupons.create({
      name: `${code}: ${what}`.slice(0, 40),
      duration: "once",
      ...(kind === "amount" ? { amount_off: value * 100, currency: "usd" } : { percent_off: value }),
      // Always tied to our own products, so a code never works on anything else this Stripe account sells.
      applies_to: { products: list.map((o) => o.id) },
      metadata,
    });
    let promo: Stripe.PromotionCode;
    try {
      promo = await stripe.promotionCodes.create({ coupon: coupon.id, code, max_redemptions: max, expires_at: expires, metadata: { ...metadata, by: me.role } });
    } catch (e) {
      // Usually the code is taken. Don't leave a nameless coupon behind.
      await stripe.coupons.del(coupon.id).catch((): void => undefined);
      throw e;
    }
    const where = slug ? list[0].name.slice(0, list[0].name.lastIndexOf(":")) : "any masterclass";
    await me.log("Made a coupon", `${code}: ${what}, ${where}${format ? ` (${formatNames[format]})` : ""}${max ? `, ${max} ${max === 1 ? "use" : "uses"}` : ""}`);
    return NextResponse.json({ coupon: show(promo) });
  });

export const PATCH = (req: NextRequest) =>
  withStripe(req, async (stripe, me) => {
    if (me.role === "manager") return fail(403, "Only an admin can turn coupons off and on.");
    const b = await req.json().catch((): null => null);
    if (!/^promo_\w+$/.test(b?.id ?? "") || typeof b?.active !== "boolean") return fail(400, "Pick a coupon.");
    const now = await stripe.promotionCodes.retrieve(b.id);
    if (now.metadata?.site !== SITE) return fail(404, "That coupon wasn't made here.");
    const promo = await stripe.promotionCodes.update(b.id, { active: b.active });
    await me.log(b.active ? "Turned a coupon on" : "Turned a coupon off", promo.code);
    return NextResponse.json({ coupon: show(promo) });
  });
