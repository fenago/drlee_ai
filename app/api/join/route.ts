import { NextResponse, NextRequest } from "next/server";
import Stripe from "stripe";
import { getClass } from "@/lib/catalog";
import { ensureProducts, offers, stripeFor } from "@/lib/pay";
import { priced } from "@/lib/prices";

export const dynamic = "force-dynamic";

// Starts a Stripe checkout for one masterclass. The browser only says which class, which format and maybe a coupon code.
// The price always comes from us, read fresh each time, so nobody can change what they pay.
// Until Stripe's key is in place this answers 503, and the button opens an email instead.
export async function POST(req: NextRequest) {
  const body = await req.json().catch((): null => null);
  const c = typeof body?.slug === "string" ? getClass(body.slug) : undefined;
  if (!c || typeof body?.format !== "string") return NextResponse.json({ error: "That masterclass isn't open for checkout." }, { status: 400 });
  const list = await priced(true).catch((e): null => (console.error("checkout:", e instanceof Error ? e.message : e), null));
  if (!list) return NextResponse.json({ error: "Checkout didn't open." }, { status: 502 }); // better to stop than to charge an old price
  const offer = offers(c.slug, undefined, list.classes).find((o) => o.format === body.format);
  if (!offer) return NextResponse.json({ error: "That masterclass isn't open for checkout." }, { status: 400 });

  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  const stripe = stripeFor(host);
  if (!stripe) return NextResponse.json({ error: "Checkout isn't on yet." }, { status: 503 });

  const site = `${/^localhost/.test(host) ? "http" : "https"}://${host}`;
  const metadata = { masterclass: c.slug, name: c.name, format: offer.format };
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    customer_creation: "always",
    phone_number_collection: { enabled: true },
    custom_fields: [{ key: "project", label: { type: "custom", custom: "What do you want to build?" }, type: "text", optional: true, text: { maximum_length: 255 } }],
    metadata,
    payment_intent_data: { description: offer.name, metadata },
    success_url: `${site}/welcome?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/courses/${c.slug}?left=checkout#join`,
  };
  const price = { currency: "usd", unit_amount: offer.price * 100 };
  // The fixed product is what lets a coupon work on one masterclass only.
  const tied = { quantity: 1, price_data: { ...price, product: offer.id } };
  const loose = { quantity: 1, price_data: { ...price, product_data: { name: offer.name, description: c.promise } } };
  const open = (item: Stripe.Checkout.SessionCreateParams.LineItem, promo?: string) =>
    stripe.checkout.sessions.create({ ...params, line_items: [item], ...(promo ? { discounts: [{ promotion_code: promo }] } : { allow_promotion_codes: true }) });

  // A coupon that came in the link. If anything is wrong with it, checkout still opens with the usual code box.
  let promo: string | undefined;
  if (typeof body.code === "string" && /^[A-Za-z0-9]{3,40}$/.test(body.code))
    promo = await stripe.promotionCodes
      .list({ code: body.code, active: true, limit: 1 })
      .then((r) => r.data[0]?.id)
      .catch((): undefined => undefined);

  const tries: (() => Promise<Stripe.Checkout.Session>)[] = [
    ...(promo ? [() => open(tied, promo)] : []),
    () => open(tied),
    // The first sale of a class: make its product, then try again.
    () => ensureProducts(stripe, [offer]).then(() => open(tied, promo)),
    () => open(loose),
  ];
  let why: unknown;
  for (const go of tries) {
    try {
      const session = await go();
      return NextResponse.json({ url: session.url, name: offer.name, price: offer.price });
    } catch (e) {
      why = e;
      // Only a "that request isn't right" answer is worth another try. If Stripe is down, stop here.
      if (!(e instanceof Stripe.errors.StripeInvalidRequestError)) break;
    }
  }
  console.error("checkout:", why instanceof Error ? why.message : why);
  return NextResponse.json({ error: "Checkout didn't open." }, { status: 502 });
}
