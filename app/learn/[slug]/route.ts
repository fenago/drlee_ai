import fs from "fs";
import path from "path";

// Each free lesson is a whole page built with the masterclass chapter builder
// (see lessons/README.md). This serves public/learn-pages/<slug>.html at /learn/<slug>,
// read once at build time, so every lesson is a static page.
const dir = path.join(process.cwd(), "public/learn-pages");

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return fs.readdirSync(dir).filter((f) => f.endsWith(".html")).map((f) => ({ slug: f.slice(0, -5) }));
}

export function GET(_req: Request, { params }: { params: { slug: string } }) {
  const html = fs.readFileSync(path.join(dir, `${params.slug}.html`), "utf8");
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
