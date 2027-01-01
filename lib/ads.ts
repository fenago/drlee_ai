// The Google Ads side of the admin: shapes and sums shared by the pages and the server. Nothing secret in here.

/** One keyword with Google Keyword Planner's numbers. Money is in dollars. null means Google gave no number. */
export interface Keyword {
  text: string;
  /** Average searches a month. */
  avg: number | null;
  /** Newest month against two months earlier, in percent. */
  m3: number | null;
  /** Newest month against the same month last year, in percent. */
  yoy: number | null;
  competition: "Low" | "Medium" | "High" | null;
  /** Out of 100: how often your own ad showed for this search. */
  share: number | null;
  /** Top of page bid, low and high range. */
  low: number | null;
  high: number | null;
  /** Searches in each month, oldest first. */
  months: number[];
}
export type Fit = "Strong" | "Good" | "Loose";
export interface Ranked extends Keyword {
  fit: Fit;
  /** 0 to 100. */
  score: number;
  /** Worth trying first. */
  pick: boolean;
}
export interface KeywordSet {
  slug: string;
  source: "google" | "file" | null;
  at: string | null;
  rows: Ranked[];
}
export interface KeywordSummary {
  slug: string;
  at: string;
  fits: number;
  searches: number;
  low: number | null;
  high: number | null;
  best: string | null;
}

export type Missing =
  /** The site has no Google key. */
  | { state: "key" }
  /** The Google Ads API isn't switched on. */
  | { state: "off" }
  /** Google hasn't approved the project. need says which level. */
  | { state: "access"; need: "Explorer" | "Basic" }
  /** The site's identity isn't in any open Google Ads account. */
  | { state: "account"; email: string }
  /** It's in more than one, so somebody has to say which one pays. */
  | { state: "many"; accounts: string[] }
  | { state: "error"; text: string };

/** Somewhere an ad can show: a place in Google's own list (id), or a circle on the map (at: latitude, longitude, miles). */
export interface Place {
  name: string;
  id?: string;
  at?: [number, number, number];
  /** City, County, University and so on. */
  kind?: string;
  /** About how many people Google can reach there. */
  reach?: number;
}
export const EVERYWHERE: Place = { id: "2840", name: "United States" };
/** Four of these are in Google's list. The others aren't, so they're a one-mile circle around the campus. */
export const CAMPUSES: Place[] = [
  { id: "9060014", name: "Florida International University", kind: "University" },
  { id: "9060138", name: "University of Miami", kind: "University" },
  { id: "9060057", name: "Nova Southeastern University", kind: "University" },
  { id: "9060004", name: "Miami Dade College, North Campus", kind: "University" },
  { at: [26.371, -80.102, 1], name: "Florida Atlantic University, Boca Raton" },
  { at: [26.0803, -80.2344, 1], name: "Broward College, Davie" },
  { at: [25.8788, -80.1973, 1], name: "Barry University" },
  { at: [26.8436, -80.0787, 1], name: "Palm Beach State College, Palm Beach Gardens" },
];
export const placeKey = (p: Place) => p.id ?? (p.at ?? []).join();

export interface AdDraft {
  headlines: string[];
  descriptions: string[];
}
export interface AdPlan extends AdDraft {
  slug: string;
  keywords: string[];
  blocked: string[];
  /** Dollars for the whole campaign, not a day. */
  total: number;
  days: number;
  /** The most one click may cost, in dollars. */
  maxClick: number;
  /** Only people who are in, or regularly in, one of these see it. */
  places: Place[];
}

