import { NextRequest, NextResponse } from "next/server";
import { chapterPage, ownsBook, PASS } from "@/lib/bookAccess";
import { memberBook } from "@/lib/memberBooks";
import { report } from "@/lib/report";

export const dynamic = "force-dynamic";

const cookie = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/books" };

/** When this sign-in runs out. Only used to time the cookie: Supabase checks the sign-in itself. */
function secondsLeft(token: string) {
  try {
    return Math.floor(JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).exp - Date.now() / 1000);
  } catch {
    return 0;
  }
}

// Opens a paid chapter for someone who owns the book: checks them, then sets the cookie that /books reads.
export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  const body = await req.json().catch((): null => null);
  const b = typeof body?.course === "string" ? memberBook(body.course) : undefined;
  if (!b?.chapters.some((c) => c.n === body.n)) return NextResponse.json({ error: "That chapter isn't here." }, { status: 404 });
  const left = token ? secondsLeft(token) : 0;
  if (!token || left <= 0) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  try {
    const owns = await ownsBook(token, b);
    if (owns === "signed-out") return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
    if (!owns) return NextResponse.json({ access: false });
    if (!(await chapterPage(token, b, body.n))) throw new Error(`chapter ${body.n} of ${b.book} isn't in storage`);
    const r = NextResponse.json({ access: true });
    r.cookies.set(PASS, token, { ...cookie, maxAge: left });
    return r;
  } catch (e) {
    await report("book pass", e);
    return NextResponse.json({ error: "Couldn't open the chapter. Please try again in a minute." }, { status: 502 });
  }
}

// Signing out closes the book too.
export async function DELETE() {
  const r = NextResponse.json({ ok: true });
  r.cookies.set(PASS, "", { ...cookie, maxAge: 0 });
  return r;
}
