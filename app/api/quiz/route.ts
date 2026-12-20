import { NextRequest, NextResponse } from "next/server";
import quizzes from "@/lib/quizzes.json";
import { browserCode, cleanName, lineFor, ready, readLine, type Receipt } from "@/lib/receipt";

export const dynamic = "force-dynamic";
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

type Quiz = { title: string; key: number[]; why: string[] };

// Grades a chapter quiz and signs the result, or checks receipts. Nothing about the reader is stored.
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
  const name = cleanName(body.name);
  if (!name) return bad("Type your name first, so the receipt is yours.");
  const picks: unknown = body.answers;
  if (!Array.isArray(picks) || picks.length !== quiz.key.length || !picks.every((x) => Number.isInteger(x) && x >= 0 && x < 10)) return bad("Answer every question first.");
  if (typeof body.browser !== "string" || !/^[\w-]{20,64}$/.test(body.browser)) return bad("This browser didn't identify itself. Reload the page and try again.");
  const attempt = Number.isInteger(body.attempt) && body.attempt > 0 && body.attempt < 1000 ? body.attempt : 1;

  const right = quiz.key.map((k, i) => k === picks[i]);
  const receipt: Receipt = {
    quiz: quiz.title,
    name,
    score: `${right.filter(Boolean).length}/${quiz.key.length}`,
    when: new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC",
    attempt: String(attempt),
    browser: browserCode(body.browser),
  };
  return NextResponse.json({ right, key: quiz.key, why: quiz.why, receipt, line: lineFor(receipt) });
}