/** One ad campaign. visits, leads, checkouts and sales are added in the admin from Google Analytics and Stripe. */
export interface Campaign {
  id: string;
  name: string;
  slug: string | null;
  on: boolean;
  /** Google's own word for how it's doing. */
  status: string;
  why: string[];
  start: string;
  end: string;
  /** The most it can ever spend, or null if it has a daily budget. */
  total: number | null;
  daily: number | null;
  spentEver: number;
  spent: number;
  clicks: number;
  shown: number;
  /** What Google's ad check says. null if Google didn't answer. */
  review: Review | null;
  /** Out of 100 searches your ad could have shown for: how many it did, and why it missed the rest. */
  reach: { shown: number | null; budget: number | null; rank: number | null } | null;
}
export interface Review {
  is: "approved" | "limited" | "checking" | "refused" | "none";
  /** Google's own words for the rule, when there's a problem. */
  why: string[];
}
/** Name, times shown, clicks, spent. */
export type Slice = [string, number, number, number];
export type AdsData =
  | Missing
  | {
      state: "ready";
      account: { id: string; name: string; money: string; test: boolean };
      campaigns: Campaign[];
      /** Day, spent, clicks. */
      daily: [string, number, number][];
      keywords: { campaign: string; text: string; spent: number; clicks: number; shown: number; share: number | null; top: number | null; note: string }[];
      searches: { campaign: string; text: string; spent: number; clicks: number; shown: number; state: string }[];
      /** Each is null if Google didn't answer that one question. */
      devices: Slice[] | null;
      /** Always 24, from midnight, in the account's own time. */
      hours: Slice[] | null;
      places: Slice[] | null;
    };

/** Google's status words, in plain English. Keys are the words as report() sends them. */
const STATUS: Record<string, string> = {
  Eligible: "Your ad is on and can show whenever someone searches your keywords.",
  Learning: 'Your ad is on. "Learning" means Google is trying out bids to see what works. That\'s normal for a new ad. It can still show, but the first days are often slow.',
  Pending: "It's switched on, but it isn't showing yet.",
  Limited: "Your ad is on, but something is holding it back.",
  Ended: "Its dates are over, so it doesn't show anymore.",
  Paused: "It's switched off, so it costs nothing.",
  Misconfigured: "Something is set up wrong, so it can't show.",
  "Not eligible": "It can't show right now.",
};
const REASON: Record<string, string> = {
  "Budget constrained": "There are more searches than the budget can pay for.",
  "Search volume limited": "Not many people search for these keywords.",
  "Bidding strategy limited": "The most you'll pay for a click is low for these keywords.",
  "Bidding strategy constrained": "The most you'll pay for a click is low for these keywords.",
  "No keywords": "It has no keywords.",
  "Keywords paused": "Its keywords are switched off.",
};
export function plainStatus(c: Pick<Campaign, "on" | "status" | "why">): string {
  if (!c.on) return STATUS.Paused;
  return [STATUS[c.status] ?? `Google says: ${c.status}.`, ...c.why.map((w) => REASON[w]).filter(Boolean)].join(" ");
}
export function plainReview(r: Review | null): string {
  const why = r?.why.length ? ` Google's reason: ${r.why.join(", ")}.` : "";
  if (!r) return "Google didn't say this time. Try again in a few minutes.";
  if (r.is === "approved") return "Google checked your ad and approved it.";
  if (r.is === "limited") return `Google approved it, but it won't show everywhere.${why}`;
  if (r.is === "refused") return `Google turned this ad down, so it can't show.${why}`;
  if (r.is === "checking") return "Google is still checking your ad. This usually takes a day or less.";
  return "There's no ad in this campaign for Google to check.";
}
/** Google won't give exact shares at the ends: it sends 9.99 for "under 10" and 90.01 for "over 90". */
export const sharePct = (n: number | null) => (n === null ? "-" : n === 9.99 ? "Under 10%" : n === 90.01 ? "Over 90%" : `${Math.round(n)}%`);

export const LIMITS = { headline: 30, description: 90, headlines: [3, 15], descriptions: [2, 4], keywords: 30, blocked: 50, places: 20, total: [5, 500], days: [3, 90], maxClick: [0.1, 50] } as const;
/** People typing these rarely buy a class. */
export const BLOCKED = ["free", "job", "jobs", "salary", "internship", "hiring", "agency", "near me", "reddit", "pdf", "login"];
/** Where the browser keeps the ad that brought someone. Written by public/track.js, and only when measuring is allowed. */
export const AD_KEY = "drlee-ad";
/** What our ads put in utm_campaign: the class, an underscore, then Google's campaign number. */
export const TAG = /^([a-z0-9-]{1,80})_(\d{1,20})$/;
export const SUFFIX = (slug: string) => `utm_source=google&utm_medium=cpc&utm_campaign=${slug}_{campaignid}&utm_term={keyword}&utm_content={creative}`;

