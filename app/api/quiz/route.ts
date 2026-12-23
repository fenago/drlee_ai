import { NextRequest, NextResponse } from "next/server";
import quizzes from "@/lib/quizzes.json";
import { grade, type Quiz } from "@/lib/quiz";
import { ready, readLine } from "@/lib/receipt";

export const dynamic = "force-dynamic";
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

// Grades a free chapter's quiz, or checks receipts. Paid chapters are graded by app/books/[book]/quiz/route.ts.
export async function POST(req: NextRequest) {
  const body = await req.json().catch((): null => null);
  if (!body) return bad("That didn't arrive properly. Please try again.");
  if (!ready()) return bad("Receipts aren't switched on here yet.", 503);

  if (typeof body.check === "string") {
    const lines = body.check.slice(0, 60000).split(/\r?\n/).map((l: string) => l.trim()).filter(Boolean).slice(0, 300);
    return NextResponse.json({ results: lines.map((line: string) => ({ line, ...(readLine(line) ?? { receipt: null, real: false }) })) });
  }

  const quiz = Object.prototype.hasOwnProperty.call(quizzes, body.quiz) ? (quizzes as Record<string, Quiz>)[body.quiz] : null;
  if (!quiz) return bad("That quiz doesn't exist.", 404);
  const result = grade(quiz, body);
  return NextResponse.json(result, { status: "error" in result ? 400 : 200 });
}
