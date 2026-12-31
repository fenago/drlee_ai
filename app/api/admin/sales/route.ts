import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { orderName } from "@/lib/catalog";
import type { Sale } from "@/lib/admin";
import { withStripe } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

const PAGES = 5; // 500 checkouts, newest first

// Sales come straight from Stripe, so this page and Stripe can't disagree.
export const GET = (req: NextRequest) =>
  withStripe(req, async (stripe) => {
    const sales: Sale[] = [];
    let after: string | undefined;
    let more = true;
    for (let i = 0; i < PAGES && more; i++) {
      const page: Stripe.ApiList<Stripe.Checkout.Session> = await stripe.checkout.sessions.list({ limit: 100, starting_after: after });
      for (const s of page.data) {
        // Anything without a masterclass was sold somewhere else.
        if (!s.metadata?.masterclass) continue;
        sales.push({
          id: s.id,
          at: s.created,
          name: s.customer_details?.name ?? "",
          email: (s.customer_details?.email ?? "").toLowerCase(),
          what: s.metadata.name ?? s.metadata.masterclass,
          format: orderName(s.metadata.format),
          cents: s.amount_total ?? 0,
          offCents: s.total_details?.amount_discount ?? 0,
          status: s.status === "complete" ? (s.payment_status === "unpaid" ? "clearing" : "paid") : s.status === "open" ? "open" : "unfinished",
          ...(s.metadata.ad_campaign ? { ad: { campaign: s.metadata.ad_campaign, term: s.metadata.ad_term ?? "" } } : {}),
        });
      }
      more = page.has_more;
      after = page.data.at(-1)?.id;
    }
    return NextResponse.json({ sales, more });
  });
