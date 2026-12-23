import Link from "next/link";
import { headers } from "next/headers";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import { ENROLL_EMAIL, getClass, orderName } from "@/lib/catalog";
import { memberBook, readable } from "@/lib/memberBooks";
import { stripeFor } from "@/lib/pay";
import TrackPurchase from "@/components/site/TrackPurchase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Welcome | DrLee.ai", robots: { index: false, follow: false } };

async function order(id?: string) {
  if (!id || !/^cs_[A-Za-z0-9_]+$/.test(id)) return null;
  const h = headers();
  const stripe = stripeFor(h.get("x-forwarded-host") ?? h.get("host") ?? "");
  try {
    return (await stripe?.checkout.sessions.retrieve(id)) ?? null;
  } catch {
    return null;
  }
}

// Where Stripe sends people after they pay.
export default async function Welcome({ searchParams }: { searchParams: { session_id?: string | string[] } }) {
  const id = searchParams.session_id;
  const s = await order(typeof id === "string" ? id : undefined);
  const done = s?.status === "complete";
  const paid = done && s.payment_status === "paid";
  const c = done ? getClass(s.metadata?.masterclass ?? "") : undefined;

  // Orders that come with a book open it by themselves.
  const b = c && memberBook(c.slug);
  const read = paid && readable(b) ? `/read/${c.slug}/${b.chapters[0].n}?bought=1` : null;

  return (
    <>
      <HeaderNew />
      {paid && c && <TrackPurchase id={s.id} cents={s.amount_total ?? 0} item={`${c.slug}_${s.metadata.format}`} name={`${c.name}: ${orderName(s.metadata.format)}`} />}
      <main className="bg-paper text-ink">
        <section className="wrap min-h-[70vh] pb-24 pt-[150px]">
          <h1 className="display max-w-[14ch] text-5xl md:text-7xl">{paid ? "You're in." : done ? "Your payment is on its way." : "Let's find your order."}</h1>
          {c ? (
            <p className="mt-7 max-w-[46ch] text-xl leading-relaxed text-mute md:text-2xl">
              {c.name}, {orderName(s.metadata.format)}.{" "}
              {paid
                ? read
                  ? `Sign in with the email you paid with${s.customer_details?.email ? `, ${s.customer_details.email},` : ""} and your chapters open.`
                  : "We'll email you your next step."
                : "Bank payments take a few days to clear. We'll email you your next step as soon as yours does."}
            </p>
          ) : (
            <p className="mt-7 max-w-[46ch] text-xl leading-relaxed text-mute md:text-2xl">
              We can&apos;t see an order on this page. If you just paid, you&apos;re fine: write to us and we&apos;ll sort it out.
            </p>
          )}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            {read && (
              <Link href={read} className="btn-iris">
                Start reading
              </Link>
            )}
            <Link href={c ? `/courses/${c.slug}#chapters` : "/catalog"} className="btn-ink">
              {c ? "See what's inside" : "Back to the catalog"}
            </Link>
            <a href={`mailto:${ENROLL_EMAIL}`} className="font-semibold text-accent underline underline-offset-4">
              Questions? {ENROLL_EMAIL}
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
