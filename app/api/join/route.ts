import { report } from "@/lib/report";
import { NextResponse, NextRequest } from "next/server";
import Stripe from "stripe";
import { CatalogClass, COHORT_TBA, getClass } from "@/lib/catalog";
import { bookOffer, ensureProducts, offers, stripeFor } from "@/lib/pay";
import { priced } from "@/lib/prices";
import { memberBook } from "@/lib/memberBooks";
import { isPartner } from "@/lib/partnersServer";
import { cleanAd } from "@/lib/ads";

export const dynamic = "force-dynamic";

// Starts a Stripe checkout for one masterclass. The browser only says which class, which format and maybe a coupon code.
// The price always comes from us, read fresh each time, so nobody can change what they pay.
// Until Stripe's key is in place this answers 503, and the button opens an email instead.
export async function POST(req: NextRequest) {
  const body = await req.json().catch((): null => null);
  const c = typeof body?.slug === "string" ? getClass(body.slug) : undefined;
  if (!c || typeof body?.format !== "string") return NextResponse.json({ error: "That masterclass isn't open for checkout." }, { status: 400 });
  const book = body.format === "book" ? bookOffer(c) : undefined;
  const list = book ? { classes: [] as CatalogClass[] } : await priced(true).catch(async (e): Promise<null> => (await report("checkout prices", e), null));
  if (!list) return NextResponse.json({ error: "Checkout didn't open." }, { status: 502 }); // better to stop than to charge an old price
  const offer = book ?? offers(c.slug, undefined, list.classes).find((o) => o.format === body.format);
  if (!offer) return NextResponse.json({ error: "That masterclass isn't open for checkout." }, { status: 400 });

  // Book sales are final. The buyer has to have agreed to that first, and the order keeps a note that they did.
  if (book && body.agreed !== true) return NextResponse.json({ error: "Please agree that the sale is final first." }, { status: 400 });

  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  const stripe = stripeFor(host);
  if (!stripe) return NextResponse.json({ error: "Checkout isn't on yet." }, { status: 503 });

  const site = `${/^localhost/.test(host) ? "http" : "https"}://${host}`;
  const metadata: Record<string, string> = { masterclass: c.slug, name: c.name, format: offer.format, ...(book ? { agreed_final_sale: new Date().toISOString() } : {}), ...cleanAd(body.ad) };

  // A coupon that came in the link, or a partner's code the site remembered. If anything is wrong with it, checkout still opens with the usual code box.
  let promo: string | undefined;
  if (typeof body.code === "string" && /^[A-Za-z0-9]{3,40}$/.test(body.code)) {
    const found = await stripe.promotionCodes
      .list({ code: body.code, active: true, limit: 1 })
      .then((r) => r.data[0])
      .catch((): undefined => undefined);
    promo = found?.id;
    // A partner's code: the sale is theirs, at the share agreed when they joined.
    if (found && isPartner(found)) Object.assign(metadata, { partner: found.code, partner_rate: found.metadata.partner_rate ?? "" });
  }

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    customer_creation: "always",
    phone_number_collection: { enabled: true },
    custom_fields: [{ key: "project", label: { type: "custom", custom: "What do you want to build?" }, type: "text", optional: true, text: { maximum_length: 255 } }],
    metadata,
    ...(book ? { custom_text: { submit: { message: "The book opens right away, and all book sales are final." } } } : c.cohortTba && offer.format === "cohort" ? { custom_text: { submit: { message: COHORT_TBA } } } : {}),
    // Stripe prints the description on the receipt, so book buyers have what they agreed to in writing.
    payment_intent_data: { description: book ? `${offer.name}. You asked us to open it right away, so the sale is final and any 14-day right to cancel has ended.` : offer.name, metadata },
    success_url: `${site}/welcome?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: book ? `${site}/read/${c.slug}/${memberBook(c.slug)!.chapters[0].n}` : `${site}/courses/${c.slug}?left=checkout#join`,
  };
  const price = { currency: "usd", unit_amount: offer.price * 100 };
  // The fixed product is what lets a coupon work on one masterclass only.
  const tied = { quantity: 1, price_data: { ...price, product: offer.id } };
  const loose = { quantity: 1, price_data: { ...price, product_data: { name: offer.name, description: c.promise } } };
  const open = (item: Stripe.Checkout.SessionCreateParams.LineItem, promo?: string) =>
    stripe.checkout.sessions.create({ ...params, line_items: [item], ...(promo ? { discounts: [{ promotion_code: promo }] } : { allow_promotion_codes: true }) });

  // Stripe shows the product's own name at checkout, so a renamed masterclass needs its new name there first. Never hold up a sale over it.
  await Promise.race([ensureProducts(stripe, [offer]).catch((e) => console.warn("Product name not checked:", e)), new Promise((done) => setTimeout(done, 2500))]);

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
  await report("checkout", why);
  return NextResponse.json({ error: "Checkout didn't open." }, { status: 502 });
}
