import { report } from "@/lib/report";
import { NextResponse, NextRequest } from "next/server";
import { getClass } from "@/lib/catalog";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Saves a spot for one masterclass in the class_waitlist table in Supabase. Asking twice is fine and looks the same as once.
export async function POST(req: NextRequest) {
  const body = await req.json().catch((): null => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
  if (body.website) return NextResponse.json({ ok: true }); // hidden box only bots fill in
  const c = typeof body.slug === "string" ? getClass(body.slug) : undefined;
  if (!c?.waitlist) return NextResponse.json({ error: "That masterclass doesn't have a waitlist." }, { status: 400 });
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/class_waitlist`, {
      method: "POST",
      cache: "no-store",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ email, class_slug: c.slug }),
    });
    if (r.ok || r.status === 409) return NextResponse.json({ ok: true }); // 409: already has a spot
    await report("class waitlist", new Error(`${r.status} ${(await r.text()).slice(0, 200)}`));
  } catch (e) {
    await report("class waitlist", e);
  }
  return NextResponse.json({ error: "That didn't save. Please try again." }, { status: 502 });
}
