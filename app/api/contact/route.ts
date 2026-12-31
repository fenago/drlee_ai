import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { ENROLL_EMAIL } from "@/lib/catalog";
import { sizes, topics } from "@/lib/consulting";
import { report } from "@/lib/report";

export const dynamic = "force-dynamic";

// A free audit request (/consulting) or a message (/contact). Nothing is stored: Dr. Lee gets an email and can reply to it.
const MAIL_FROM = "socrates73@gmail.com";
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  const b = await req.json().catch((): null => null);
  const line = (k: string, n: number) => String(b?.[k] ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  if (line("website_url", 300)) return NextResponse.json({ ok: true }); // a field only robots fill in
  const audit = b?.kind === "audit";
  const name = line("name", 100), email = line("email", 200), message = String(b?.message ?? "").trim().slice(0, 2000);
  const company = line("company", 150), size = line("size", 20), topic = line("topic", 20);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Please add your name and email.");
  if (audit && !company) return bad("Please add your business name.");
  if (audit && !Object.keys(sizes).includes(size)) return bad("Please pick how many people work there.");
  if (!audit && !Object.keys(topics).includes(topic)) return bad("Please pick what it's about.");
  if (!message) return bad(audit ? "Please tell us what eats up time or slips through the cracks." : "Please write a message.");
  if (!process.env.GMAIL_APP_PASSWORD) return bad("The form isn't working right now. Please email us instead.", 503);
  const details = audit
    ? [`Business: ${company}`, `Website: ${line("site", 300) || "not given"}`, `People: ${sizes[size]}`, `Phone: ${line("phone", 40) || "not given"}`]
    : [`About: ${topics[topic]}`];
  try {
    const mail = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, connectionTimeout: 8000, auth: { user: MAIL_FROM, pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, "") } });
    await mail.sendMail({
      from: { name: "DrLee.ai", address: MAIL_FROM },
      to: ENROLL_EMAIL,
      replyTo: email,
      subject: audit ? `Free audit request: ${company} (${name})` : `Message from ${name}: ${topics[topic]}`,
      text: [
        audit ? `${name} wants a free audit.` : `${name} wrote to you from the contact page.`,
        "",
        `Email: ${email}`,
        ...details,
        `Came from: ${line("from", 200) || "no campaign link"}`,
        "",
        audit ? "What eats up time or slips through the cracks:" : "Message:",
        message,
        "",
        "Replying to this email writes to them.",
      ].join("\n"),
    });
  } catch (e) {
    await report(audit ? "audit request" : "contact message", e);
    return bad("That didn't send. Please try again, or email us.", 502);
  }
  return NextResponse.json({ ok: true });
}
