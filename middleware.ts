import { NextResponse, type NextRequest } from "next/server";
import { lessons } from "@/lib/learn";

// Interactive free lessons are plain pages in public/learn-pages (see lessons/README.md).
// This serves them at /learn/<slug>, ahead of the app's own /learn/[slug] page.
const interactive = new Set(lessons.filter((l) => l.interactive).map((l) => l.slug));

export function middleware(req: NextRequest) {
  const slug = req.nextUrl.pathname.split("/")[2];
  if (interactive.has(slug)) return NextResponse.rewrite(new URL(`/learn-pages/${slug}.html`, req.url));
}

export const config = { matcher: "/learn/:slug" };
