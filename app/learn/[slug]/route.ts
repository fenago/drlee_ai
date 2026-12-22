import fs from "fs";
import path from "path";
import { rememberScript } from "@/lib/partners";

// Each free lesson is a whole page built with the masterclass chapter builder
// (see lessons/README.md). This serves public/learn-pages/<slug>.html at /learn/<slug>.
// It reads the file on each request (next.config.js bundles the files with this route), and
// lets Netlify's edge keep a copy only until the next deploy, so an updated lesson shows at once.
const dir = path.join(process.cwd(), "public/learn-pages");

export const dynamic = "force-dynamic";

export function GET(_req: Request, { params }: { params: { slug: string } }) {
  const file = path.join(dir, `${params.slug}.html`);
  if (!/^[a-z0-9-]+$/.test(params.slug) || !fs.existsSync(file)) return new Response("Not found", { status: 404 });
  // The same partner-link memory the rest of the site has (components/site/RememberPartner.tsx).
  const html = fs.readFileSync(file, "utf8").replace("</body>", `<script>${rememberScript}</script></body>`);
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      "netlify-cdn-cache-control": "public, s-maxage=3600",
    },
  });
}
