import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { randomBytes } from "crypto";
import { ensureProducts, offers } from "@/lib/pay";
import { BUYER_OFF, HOLD_DAYS, RATE, kinds } from "@/lib/partners";
import { SITE, allPartnerCodes, isPartner, partnerSales, toPartner } from "@/lib/partnersServer";
import { fail, withStripe } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

// Partners: everyone can look; only an admin can add a partner, mark a payout or turn one off, because each of those is about money.

export const GET = (req: NextRequest) =>
  withStripe(req, async (stripe) => {
    const codes = await allPartnerCodes(stripe);
    const sold = await partnerSales(stripe, codes);
    return NextResponse.json({ partners: codes.map((p) => toPartner(p, sold)), refundsChecked: sold.refundsChecked });
  });

export const POST = (req: NextRequest) =>
  withStripe(req, async (stripe, me) => {
    if (me.role === "manager") return fail(403, "Only an admin can add a partner.");
    const b = await req.json().catch((): null => null);
    const code = String(b?.code ?? "").trim().toUpperCase();
    const name = String(b?.name ?? "").trim().slice(0, 100);
    const email = String(b?.email ?? "").trim().toLowerCase().slice(0, 200);
    const kind = String(b?.kind ?? "creator");
    const note = String(b?.note ?? "").trim().slice(0, 200);
    if (!/^[A-Z0-9]{3,40}$/.test(code)) return fail(400, "The code needs 3 to 40 letters and numbers, with no spaces.");
    if (!name) return fail(400, "Add the partner's name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(400, "Add the partner's email, so you can pay them.");
    if (!(kind in kinds)) return fail(400, "Pick what kind of partner this is.");

    // Works on every masterclass in every format, and on nothing else this Stripe account sells.
    const list = offers();
    await ensureProducts(stripe, list);
    const metadata = { site: SITE, masterclass: "", format: "", note: `Partner: ${name}`.slice(0, 200) };
    const coupon = await stripe.coupons.create({ name: `${code}: ${BUYER_OFF}% off (partner)`.slice(0, 40), duration: "once", percent_off: BUYER_OFF, applies_to: { products: list.map((o) => o.id) }, metadata });
    try {
      const promo = await stripe.promotionCodes.create({
        coupon: coupon.id,
        code,
        metadata: {
          ...metadata,
          by: me.role,
          partner: "yes",
          partner_name: name,
          partner_email: email,
          partner_kind: kind,
          partner_rate: String(RATE),
          // The secret in the partner's own stats link.
          partner_key: randomBytes(18).toString("base64url"),
          paid_through: "0",
          paid_cents: "0",
          partner_note: note,
        },
      });
      await me.log("Added a partner", `${name} (${code}), ${Math.round(RATE * 100)}% of each sale, buyers get ${BUYER_OFF}% off`);
      const sold = { byCode: new Map(), refunded: new Set<string>(), refundsChecked: true };
      return NextResponse.json({ partner: toPartner(promo, sold) });
    } catch (e) {
      await stripe.coupons.del(coupon.id).catch((): void => undefined);
      throw e;
    }
  });

// { id, paid: true }: everything owed is now paid. { id, active }: turn the code off or on.
export const PATCH = (req: NextRequest) =>
  withStripe(req, async (stripe, me) => {
    if (me.role === "manager") return fail(403, "Only an admin can change a partner.");
    const b = await req.json().catch((): null => null);
    if (!/^promo_\w+$/.test(b?.id ?? "")) return fail(400, "Pick a partner.");
    const now = await stripe.promotionCodes.retrieve(b.id);
    if (!isPartner(now)) return fail(404, "That isn't a partner code.");
    let promo: Stripe.PromotionCode;
    if (b?.paid === true) {
      const sold = await partnerSales(stripe, [now]);
      const owed = toPartner(now, sold).totals.owed;
      if (!owed) return fail(400, "Nothing is owed to this partner right now.");
      const cutoff = Math.floor(Date.now() / 1000) - HOLD_DAYS * 86400;
      promo = await stripe.promotionCodes.update(b.id, { metadata: { paid_through: String(cutoff), paid_cents: String((Number(now.metadata.paid_cents) || 0) + owed) } });
      await me.log("Marked a partner paid", `${now.metadata.partner_name} (${now.code}): $${(owed / 100).toFixed(2)}`);
      return NextResponse.json({ partner: toPartner(promo, sold) });
    }
    if (typeof b?.active !== "boolean") return fail(400, "Say what to change.");
    promo = await stripe.promotionCodes.update(b.id, { active: b.active });
    await me.log(b.active ? "Turned a partner on" : "Turned a partner off", `${now.metadata.partner_name} (${now.code})`);
    return NextResponse.json({ partner: toPartner(promo, await partnerSales(stripe, [promo])) });
  });
