import type { Page } from "./fetchPublic";

// Reads a page the way a simple crawler does: the first HTML the server sends, with no JavaScript run.
export type Result = "good" | "fix" | "look";
export type Check = { id: string; name: string; result: Result; found: string; why: string; fix?: string };
export type Report = { url: string; host: string; sees: string; words: number; checks: Check[]; good: number };

const decode = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (m, e: string) => {
    if (e[0] === "#") { const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1)); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ""; }
    return ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " } as Record<string, string>)[e.toLowerCase()] ?? m;
  });
const tidy = (s: string) => decode(s).replace(/\s+/g, " ").trim();
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).trimEnd()}…` : s);

function attrs(tag: string) {
  const out: Record<string, string> = {}, re = /([a-z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi;
  for (let m = re.exec(tag); m; m = re.exec(tag)) out[m[1].toLowerCase()] ??= m[2] ?? m[3] ?? m[4] ?? "";
  return out;
}

const HIDDEN = ["script", "style", "noscript", "template", "svg"];

/**
 * Walks the HTML once, from front to back, so a huge or broken page can't slow the server down.
 * Gives back the meta tags, the title, the first main heading, and the words outside scripts and styles.
 */
export function readHtml(html: string) {
  const low = html.toLowerCase(), metas: Record<string, string>[] = [], text: string[] = [];
  let title: string | null = null, h1: string | null = null, h1From = -1, head = false, at = 0;
  const after = (what: string, from: number) => { const k = low.indexOf(what, from); return k < 0 ? html.length : k + what.length; };
  while (at < html.length) {
    const lt = html.indexOf("<", at);
    if (lt !== at && !head) text.push(html.slice(at, lt < 0 ? html.length : lt));
    if (lt < 0) break;
    if (low.startsWith("<!--", lt)) { at = after("-->", lt + 4); continue; }
    const name = /^<(\/?[a-z][a-z0-9]*)/.exec(low.slice(lt, lt + 24))?.[1];
    if (!name) {
      const skip = /^<[!/?]/.test(low.slice(lt, lt + 2)); // a doctype or a broken tag; anything else is a plain "<"
      if (!skip && !head) text.push("<");
      at = skip ? after(">", lt) : lt + 1;
      continue;
    }
    let end = lt + name.length + 1; // the tag's own ">", stepping over any inside quotes
    while (end < html.length && html[end] !== ">") {
      const q = html[end];
      if (q === '"' || q === "'") { const k = html.indexOf(q, end + 1); if (k < 0) { end = html.length; break; } end = k; }
      end++;
    }
    const tag = html.slice(lt, Math.min(end, lt + 4000));
    at = end + 1;
    if (name === "meta") metas.push(attrs(tag));
    else if (name === "head") head = true;
    else if (name === "/head" || name === "body") head = false;
    else if (name === "title" && title === null) { const k = low.indexOf("</title", at); title = tidy(html.slice(at, k < 0 ? at : k)); if (k >= 0) at = after(">", k); }
    else if (name === "h1" && h1 === null && h1From < 0) h1From = text.length;
    else if (name === "/h1" && h1From >= 0 && h1 === null) h1 = tidy(text.slice(h1From).join(" "));
    else if (HIDDEN.includes(name) && !tag.endsWith("/")) { const k = low.indexOf(`</${name}`, at); at = k < 0 ? html.length : after(">", k); }
    if (!head) text.push(" ");
  }
  return { metas, title: title ?? "", h1: h1 ?? "", text: tidy(text.join("")) };
}

const SHARED = /(^|\.)(lovable\.app|replit\.app|repl\.co|vercel\.app|netlify\.app|bolt\.host|base44\.app|pages\.dev|web\.app|firebaseapp\.com|github\.io|onrender\.com|streamlit\.app|v0\.app|run\.app|glide\.page|softr\.app)$/i;
const DEFAULT_TITLE = /^(vite( \+ .*)?( app)?|react app|create next app|next\.js app|lovable app|my (google ai studio )?app|untitled|home|index|app|document|new project|blank-project)$/i;
const AI_BOTS = ["OAI-SearchBot", "GPTBot", "ClaudeBot", "PerplexityBot"];

/** The first sitemap named in robots.txt. */
export const listedSitemap = (txt: string) => txt.match(/^[ \t]{0,9}sitemap[ \t]{0,9}:[ \t]{0,9}(\S{1,500})/im)?.[1] ?? null;

/** Whether robots.txt keeps a bot off this path. Follows the longest matching rule, as Google does. */
export function robotsBlocks(txt: string, bot: string, path = "/") {
  const groups: { bots: string[]; rules: [boolean, string][] }[] = [];
  let open = false;
  for (const raw of txt.split(/\r?\n/)) {
    const m = raw.slice(0, 500).replace(/#.*/, "").match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === "user-agent") {
      if (!open) groups.push({ bots: [], rules: [] });
      groups[groups.length - 1].bots.push(m[2].toLowerCase());
      open = true;
    } else if (key === "allow" || key === "disallow") {
      open = false;
      if (groups.length && m[2]) groups[groups.length - 1].rules.push([key === "allow", m[2]]);
    }
  }
  const own = groups.filter((g) => g.bots.includes(bot.toLowerCase()));
  const rules = (own.length ? own : groups.filter((g) => g.bots.includes("*"))).flatMap((g) => g.rules);
  const hits = rules.filter(([, p]) => {
    const end = p.endsWith("$");
    // Matched piece by piece, not with a pattern built from the file, so a strange robots.txt can't slow us down.
    const parts = (end ? p.slice(0, -1) : p).split("*");
    let at = 0;
    for (let i = 0; i < parts.length; i++) {
      const k = i ? path.indexOf(parts[i], at) : path.startsWith(parts[0]) ? 0 : -1;
      if (k < 0) return false;
      at = k + parts[i].length;
    }
    return !end || at === path.length || (parts.length > 1 && path.endsWith(parts[parts.length - 1]));
  }).sort((a, b) => b[1].length - a[1].length || Number(b[0]) - Number(a[0]));
  return hits.length ? !hits[0][0] : false;
}

export function checkApp(page: Page, robots: Page | null, sitemap: Page | null): Report {
  const u = new URL(page.url), html = page.body, host = u.hostname;
  const { metas, title, h1, text } = readHtml(html);
  const meta = (name: string) => tidy(metas.find((m) => (m.name ?? m.property ?? "").toLowerCase() === name)?.content ?? "");
  const words = text ? text.split(" ").length : 0;
  const desc = meta("description"), image = meta("og:image");
  const lovable = /\.lovable\.app$/i.test(host) || /lovable/i.test(String(page.headers["x-powered-by"] ?? "")) || /cdn\.gpteng\.co|lovable-uploads|lovable\.dev/i.test(html);
  const txt = robots && robots.status === 200 && !/^\s*</.test(robots.body) ? robots.body : "";
  const listed = listedSitemap(txt);
  const hasMap = !!sitemap && sitemap.status === 200 && /<(urlset|sitemapindex)\b/i.test(sitemap.body);
  const no = [meta("robots"), meta("googlebot"), String(page.headers["x-robots-tag"] ?? "")].some((v) => /\b(noindex|none)\b/i.test(v));
  const path = u.pathname + u.search;
  const googleOut = robotsBlocks(txt, "Googlebot", path), bingOut = robotsBlocks(txt, "bingbot", path);
  const aiOut = AI_BOTS.filter((b) => robotsBlocks(txt, b, path));
  const checks: Check[] = [];
  const add = (id: string, name: string, result: Result, found: string, why: string, fix?: string) => checks.push({ id, name, result, found, why, ...(result === "good" ? {} : { fix }) });

  add("index", "Permission to be listed", no ? "fix" : "good",
    no ? "The page carries a \"noindex\" instruction, which tells search engines to leave it out." : "Nothing on the page tells search engines to stay away.",
    "One hidden line can keep a page out of Google completely.",
    "Remove the noindex instruction from the public pages, wherever it is set: the robots meta tag or the X-Robots-Tag header. Keep it on private pages such as the admin and account screens.");

  add("robots", "robots.txt", googleOut || bingOut ? "fix" : aiOut.length ? "look" : "good",
    googleOut || bingOut ? `robots.txt keeps ${[googleOut && "Google", bingOut && "Bing"].filter(Boolean).join(" and ")} off this page.` : aiOut.length ? `Google and Bing can read it, but robots.txt turns away ${aiOut.join(", ")}.` : txt ? "robots.txt lets Google, Bing and the main AI crawlers in." : "There's no robots.txt, which counts as an open door.",
    "robots.txt is the note on the door that crawlers read first.",
    googleOut || bingOut ? "Change robots.txt so Googlebot and bingbot may crawl the public pages." : `If you want AI assistants to be able to read the site, change robots.txt to allow ${aiOut.join(", ")}. If blocking them was a choice, leave it.`);

  // Few words plus scripts means the page is probably built in the browser. Few words and no scripts is just a short page.
  const thin = words < 40, scripted = /<script\b/i.test(html);
  add("words", "Words before the app loads", !thin ? "good" : lovable ? "look" : "fix",
    thin ? `The first HTML your server sends has ${words ? `only ${words} word${words === 1 ? "" : "s"}` : "no words"} to read.${scripted ? " If you see more when you open it, the rest is added later by JavaScript." : " It's a very short page."}${lovable ? " This looks like a Lovable app. Lovable says it sends finished pages to verified search and AI crawlers, so they may see more than we do." : ""}` : `${words.toLocaleString("en-US")} words are in the first HTML your server sends.`,
    "Google can run JavaScript, though it may take longer. Many AI crawlers don't run it at all, so to them the page is close to blank.",
    !scripted ? "Add words that say what the app does, who it's for and how it works, in the page itself." : lovable ? "Ask Lovable whether this project uses server-side rendering, and to upgrade it if it doesn't. Then use Google Search Console's URL Inspection to see the page as Google does." : "Make the public pages (home, pricing, about, help) arrive as finished HTML, with server-side rendering or static generation, so the main text is in the page source before any JavaScript runs. Leave the signed-in app as it is.");

  const generic = DEFAULT_TITLE.test(title);
  add("title", "Page title", !title || generic ? "fix" : title.length < 15 || title.length > 70 ? "look" : "good",
    !title ? "There's no title." : generic ? `The title is "${cut(title, 80)}", which says nothing about what you made.` : `"${cut(title, 100)}" (${title.length} characters)`,
    "The title is usually the blue link people see in search results. It's your first line of advertising.",
    "Write a page title of about 30 to 60 characters that says what the app does and who it's for, with the app's name at the end. Give every public page a different one.");

  add("description", "Page description", !desc ? "fix" : desc.length < 50 || desc.length > 170 ? "look" : "good",
    desc ? `"${cut(desc, 180)}" (${desc.length} characters)` : "There's no meta description.",
    "Search engines often show it under your title. Without one, they pick a piece of the page themselves.",
    "Add a meta description of about 70 to 155 characters that says what the visitor gets, in plain words, to every public page.");

  add("heading", "Main heading", h1 ? "good" : thin && scripted ? "look" : "fix",
    h1 ? `"${cut(h1, 120)}"` : thin && scripted ? "No main heading in the first HTML. It may appear once the app loads." : "There's no main heading (h1).",
    "A visitor decides in seconds. The main heading tells people and crawlers what this page is.",
    "Give each public page one h1 heading that says what the app does for the visitor, and make sure it's in the HTML the server sends.");

  add("sitemap", "Sitemap", hasMap ? "good" : "fix",
    hasMap ? `Found one at ${cut(sitemap!.url, 120)}.` : listed ? `robots.txt points to ${cut(listed, 100)}, but we couldn't read a sitemap there.` : sitemap?.status === 200 ? "/sitemap.xml opens, but it isn't a sitemap. Many apps send their home page for any address." : "There's no sitemap at /sitemap.xml.",
    "A sitemap is a list of your pages. You hand it to Google Search Console and Bing so they don't have to guess.",
    "Create a real sitemap.xml that lists every public page with its full address, served as XML, and add a \"Sitemap:\" line to robots.txt. Leave out private pages.");

  const phone = /width\s*=\s*device-width/i.test(meta("viewport"));
  add("phone", "Phone setup", phone ? "good" : "fix",
    phone ? "The page tells phones to use their own width." : "The page doesn't tell phones how wide to draw it, so it may show up tiny.",
    "Google looks at the phone version of your page first.",
    "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> to every page, then check the layout at 390 pixels wide.");

  add("share", "Picture for shared links", image ? "good" : "fix",
    image ? "There's a picture for social posts and messages." : "Paste the link in a message and people see no picture.",
    "When someone shares your app, the picture does a lot of the work.",
    "Add Open Graph tags (og:title, og:description, og:image) to every public page, with a 1200 by 630 picture at a full https address.");

  const shared = SHARED.test(host);
  add("domain", "Your own address", shared ? "look" : "good",
    shared ? `It's on ${host}, an address you borrow from the company that hosts it.` : `${host} is its own address.`,
    "With your own domain, any links and reputation you earn stay with you if you change tools.",
    "Connect a custom domain, send the old address to it with a permanent redirect, and use the new address in the canonical tags, the sitemap and the share tags.");

  return { url: page.url, host, words, sees: cut(text, 420), checks, good: checks.filter((c) => c.result === "good").length };
}

/** One message to paste into Lovable, Replit, Claude Code or whatever built the app. */
export function fixPrompt(r: Report) {
  const todo = r.checks.filter((c) => c.result !== "good");
  if (!todo.length) return "";
  return [`My app is at ${r.url}. I want search engines and AI assistants to be able to find and read its public pages. Please fix these, one at a time, without changing how the app looks or works. Tell me what you changed after each one.`, "",
    ...todo.map((c, i) => `${i + 1}. ${c.name}: ${c.fix}`), "",
    "When you're done, show me the title, description and main heading of every public page in a table, and tell me anything you couldn't do."].join("\n");
}
