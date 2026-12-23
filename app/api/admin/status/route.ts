import { NextRequest, NextResponse } from "next/server";
import { staffOnly } from "@/lib/adminAuth";
import { stripeFor } from "@/lib/pay";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Does our shared password match the one Supabase holds? An empty request changes nothing:
// Supabase checks the password first (401 if it's wrong), then turns the request down for having no email (400).
async function books(): Promise<"on" | "missing" | "mismatch" | "unknown"> {
  const secret = process.env.ENTITLEMENT_WEBHOOK_SECRET?.trim();
  if (!secret) return "missing";
  try {
    const r = await fetch(`${SUPABASE_URL}/functions/v1/grant-entitlement`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, "x-entitlement-secret": secret },
      body: "{}",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return r.status === 400 ? "on" : r.status === 401 ? "mismatch" : r.status === 503 ? "missing" : "unknown";
  } catch {
    return "unknown";
  }
}

// Says only whether each key is there. Never the key.
export async function GET(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  return NextResponse.json({
    checkout: !!stripeFor(req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? ""),
    posthog: !!process.env.POSTHOG_KEY,
    sentry: !!process.env.SENTRY_TOKEN,
    alerts: !!process.env.STRIPE_WEBHOOK_SECRET && !!process.env.GMAIL_APP_PASSWORD,
    books: await books(),
  });
}
