import { NextRequest, NextResponse } from "next/server";
import { memberFile, PASS } from "@/lib/bookAccess";
import { memberBooks } from "@/lib/memberBooks";
import { grade, type Quiz } from "@/lib/quiz";
import { ready } from "@/lib/receipt";
import { report } from "@/lib/report";

export const dynamic = "force-dynamic";
const bad = (error: string, status: number) => NextResponse.json({ error }, { status });

// Grades a paid chapter's quiz. The answers are in private storage beside the chapter, never in this repo.
export async function POST(req: NextRequest, { params }: { params: { book: string } }) {
  const b = Object.values(memberBooks).find((x) => x.book === params.book);
  const body = await req.json().catch((): null => null);
  if (!b || !/^[a-z0-9-]{1,80}$/.test(body?.quiz)) return bad("That quiz doesn't exist.", 404);
  if (!ready()) return bad("Receipts aren't switched on here yet.", 503);
  const again = "Your sign-in timed out. Open this chapter again in a new tab, then come back here and check your answers.";
  const token = req.cookies.get(PASS)?.value;
  if (!token) return bad(again, 401);
  try {
    const file = await memberFile(token, b, `quiz/${body.quiz}.json`);
    if (file === null) return bad(again, 401);
    const result = grade(JSON.parse(file) as Quiz, body);
    return NextResponse.json(result, { status: "error" in result ? 400 : 200, headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    await report("book quiz", e);
    return bad("The quiz didn't check. Please try again in a minute.", 502);
  }
}
