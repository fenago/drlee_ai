import { browserCode, cleanName, lineFor, type Receipt } from "@/lib/receipt";

export type Quiz = { title: string; key: number[]; why: string[] };

/** Grades a chapter quiz and signs the result. Nothing about the reader is stored. An error means something needs fixing first. */
export function grade(quiz: Quiz, body: { name?: any; answers?: unknown; browser?: unknown; attempt?: any }) {
  const name = cleanName(body.name);
  if (!name) return { error: "Type your name first, so the receipt is yours." };
  const picks: unknown = body.answers;
  if (!Array.isArray(picks) || picks.length !== quiz.key.length || !picks.every((x) => Number.isInteger(x) && x >= 0 && x < 10)) return { error: "Answer every question first." };
  if (typeof body.browser !== "string" || !/^[\w-]{20,64}$/.test(body.browser)) return { error: "This browser didn't identify itself. Reload the page and try again." };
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
  return { right, key: quiz.key, why: quiz.why, receipt, line: lineFor(receipt) };
}
