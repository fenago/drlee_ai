import { createHash, createHmac, timingSafeEqual } from "crypto";

/** What a quiz receipt says. The code at its end is worked out from everything else, with a secret only the server has. */
export type Receipt = { quiz: string; name: string; score: string; when: string; attempt: string; browser: string };

// QUIZ_SECRET if it's set. Otherwise a key made from a secret the site already has, used for nothing else.
const base = process.env.QUIZ_SECRET || process.env.STRIPE_WEBHOOK_SECRET || "";
export const ready = () => base.length > 0;
const key = () => createHmac("sha256", base).update("drlee.ai quiz receipts v1").digest();

const LETTERS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // no I, L, O or U, so a code can be read off a screenshot
const short = (b: Buffer, n: number) => Array.from(b.subarray(0, n), (x) => LETTERS[x & 31]).join("");

export const browserCode = (id: string) => short(createHash("sha256").update("browser:" + id).digest(), 6);
export const codeFor = (r: Receipt) =>
  short(createHmac("sha256", key()).update(JSON.stringify([r.quiz, r.name, r.score, r.when, r.attempt, r.browser])).digest(), 12).replace(/(.{4})(?=.)/g, "$1-");
export const cleanName = (s: unknown) => (typeof s === "string" ? s.normalize("NFC").replace(/[|\p{C}]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "");
export const lineFor = (r: Receipt) => [r.quiz, r.name, r.score, r.when, `try ${r.attempt}`, `browser ${r.browser}`, codeFor(r)].join(" | ");

/** Reads a receipt line back and says whether this server really made it, unchanged. */
export function readLine(line: string): { receipt: Receipt; real: boolean } | null {
  const p = line.split("|").map((x) => x.replace(/\s+/g, " ").trim());
  if (p.length !== 7) return null;
  const receipt: Receipt = { quiz: p[0], name: p[1].normalize("NFC"), score: p[2], when: p[3], attempt: p[4].replace(/^try /i, ""), browser: p[5].replace(/^browser /i, "").toUpperCase() };
  const want = Buffer.from(codeFor(receipt)), got = Buffer.from(p[6].toUpperCase());
  return { receipt, real: want.length === got.length && timingSafeEqual(want, got) };
}