/** What's wrong with a plan, in plain words. null means it's fine. The server checks with this too. */
export function planProblem(p: AdPlan): string | null {
  const L = LIMITS;
  const between = (n: number, [a, b]: readonly [number, number]) => Number.isFinite(n) && n >= a && n <= b;
  const texts = [...p.headlines, ...p.descriptions, ...p.keywords, ...p.blocked];
  if (texts.some((t) => typeof t !== "string" || !t.trim() || /[\u0000-\u001f]/.test(t))) return "One of the lines is empty.";
  if (!between(p.headlines.length, L.headlines)) return "Google needs 3 to 15 headlines.";
  if (!between(p.descriptions.length, L.descriptions)) return "Google needs 2 to 4 descriptions.";
  const long = p.headlines.find((h) => h.length > L.headline) ?? p.descriptions.find((d) => d.length > L.description);
  if (long) return `This line is too long: "${long}"`;
  const twice = (a: string[]) => new Set(a.map((x) => x.trim().toLowerCase())).size !== a.length;
  if (twice(p.headlines) || twice(p.descriptions)) return "Two lines are the same. Google wants each one different.";
  if (!p.keywords.length) return "Pick at least one keyword.";
  if (p.keywords.length > L.keywords) return `Keep it to ${L.keywords} keywords, so a small budget isn't spread thin.`;
  if (p.blocked.length > L.blocked) return `Keep it to ${L.blocked} blocked words.`;
  const bad = [...p.keywords, ...p.blocked].find((k) => k.length > 80 || k.split(/\s+/).length > 10 || /[!@%,*(){}~`<>?;=^|"[\]\\]/.test(k));
  if (bad) return `Google won't take this keyword: "${bad}"`;
  if (!p.places.length) return "Pick at least one place to show it.";
  if (p.places.length > L.places) return `Keep it to ${L.places} places.`;
  const placed = (x: Place) => (x.id ? !x.at && /^\d{1,12}$/.test(x.id) : !!x.at && x.at.length === 3 && between(x.at[0], [-90, 90]) && between(x.at[1], [-180, 180]) && between(x.at[2], [0.5, 50]));
  if (!p.places.every(placed)) return "One of the places isn't right. Take it out and add it again.";
  if (twice(p.places.map(placeKey))) return "One of the places is in there twice.";
  if (!between(p.total, L.total)) return `The budget has to be from $${L.total[0]} to $${L.total[1]}.`;
  if (!Number.isInteger(p.days) || !between(p.days, L.days)) return `It has to run from ${L.days[0]} to ${L.days[1]} days.`;
  if (!between(p.maxClick, L.maxClick)) return `The most for one click has to be from $${L.maxClick[0].toFixed(2)} to $${L.maxClick[1]}.`;
  if (p.maxClick > p.total) return "One click can't cost more than the whole budget.";
  return null;
}

/** A typical top-of-page bid for these keywords, counting busier ones more. */
export function typicalBid(rows: Keyword[]): { low: number; high: number } | null {
  let w = 0, low = 0, high = 0;
  for (const r of rows) {
    if (!r.low || !r.high) continue;
    const n = Math.max(1, r.avg ?? 1);
    w += n;
    low += r.low * n;
    high += r.high * n;
  }
  return w ? { low: low / w, high: high / w } : null;
}
/** Fewest and most clicks a budget should buy at those bids. */
export const clicksFor = (budget: number, bid: { low: number; high: number }) => [Math.floor(budget / bid.high), Math.floor(budget / bid.low)] as const;

export const change = (now?: number, was?: number) => (now === undefined || !was ? null : Math.round(((now - was) / was) * 100));

// ---- Reading a file from Google's Keyword Planner ("Download keyword ideas", .csv)

/** Planner files come as UTF-16 with tabs, or UTF-8 with commas once a spreadsheet has saved them. */
export function decodeFile(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf);
  const kind = b[0] === 0xff && b[1] === 0xfe ? "utf-16le" : b[0] === 0xfe && b[1] === 0xff ? "utf-16be" : "utf-8";
  return new TextDecoder(kind).decode(buf).replace(/^\ufeff/, "");
}
function split(text: string, by: string): string[][] {
  const rows: string[][] = [[]];
  let cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') (cell += '"'), i++;
      else quoted = false;
    } else if (ch === '"' && !cell) quoted = true;
    else if (ch === by || ch === "\n") {
      rows[rows.length - 1].push(cell.trim());
      cell = "";
      if (ch === "\n") rows.push([]);
    } else if (ch !== "\r") cell += ch;
  }
  rows[rows.length - 1].push(cell.trim());
  return rows;
}
const number = (s?: string) => {
  const t = (s ?? "").replace(/[,$%\s]/g, "");
  return /^[+-]?\d*\.?\d+$/.test(t) ? Number(t) : null;
};
/** Small accounts get "1K – 10K" instead of a number. This takes the middle of it, the way ranges on a log scale work. */
const searches = (s?: string) => {
  const one = (x: string) => {
    const m = x.replace(/,/g, "").trim().match(/^(\d*\.?\d+)\s*([KM]?)$/i);
    return m ? Number(m[1]) * ({ K: 1e3, M: 1e6 }[m[2].toUpperCase()] ?? 1) : null;
  };
  const parts = (s ?? "").split(/\s*[–—-]\s*/).map(one);
  if (parts.length === 2 && parts[0] !== null && parts[1] !== null) return Math.round(Math.sqrt(Math.max(1, parts[0]) * parts[1]));
  return parts.length === 1 ? parts[0] : null;
};
/** Turns a Keyword Planner file into keywords. Throws plain words if it's some other file. */
export function readPlannerFile(text: string): Keyword[] {
  const by = (text.match(/^.*avg.*monthly searches.*$/im)?.[0] ?? "").includes("\t") ? "\t" : ",";
  const rows = split(text, by);
  const at = rows.findIndex((r) => r.some((c) => /^keyword$/i.test(c)) && r.some((c) => /avg.*monthly searches/i.test(c)));
  if (at < 0) throw new Error("That doesn't look like a Keyword Planner file. In Keyword Planner, choose Download keyword ideas, then .csv.");
  const head = rows[at];
  const col = (re: RegExp) => head.findIndex((h) => re.test(h));
  const c = { text: col(/^keyword$/i), money: col(/^currency$/i), avg: col(/avg.*monthly searches/i), m3: col(/three month change/i), yoy: col(/yoy change/i), comp: col(/^competition$/i), share: col(/^ad impression share$/i), low: col(/top of page bid \(low/i), high: col(/top of page bid \(high/i) };
  const months = head.flatMap((h, i) => (/^searches:/i.test(h) ? [i] : []));
  const seen = new Set<string>();
  const list: Keyword[] = [];
  for (const r of rows.slice(at + 1)) {
    const t = r[c.text]?.toLowerCase();
    if (!t || seen.has(t)) continue;
    if (c.money >= 0 && r[c.money] && r[c.money] !== "USD") throw new Error(`That file is in ${r[c.money]}. The account needs to be in US dollars.`);
    seen.add(t);
    const m = r[c.comp]?.toLowerCase();
    list.push({
      text: t,
      avg: searches(r[c.avg]),
      m3: number(r[c.m3]),
      yoy: number(r[c.yoy]),
      competition: m === "low" ? "Low" : m === "medium" ? "Medium" : m === "high" ? "High" : null,
      share: number(r[c.share]),
      low: number(r[c.low]),
      high: number(r[c.high]),
      months: months.map((i) => number(r[i]) ?? 0),
    });
  }
  if (!list.length) throw new Error("That file has no keywords in it.");
  return list;
}

/** The ad a sale came from, as the browser remembered it. Anything odd is dropped. */
export function cleanAd(x: unknown): Record<string, string> {
  const a = x as { campaign?: unknown; term?: unknown } | null;
  if (typeof a?.campaign !== "string" || !TAG.test(a.campaign)) return {};
  const term = typeof a.term === "string" ? a.term.replace(/[^\p{L}\p{N} .+#'&-]/gu, "").trim().slice(0, 80) : "";
  return { ad_campaign: a.campaign, ...(term ? { ad_term: term } : {}) };
}
