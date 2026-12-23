import { NextRequest, NextResponse } from "next/server";
import { chapterPage, PASS, withLinks } from "@/lib/bookAccess";
import { memberBooks } from "@/lib/memberBooks";
import { report } from "@/lib/report";

export const dynamic = "force-dynamic";

const PRIVATE = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

// Paid chapters. Free ones are plain pages in public/books and never reach this (see next.config.js).
// Without access, this sends people to /read/<masterclass>/<n>, where they can sign in or buy.
export async function GET(req: NextRequest, { params }: { params: { book: string; chapter: string } }) {
  const n = Number(params.chapter.match(/^chapter-(\d{1,3})$/)?.[1]);
  const found = Object.entries(memberBooks).find(([, b]) => b.book === params.book && b.chapters.some((c) => c.n === n));
  if (!found) return new Response("Not found", { status: 404 });
  const [course, b] = found;

  const token = req.cookies.get(PASS)?.value;
  try {
    const page = token ? await chapterPage(token, b, n) : null;
    // Its quiz is graded beside it, by app/books/[book]/quiz/route.ts, because the answers are private too.
    if (page) return new Response((await withLinks(token!, b, page)).replace(/<form class="quiz"/g, `$& data-grade="/books/${b.book}/quiz"`), { headers: { "Content-Type": "text/html; charset=utf-8", ...PRIVATE } });
  } catch (e) {
    await report("book chapter", e);
    return new Response("The chapter didn't load. Please try again in a minute.", { status: 502, headers: PRIVATE });
  }
  return new NextResponse(null, { status: 307, headers: { Location: `/read/${course}/${n}`, ...PRIVATE } });
}
