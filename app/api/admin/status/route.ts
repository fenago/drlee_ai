import { NextRequest, NextResponse } from "next/server";
import { staffOnly } from "@/lib/adminAuth";
import { stripeFor } from "@/lib/pay";

export const dynamic = "force-dynamic";

// Says only whether each key is there. Never the key.
export async function GET(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  return NextResponse.json({
    checkout: !!stripeFor(req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? ""),
    posthog: !!process.env.POSTHOG_KEY,
    sentry: !!process.env.SENTRY_TOKEN,
    alerts: !!process.env.STRIPE_WEBHOOK_SECRET && !!process.env.GMAIL_APP_PASSWORD,
  });
}
