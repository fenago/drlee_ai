import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";
import type { StaffRole } from "@/lib/admin";
import { stripeFor } from "@/lib/pay";
import { report } from "@/lib/report";

/** Calls a database function as the person who sent this request, so the database decides what they may do. */
export const asCaller = (req: NextRequest, fn: string, args: object = {}) =>
  fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, Authorization: req.headers.get("authorization") ?? "", "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
  });

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

/** Lets staff through and turns everyone else away. Every admin API route starts here. */
export async function staffOnly(req: NextRequest): Promise<{ role: StaffRole; log: (what: string, about: string) => Promise<void> } | NextResponse> {
  if (!/^Bearer \S+$/.test(req.headers.get("authorization") ?? "")) return fail(401, "Please sign in again.");
  const r = await asCaller(req, "my_site_role").catch((): null => null);
  if (!r) return fail(502, "Couldn't check your account. Please try again.");
  if (r.status === 401 || r.status === 403) return fail(401, "Please sign in again.");
  const role = r.ok ? await r.json().catch((): null => null) : null;
  if (role !== "manager" && role !== "admin" && role !== "super_admin") return fail(403, "This page is for staff.");
  return {
    role,
    log: async (what, about) => {
      const x = await asCaller(req, "admin_log", { what, about }).catch((): null => null);
      if (!x?.ok) console.error("admin log failed:", what, about);
    },
  };
}

/** Staff check plus a Stripe connection, with Stripe's errors turned into plain words. */
export async function withStripe(req: NextRequest, run: (stripe: Stripe, me: { role: StaffRole; log: (what: string, about: string) => Promise<void> }) => Promise<NextResponse>) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  const stripe = stripeFor(req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "");
  if (!stripe) return fail(503, "Stripe isn't connected here.");
  try {
    return await run(stripe, me);
  } catch (e) {
    if (e instanceof Stripe.errors.StripePermissionError)
      return fail(503, "The site's Stripe key isn't allowed to do this yet. In Stripe, edit the key named DrLee.ai website and set Coupons and Promotion Codes to Write.");
    if (e instanceof Stripe.errors.StripeInvalidRequestError) return fail(400, /already exists/i.test(e.message) ? "That code is already taken. Pick another one." : e.message);
    await report("admin stripe", e);
    return fail(502, "Stripe didn't answer. Please try again.");
  }
}
export { fail };
