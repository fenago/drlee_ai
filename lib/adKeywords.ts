import { CatalogClass, classes } from "@/lib/catalog";
import { AdDraft, Keyword, KeywordSummary, LIMITS, Ranked, typicalBid } from "@/lib/ads";

// Server only, because it reads the whole catalog: what to ask Google about a class, how well each answer fits it, and a first draft of the ad.

const SKIP = new Set("a an and the of for to in on with your you own from by at is it that this into how what build make using use or as".split(" "));
const stem = (w: string) => (w.length > 3 ? w.replace(/ies$/, "y").replace(/([^s])s$/, "$1") : w);
const words = (t: string) => (t.toLowerCase().match(/[a-z0-9][a-z0-9+#.]*/g) ?? []).map((w) => w.replace(/\.$/, "")).filter((w) => !SKIP.has(w)).map(stem);
/** The same words in any order count as the same search. */
const key = (t: string) => Array.from(new Set(words(t))).sort().join(" ");
/** Someone typing these wants a class. */
const LEARN = new Set("course class training learn learning tutorial certification certificate bootcamp masterclass workshop program".split(" ").map(stem));
/** And these usually don't buy one. */
const NOPE = new Set("free job salary internship hiring meaning definition login download pdf reddit wiki stock".split(" ").map(stem));

const vocab = new Map(
  classes.map((c) => {
    const v = new Map<string, number>();
    const add = (t: string, n: number) => words(t).forEach((w) => v.set(w, Math.max(n, v.get(w) ?? 0)));
    add(c.subtitle, 0.6);
    add(c.leaveWith, 0.6);
    c.tech.forEach((t) => add(t, 0.9));
    add(c.name, 0.9);
    add(c.topic, 1);
    return [c.slug, v] as const;
  })
);
const df = new Map<string, number>();
vocab.forEach((v) => v.forEach((_, w) => df.set(w, (df.get(w) ?? 0) + 1)));
/** A word most classes share, like "AI", says less than one only this class has. */
const weight = (w: string) => Math.log(1 + classes.length / (df.get(w) ?? 1));

/** 0 to 100: how much of what they typed is what this class teaches. */
export function fitScore(text: string, slug: string): number {
  const v = vocab.get(slug)!;
  const all = words(text);
  const topic = all.filter((w) => !LEARN.has(w) || v.has(w));
  if (!topic.length) return 0;
  let have = 0, total = 0;
  for (const w of topic) {
    total += weight(w);
    have += weight(w) * (v.get(w) ?? 0);
  }
  // A lone common word, like "AI", fits every class here, so it can't count as a strong match for one.
  let s = (have / total) * Math.min(1, have / 2.8) * 85;
  if (s > 25 && all.some((w) => LEARN.has(w))) s += 15;
  if (all.some((w) => NOPE.has(w))) s *= 0.4;
  return Math.round(Math.min(100, s));
}

export function rank(rows: Keyword[], slug: string): Ranked[] {
  const chosen = new Set((asks[slug] ?? []).map(key));
  const list = rows.map((r): Ranked => {
    // One of the searches chosen by hand for this class is always a strong match.
    const score = Math.max(fitScore(r.text, slug), chosen.has(key(r.text)) ? 85 : 0);
    return { ...r, score, fit: score >= 65 ? "Strong" : score >= 40 ? "Good" : "Loose", pick: false };
  });
  // First ones to try: chosen by hand, then the ones that fit, get searched, come from people after a class, and aren't the priciest.
  const wantsClass = (r: Ranked) => words(r.text).some((w) => LEARN.has(w));
  const worth = (r: Ranked) => (chosen.has(key(r.text)) ? 1e6 : 1) * (wantsClass(r) ? 2 : 1) * (r.score * Math.log10((r.avg ?? 0) + 1)) / Math.sqrt(((r.low ?? 5) + (r.high ?? 15)) / 2 + 1);
  list
    .filter((r) => r.fit !== "Loose" && (r.avg ?? 0) >= 10)
    .sort((a, b) => worth(b) - worth(a))
    // "ai for marketing" and "marketing ai" are one search to Google, so only one of them gets a place.
    .filter((r, i, all) => all.findIndex((x) => key(x.text) === key(r.text)) === i)
    .slice(0, 8)
    .forEach((r) => (r.pick = true));
  return list.sort((a, b) => b.score - a.score || (b.avg ?? 0) - (a.avg ?? 0));
}

export function summary(rows: Ranked[], slug: string, at: string): KeywordSummary {
  const fits = rows.filter((r) => r.fit !== "Loose");
  const bid = typicalBid(fits);
  const best = rows.filter((r) => r.pick).sort((a, b) => b.score - a.score || (b.avg ?? 0) - (a.avg ?? 0))[0];
  return { slug, at, fits: fits.length, searches: fits.reduce((n, r) => n + (r.avg ?? 0), 0), low: bid?.low ?? null, high: bid?.high ?? null, best: best?.text ?? null };
}

// Searches a buyer would type that the class page's own words miss.
const asks: Record<string, string[]> = {
  "vibe-marketing": ["vibe marketing", "vibe marketing course", "ai marketing course", "ai marketing agents", "ai marketing automation", "ai for marketing", "learn ai marketing", "ai marketing team", "ai digital marketing course", "ai agents for marketing"],
  "get-traffic-to-your-app": ["lovable seo", "vibe coding seo", "claude seo", "claude code seo", "claude marketing skills", "claude marketing agent", "how to market my app", "how to promote my app", "how to get users for my app", "app marketing course", "lovable marketing", "replit seo", "base44 seo", "claude code marketing"],
};
/** What to ask Google about: the class's own technical words, on their own and as a course. Google takes 20 at most. */
export function seeds(c: CatalogClass, extra: string[] = []): string[] {
  const clean = (t: string) => t.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9+#. ]/g, " ").replace(/\s+/g, " ").trim();
  const topic = clean(c.topic.split(/[:,]/)[0]);
  const tech = c.tech.map(clean);
  // A tool's name on its own, like "Lighthouse", brings back buildings by the sea.
  const all = [...extra.map(clean), ...(asks[c.slug] ?? []), topic, `${topic} course`, clean(c.name.split(":")[0]), ...tech.filter((t) => t.includes(" ")).slice(0, 8), ...tech.slice(0, 6).map((t) => `${t} course`)];
  return Array.from(new Set(all)).filter((t) => t && t.length <= 80 && t.split(" ").length <= 10).slice(0, 20);
}

// Written by hand where a class is being advertised. Everything here is on the class's own page.
const drafts: Record<string, AdDraft> = {
  "vibe-marketing": {
    headlines: ["Build Your AI Marketing Team", "Vibe Marketing Masterclass", "AI Agents That Do Marketing", "No Coding Needed", "60 Hours, Self-Paced", "Taught by Dr. Ernesto Lee", "14-Day Money-Back Guarantee", "Bring Your Own Website", "Agents for Search and Social", "You're the Boss of the Team"],
    descriptions: ["Build AI agents that research, write, post and measure, all to bring people to your site.", "No coding. Bring a website or a social account and leave with a working marketing team.", "Agents in your voice, connected to your real numbers. Taught by Dr. Ernesto Lee."],
  },
  "get-traffic-to-your-app": {
    headlines: ["Get Traffic to Your App", "You Built It. Now Get Visitors", "Traffic for Vibe-Coded Apps", "Your Own AI Marketing Team", "AI Agents for SEO and Ads", "Run a Real Campaign", "Set Up, Track and Grow", "Use It on Your Own App", "Taught by Dr. Ernesto Lee", "14-Day Money-Back Guarantee", "Read the First Chapter Free"],
    descriptions: ["You vibe coded an app. Now build the AI marketing team that brings people to it.", "AI agents do the SEO, ads and tracking work. You run a real campaign, start to finish.", "Find what people search for, get found, get featured, test an ad, and see what worked."],
  },
};
/** A first draft of the ad. Lines that would be too long for Google are left out, never cut. */
export function draft(c: CatalogClass): AdDraft {
  if (drafts[c.slug]) return drafts[c.slug];
  const { headline: H, description: D } = LIMITS;
  const uniq = (a: (string | false | null)[], max: number, n: number) => {
    const seen = new Set<string>();
    return a.filter((t): t is string => !!t && t.length <= max && !seen.has(t.toLowerCase()) && !!seen.add(t.toLowerCase())).slice(0, n);
  };
  return {
    headlines: uniq([...c.name.split(": "), c.topic, ...c.tech.slice(0, 4).map((t) => `Learn ${t}`), /no coding/i.test(c.need) && "No Coding Needed", !!c.hours && `${c.hours} Hours, Self-Paced`, "Taught by Dr. Ernesto Lee", "Learn It by Building It", "Hands-On AI Masterclass", "Bring Your Own Project"], H, 10),
    descriptions: uniq([c.subtitle, c.promise, `You leave with: ${c.leaveWith}`, "Learn by building your own project, step by step. Taught by Dr. Ernesto Lee.", "Plain words, short chapters and a real build in every one. See what's inside."], D, 4),
  };
}
