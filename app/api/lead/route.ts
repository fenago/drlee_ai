import { report } from "@/lib/report";
import { NextResponse, NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Adds an email to the email_signups table in Supabase. Signing up twice is fine and looks the same as once.
export async function POST(req: NextRequest) {
  const body = await req.json().catch((): null => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
  if (body.website) return NextResponse.json({ ok: true }); // hidden box only bots fill in
  const source = typeof body.source === "string" ? body.source.slice(0, 120) : "website";
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/email_signups`, {
      method: "POST",
      cache: "no-store",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ email, source }),
    });
    if (r.ok || r.status === 409) return NextResponse.json({ ok: true }); // 409: already on the list
    await report("email signup", new Error(`${r.status} ${(await r.text()).slice(0, 200)}`));
  } catch (e) {
    await report("email signup", e);
  }
  return NextResponse.json({ error: "That didn't save. Please try again." }, { status: 502 });
}
