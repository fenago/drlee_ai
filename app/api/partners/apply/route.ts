import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { ENROLL_EMAIL } from "@/lib/catalog";
import { kinds } from "@/lib/partners";
import { report } from "@/lib/report";

export const dynamic = "force-dynamic";

// Someone asks to become a partner. Nothing is stored: Dr. Lee gets an email, and approves them on the admin's Partners page.
const MAIL_FROM = "socrates73@gmail.com";

export async function POST(req: NextRequest) {
  const b = await req.json().catch((): null => null);
  const t = (k: string, n = 300) => String(b?.[k] ?? "").trim().slice(0, n);
  if (t("website_url")) return NextResponse.json({ ok: true }); // a field only robots fill in
  const name = t("name", 100), email = t("email", 200), kind = t("kind", 20), where = t("where", 500), reach = t("reach", 100), how = t("how", 1500);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Please add your name and email." }, { status: 400 });
  if (!(kind in kinds)) return NextResponse.json({ error: "Please pick what describes you." }, { status: 400 });
  if (!where) return NextResponse.json({ error: "Please say where your audience is." }, { status: 400 });
  if (!process.env.GMAIL_APP_PASSWORD) return NextResponse.json({ error: "Applications aren't open yet. Please email us instead." }, { status: 503 });
  try {
    const mail = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, connectionTimeout: 8000, auth: { user: MAIL_FROM, pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, "") } });
    await mail.sendMail({
      from: { name: "DrLee.ai", address: MAIL_FROM },
      to: ENROLL_EMAIL,
      replyTo: email,
      subject: `Partner application: ${name} (${kinds[kind as keyof typeof kinds]})`,
      text: [
        `${name} wants to become a DrLee.ai partner.`,
        "",
        `Email: ${email}`,
        `What they are: ${kinds[kind as keyof typeof kinds]}`,
        `Where their audience is: ${where}`,
        `How big it is: ${reach || "not given"}`,
        "",
        "How they'd share the masterclasses:",
        how || "not given",
        "",
        "To approve them: open drlee.ai/admin/partners and add them. Replying to this email writes to them.",
      ].join("\n"),
    });
  } catch (e) {
    await report("partner application", e);
    return NextResponse.json({ error: "That didn't send. Please try again, or email us." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
