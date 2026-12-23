import { NextRequest, NextResponse } from "next/server";
import { checkApp, listedSitemap } from "@/lib/appCheck";
import { fetchPublic, publicUrl } from "@/lib/fetchPublic";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// A light brake on repeat use. Each server copy counts on its own, which is enough to stop one person hammering it.
const seen = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now(), recent = (seen.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  if (seen.size > 5000) seen.clear();
  seen.set(ip, recent);
  return recent.length > 10;
}

const WHY: Record<string, string> = {
  ENOTFOUND: "We couldn't find that address. Check the spelling, and that the app is published.",
  EPRIVATE: "We can only check apps that are open to everyone on the internet.",
  ECONNREFUSED: "That address didn't answer. Is the app published?",
  ELOOP: "That address keeps sending us in circles, which would stop search engines too.",
};

/** Checks one public page. Nothing is saved. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch((): null => null);
  const url = typeof body?.url === "string" ? publicUrl(body.url) : null;
  if (!url) return NextResponse.json({ error: "Type your app's public address, like myapp.com. An address that only works on your computer (localhost) can't be checked." }, { status: 400 });
  const ip = req.headers.get("x-nf-client-connection-ip") ?? "unknown";
  if (tooMany(ip)) return NextResponse.json({ error: "That's a lot of checks. Give it a minute, then try again." }, { status: 429 });
  try {
    const page = await fetchPublic(url);
    if (page.status >= 400) {
      const shut = page.status === 401 || page.status === 403 || page.status === 429;
      return NextResponse.json({ error: shut ? `The app turned our checker away (code ${page.status}). It may need a sign-in, or its host may block automatic visitors.` : `That page answered with an error (code ${page.status}), so search engines can't list it either.` }, { status: 422 });
    }
    if (!/html/i.test(String(page.headers["content-type"] ?? "html"))) return NextResponse.json({ error: "That address opens a file, not a web page." }, { status: 422 });
    const root = new URL(page.url);
    const quiet = (u: URL | null) => (u ? fetchPublic(u, { max: 200_000, ms: 4000 }).catch((): null => null) : null);
    const [robots, plain] = await Promise.all([quiet(new URL("/robots.txt", root)), quiet(new URL("/sitemap.xml", root))]);
    let map = plain;
    if (!/<(urlset|sitemapindex)\b/i.test(plain?.body ?? "")) {
      const listed = robots?.status === 200 ? listedSitemap(robots.body) : null;
      if (listed) map = (await quiet(publicUrl(listed))) ?? plain;
    }
    return NextResponse.json(checkApp(page, robots, map));
  } catch (e) {
    const code = String((e as { code?: string }).code ?? (e as Error).name);
    return NextResponse.json({ error: WHY[code] ?? (/Abort|Timeout|ABORT/i.test(code) ? "The app took more than seven seconds to answer. A visitor would have left by now. Try once more, in case it was asleep." : "We couldn't open that address. Check that the app is published and its https certificate works.") }, { status: 422 });
  }
}
