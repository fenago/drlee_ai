import Stripe from "stripe";
import { Partner, PartnerKind, PartnerSale, RATE, kinds, tally } from "@/lib/partners";

// Server only. Reads partners and their sales straight from Stripe.

export const SITE = "drlee.ai";
export const isPartner = (p: Stripe.PromotionCode) => p.metadata?.site === SITE && p.metadata?.partner === "yes";

const PAGES = 5; // the newest 500 checkouts, the same reach as the admin's Sales page

/** Paid checkouts that came through a partner, grouped by code. Also which ones were refunded, if Stripe lets this key see that. */
export async function partnerSales(stripe: Stripe, codes: Stripe.PromotionCode[]) {
  // A code typed into Stripe's own box at checkout counts too: find it among the discounts.
  const codeOf = new Map(codes.map((p) => [p.id, p]));
  const byCode = new Map<string, (Omit<PartnerSale, "state"> & { buyer: string })[]>();
  const refunded = new Set<string>();
  let refundsChecked = true;
  const list = (after?: string, expand = true) =>
    stripe.checkout.sessions.list({ limit: 100, starting_after: after, expand: ["data.total_details.breakdown", ...(expand ? ["data.payment_intent.latest_charge"] : [])] });
  let after: string | undefined;
  for (let i = 0; i < PAGES; i++) {
    let page: Stripe.ApiList<Stripe.Checkout.Session>;
    try {
      page = await list(after, refundsChecked);
    } catch (e) {
      // A key that can read checkouts but not payments still shows sales; refunds then need checking in Stripe.
      if (!(e instanceof Stripe.errors.StripePermissionError) || !refundsChecked) throw e;
      refundsChecked = false;
      page = await list(after, false);
    }
    for (const s of page.data) {
      const typed = s.total_details?.breakdown?.discounts
        .map((d) => d.discount.promotion_code)
        .map((x) => codeOf.get(typeof x === "string" ? x : x?.id ?? ""))
        .find(Boolean);
      const code = s.metadata?.partner || typed?.code;
      if (!code || !s.metadata?.masterclass || s.status !== "complete" || s.payment_status !== "paid") continue;
      const pi = s.payment_intent;
      const charge = pi && typeof pi === "object" ? pi.latest_charge : null;
      if (charge && typeof charge === "object" && charge.amount_refunded > 0) refunded.add(s.id);
      const cents = s.amount_total ?? 0;
      const rate = Number(s.metadata.partner_rate) || Number(typed?.metadata?.partner_rate) || RATE;
      const row = { id: s.id, at: s.created, what: s.metadata.name ?? s.metadata.masterclass, cents, earned: Math.round(cents * rate), buyer: s.customer_details?.name ?? "" };
      byCode.set(code, [...(byCode.get(code) ?? []), row]);
    }
    if (!page.has_more) break;
    after = page.data.at(-1)?.id;
  }
  return { byCode, refunded, refundsChecked };
}

export function toPartner(p: Stripe.PromotionCode, sold: Awaited<ReturnType<typeof partnerSales>>): Partner {
  const m = p.metadata ?? {};
  const paidThrough = Number(m.paid_through) || 0;
  const t = tally(sold.byCode.get(p.code) ?? [], sold.refunded, paidThrough);
  return {
    id: p.id,
    code: p.code,
    active: p.active,
    name: m.partner_name ?? "",
    email: m.partner_email ?? "",
    kind: (m.partner_kind in kinds ? m.partner_kind : "other") as PartnerKind,
    note: m.note ?? "",
    rate: Number(m.partner_rate) || RATE,
    paidThrough,
    paidCents: Number(m.paid_cents) || 0,
    key: m.partner_key ?? "",
    ...t,
  };
}

export async function allPartnerCodes(stripe: Stripe) {
  const all: Stripe.PromotionCode[] = [];
  for await (const p of stripe.promotionCodes.list({ limit: 100 })) {
    if (isPartner(p)) all.push(p);
    if (all.length >= 300) break;
  }
  return all;
}
