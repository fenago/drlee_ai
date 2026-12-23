import { report } from "@/lib/report";
import { NextResponse, NextRequest } from "next/server";
import Stripe from "stripe";
import nodemailer from "nodemailer";
import { ENROLL_EMAIL, formatNames, FormatId } from "@/lib/catalog";

export const dynamic = "force-dynamic";

// The email buyers get stays off until Dr. Lee approves its wording.
const WELCOME_EMAIL_ON = false;

// Mail goes out through Dr. Lee's Gmail, using a Google app password (not his real password).
const MAIL_FROM = "socrates73@gmail.com";

// One plain-text email. The fixed id lets mail apps spot a repeat if Stripe has to try again.
async function send(id: string, to: string, replyTo: string, subject: string, text: string) {
  const mail = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, connectionTimeout: 8000, auth: { user: MAIL_FROM, pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "") } });
  await mail.sendMail({ from: { name: "DrLee.ai", address: MAIL_FROM }, to, replyTo, subject, text, messageId: `<${id}@drlee.ai>` });
}

// Only checks signatures, which needs no key.
const signer = new Stripe("unused", { apiVersion: "2023-08-16", typescript: true });

const dollars = (cents: number | null) => `$${((cents ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

// Stripe calls this when someone pays. If anything fails we answer with an error, and Stripe tries again later.
export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) return NextResponse.json({ error: "Webhook secret isn't set." }, { status: 503 });
  if (!process.env.GMAIL_APP_PASSWORD) return NextResponse.json({ error: "Email isn't set up." }, { status: 503 });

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
        `Paid: ${dollars(s.amount_total)}${s.total_details?.amount_discount ? ` (a coupon took off ${dollars(s.total_details.amount_discount)})` : ""}`,
        `Email: ${buyer?.email ?? "not given"}`,
        `Phone: ${buyer?.phone ?? "not given"}`,
        `What they want to build: ${project || "not given"}`,
        ...(s.metadata?.partner ? [`Came through partner: ${s.metadata.partner} (their share shows on the admin's Partners page)`] : []),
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
    await report("stripe webhook", e);
    return NextResponse.json({ error: "Couldn't send the email." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
