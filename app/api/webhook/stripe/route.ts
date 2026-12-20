import { NextResponse, NextRequest } from "next/server";
import Stripe from "stripe";
import { ENROLL_EMAIL, formatNames, FormatId } from "@/lib/catalog";

export const dynamic = "force-dynamic";

// The email buyers get stays off until Dr. Lee approves its wording.
const WELCOME_EMAIL_ON = false;

// Resend's shared sender. It can only write to the address that owns the Resend account, which is enough for sale
// alerts. Writing to buyers needs drlee.ai verified in Resend first, then change this to a drlee.ai address.
const FROM = "DrLee.ai <onboarding@resend.dev>";

// One plain-text email through Resend. The key makes sure a retry never sends the same email twice.
async function send(key: string, to: string, replyTo: string, subject: string, text: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    cache: "no-store",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({ from: FROM, to, reply_to: replyTo, subject, text }),
  });
  if (!r.ok) throw new Error(`email ${r.status}: ${(await r.text()).slice(0, 200)}`);
}

// Only checks signatures, which needs no key.
const signer = new Stripe("unused", { apiVersion: "2023-08-16", typescript: true });

const dollars = (cents: number | null) => `$${((cents ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

// Stripe calls this when someone pays. If anything fails we answer with an error, and Stripe tries again later.
export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) return NextResponse.json({ error: "Webhook secret isn't set." }, { status: 503 });
  if (!process.env.RESEND_API_KEY) return NextResponse.json({ error: "Email isn't set up." }, { status: 503 });

  let event: Stripe.Event;
  try {
    event = signer.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ error: "Not signed by Stripe." }, { status: 400 });
  }

  // Cards pay right away. Bank payments finish days later and arrive as async_payment_succeeded.
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") return NextResponse.json({ ok: true });
  const s = event.data.object as Stripe.Checkout.Session;
  const { masterclass, name, format } = s.metadata ?? {};
  // "unpaid" is a bank payment still clearing. No masterclass means the sale came from somewhere else.
  if (s.payment_status === "unpaid" || !masterclass) return NextResponse.json({ ok: true });

  const buyer = s.customer_details;
  const formatName = formatNames[format as FormatId] ?? format;
  const project = s.custom_fields?.find((f) => f.key === "project")?.text?.value;
  try {
    await send(
      `sale-${s.id}`,
      ENROLL_EMAIL,
      buyer?.email ?? ENROLL_EMAIL,
      `New sale: ${name}, ${formatName} (${dollars(s.amount_total)})`,
      [
        `${buyer?.name ?? "Someone"} just joined ${name}, ${formatName}.`,
        "",
        `Paid: ${dollars(s.amount_total)}`,
        `Email: ${buyer?.email ?? "not given"}`,
        `Phone: ${buyer?.phone ?? "not given"}`,
        `What they want to build: ${project || "not given"}`,
        "",
        "Next: send them their access. Replying to this email writes to them.",
      ].join("\n")
    );
    if (WELCOME_EMAIL_ON && buyer?.email)
      await send(
        `welcome-${s.id}`,
        buyer.email,
        ENROLL_EMAIL,
        `You're in: ${name}`,
        [
          `Hi ${buyer.name?.split(" ")[0] ?? "there"},`,
          "",
          `You're in! I'm really glad you're joining ${name} (${formatName}).`,
          "",
          "I'll follow up with another email that has your access and where to start. In the meantime, keep thinking about what you want to build. The clearer that is, the more you'll get out of this.",
          "",
          "Got a question? Just hit reply.",
          "",
          "Dr. Lee",
        ].join("\n")
      );
  } catch (e) {
    console.error("stripe webhook:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Couldn't send the email." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
