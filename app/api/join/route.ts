import { NextResponse, NextRequest } from "next/server";
import Stripe from "stripe";
import { CatalogClass, formatNames, FormatId, getClass } from "@/lib/catalog";
import { stripeFor } from "@/lib/pay";

export const dynamic = "force-dynamic";

const priceOf = (c: CatalogClass, f: FormatId) => (f === "bootcamp" ? c.headline?.price : c.price?.[f]);

// Starts a Stripe checkout for one masterclass. The browser only says which class and which format.
// The price always comes from lib/catalog.json, so nobody can change what they pay.
// Until Stripe's key is in place this answers 503, and the button opens an email instead.
export async function POST(req: NextRequest) {
  const body = await req.json().catch((): null => null);
  const format = body?.format as FormatId;
  const c = typeof body?.slug === "string" ? getClass(body.slug) : undefined;
  const price = c && Object.keys(formatNames).includes(format) ? priceOf(c, format) : undefined;
  if (!c || c.status !== "open" || !price) return NextResponse.json({ error: "That masterclass isn't open for checkout." }, { status: 400 });

  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  const stripe = stripeFor(host);
  if (!stripe) return NextResponse.json({ error: "Checkout isn't on yet." }, { status: 503 });

  const site = `${/^localhost/.test(host) ? "http" : "https"}://${host}`;
  const name = `${c.name}: ${formatNames[format]}`;
  const metadata = { masterclass: c.slug, name: c.name, format };
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: price * 100, product_data: { name, description: c.promise } } }],
    customer_creation: "always",
    allow_promotion_codes: true,
    phone_number_collection: { enabled: true },
    custom_fields: [{ key: "project", label: { type: "custom", custom: "What do you want to build?" }, type: "text", optional: true, text: { maximum_length: 255 } }],
    metadata,
    payment_intent_data: { description: name, metadata },
    success_url: `${site}/welcome?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/courses/${c.slug}#join`,
  };
  try {
    const session = await stripe.checkout.sessions.create(params);
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("checkout:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Checkout didn't open." }, { status: 502 });
  }
}
