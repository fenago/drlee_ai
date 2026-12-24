import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { ENROLL_EMAIL } from "@/lib/catalog";
import { adBudgets } from "@/lib/doneForYou";
import { report } from "@/lib/report";

export const dynamic = "force-dynamic";

// Someone applies for the done-for-you service. Nothing is stored: Dr. Lee gets an email and can reply to it.
const MAIL_FROM = "socrates73@gmail.com";

export async function POST(req: NextRequest) {
  const b = await req.json().catch((): null => null);
  const line = (k: string, n: number) => String(b?.[k] ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  const text = (k: string, n: number) => String(b?.[k] ?? "").trim().slice(0, n);
  if (line("website_url", 300)) return NextResponse.json({ ok: true }); // a field only robots fill in
  const name = line("name", 100), email = line("email", 200), app = line("app", 300), budget = line("budget", 20), about = text("about", 1500), goal = text("goal", 1500);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Please add your name and email." }, { status: 400 });
  if (!app) return NextResponse.json({ error: "Please add the link to your app or site." }, { status: 400 });
  if (!about || !goal) return NextResponse.json({ error: "Please tell us who your app is for and what you want to happen." }, { status: 400 });
  if (!Object.keys(adBudgets).includes(budget)) return NextResponse.json({ error: "Please pick an ad budget." }, { status: 400 });
  if (!process.env.GMAIL_APP_PASSWORD) return NextResponse.json({ error: "The form isn't working right now. Please email us instead." }, { status: 503 });
  try {
    const mail = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, connectionTimeout: 8000, auth: { user: MAIL_FROM, pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, "") } });
    await mail.sendMail({
      from: { name: "DrLee.ai", address: MAIL_FROM },
      to: ENROLL_EMAIL,
      replyTo: email,
      subject: `Done-for-you application: ${name}`,
      text: [
        `${name} wants you to get traffic to their app for them.`,
        "",
        `Email: ${email}`,
        `App or site: ${app}`,
        `Ad budget: ${adBudgets[budget]}`,
        "",
        "What it does and who it's for:",
        about,
        "",
        "What they want to happen:",
        goal,
        "",
        "They haven't paid anything. Replying to this email writes to them.",
      ].join("\n"),
    });
  } catch (e) {
    await report("done-for-you application", e);
    return NextResponse.json({ error: "That didn't send. Please try again, or email us." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
