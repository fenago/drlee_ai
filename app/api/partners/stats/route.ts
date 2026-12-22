import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { stripeFor } from "@/lib/pay";
import { report } from "@/lib/report";
import { isPartner, partnerSales, toPartner } from "@/lib/partnersServer";

export const dynamic = "force-dynamic";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// A partner's own numbers, for their private link. Their sales only, and never a buyer's name or email.
export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") ?? "").toUpperCase();
  const key = req.nextUrl.searchParams.get("key") ?? "";
  const nope = NextResponse.json({ error: "That link doesn't work. Ask Dr. Lee's team for a new one." }, { status: 404 });
  if (!/^[A-Z0-9]{3,40}$/.test(code) || !/^[\w-]{10,60}$/.test(key)) return nope;
  const stripe = stripeFor(req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "");
  if (!stripe) return NextResponse.json({ error: "This isn't available here." }, { status: 503 });
  try {
    const promo = (await stripe.promotionCodes.list({ code, limit: 1 })).data[0];
    if (!promo || !isPartner(promo) || !same(promo.metadata.partner_key ?? "", key)) return nope;
    const p = toPartner(promo, await partnerSales(stripe, [promo]));
    return NextResponse.json(
      { name: p.name, code: p.code, active: p.active, rate: p.rate, paidCents: p.paidCents, totals: p.totals, sales: p.sales.map(({ buyer: _b, ...s }) => s) },
      { headers: { "cache-control": "no-store" } }
    );
  } catch (e) {
    await report("partner stats", e);
    return NextResponse.json({ error: "Stripe didn't answer. Please try again in a minute." }, { status: 502 });
  }
}
