import { eventGroups, keyEvents } from "@/lib/events";
import type { Behavior, Errors, Search, SearchSide } from "@/lib/admin";
import type { Check, EventData, TrafficData } from "./insights";

// Made-up numbers for "Show me with sample numbers". Nothing here is ever saved or sent.
export const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ampm = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
export const hourNames = Array.from({ length: 24 }, (_, h) => ampm(h));
export const longHours = hourNames;

const roll = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const days = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return d;
  });
const name = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const wave = (n: number, base: number, grow: number, seed: number) => {
  const r = roll(seed);
  return days(n).map((d, i) => Math.round(base * (1 + (grow * i) / n) * ([0, 6].includes(d.getDay()) ? 0.62 : 1) * (0.8 + r() * 0.4)));
};
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

export function sampleTraffic(n: number): TrafficData {
  const r = roll(7);
  const daily = wave(n, 60, 0.7, 11);
  const dailyBefore = wave(n, 48, 0.2, 23);
  const visitors = Math.round(sum(daily) * 0.82);
  return {
    now: 9,
    minutes: Array.from({ length: 30 }, (_, i) => [29 - i ? `${29 - i} min ago` : "now", Math.round(r() * 5)]),
    visitors,
    before: Math.round(sum(dailyBefore) * 0.82),
    fresh: Math.round(visitors * 0.71),
    views: Math.round(visitors * 3.4),
    seconds: 154,
    engaged: 63,
    leads: Math.round(visitors * 0.041),
    checkouts: Math.round(visitors * 0.022),
    sales: Math.round(visitors * 0.009),
    labels: days(n).map(name),
    daily,
    dailyBefore,
    dailyViews: daily.map((x) => Math.round(x * 3.4)),
    pages: [["/", 1430], ["/catalog", 960], ["/courses/the-making-of-a-mind", 612], ["/books/bring-it-to-life/chapter-1", 488], ["/courses/vibe-marketing", 301], ["/courses/the-10x-developer", 264]],
    from: [["google / organic", 612], ["youtube.com / referral", 540], ["Typed it in, or unknown", 331], ["linkedin.com / referral", 208], ["tiktok.com / referral", 97]],
    places: [["United States", 1210], ["Canada", 142], ["United Kingdom", 118], ["India", 104], ["Germany", 61], ["Brazil", 38]],
    devices: [["Phone", 972], ["Computer", 701], ["Tablet", 64]],
    hours: dayNames.map((_, d) => Array.from({ length: 24 }, (_, h) => Math.round((h < 7 ? 1 : 6 + 12 * Math.exp(-((h - 12) ** 2) / 14) + 16 * Math.exp(-((h - 20) ** 2) / 6)) * (d % 6 ? 1 : 0.6) * (0.75 + r() * 0.5)))),
    paths: [["youtube.com", "/courses/the-making-of-a-mind", 260], ["youtube.com", "/", 190], ["youtube.com", "/books/bring-it-to-life/chapter-1", 90], ["google", "/", 280], ["google", "/catalog", 210], ["google", "/books/bring-it-to-life/chapter-1", 122], ["Typed it in, or unknown", "/", 250], ["Typed it in, or unknown", "/catalog", 81], ["Others", "/courses/vibe-marketing", 170], ["Others", "/", 135]],
  };
}

export function sampleEvents(n: number): EventData {
  const r = roll(31);
  const size: Record<string, number> = { page_view: 5800, session_start: 2100, first_visit: 1230, user_engagement: 3900, scroll: 2400, view_item: 940, select_item: 720, begin_checkout: 38, purchase: 15, generate_lead: 71, sign_up: 44, join_waitlist: 29, open_module: 610, demo_step: 480 };
  const seen = new Map(
    eventGroups.flatMap((g) =>
      g.events.map(([id]) => {
        const times = id === "checkout_failed" || id === "site_error" ? 0 : (size[id] ?? Math.round(8 + r() * 160));
        return [id, { times, people: Math.ceil(times * (0.5 + r() * 0.4)) }] as const;
      })
    )
  );
  const keys = Object.fromEntries(keyEvents.map((k, i) => [k, wave(n, (size[k] / n) * 1.1, 0.8, 41 + i * 7).map((x, j) => Math.max(0, x + (j % 3 === i % 3 ? 1 : 0)))]));
  keyEvents.forEach((k) => seen.set(k, { times: sum(keys[k]), people: Math.ceil(sum(keys[k]) * 0.9) }));
  return { seen, labels: days(n).map(name), keys };
}

export function sampleBehavior(n: number): Behavior {
  const d = wave(n, 60, 0.7, 11);
  const week = Array.from({ length: 6 }, (_, i) => {
    const x = new Date();
    x.setDate(x.getDate() - x.getDay() - 7 * (5 - i));
    return name(x);
  });
  const back = [1, 0.31, 0.22, 0.18, 0.15, 0.14];
  const visitors = Math.round(sum(d) * 0.82);
  return {
    ready: true,
    visitors,
    looked: Math.round(visitors * 0.47),
    checkout: Math.round(visitors * 0.06),
    bought: Math.round(visitors * 0.02),
    signedUp: Math.round(visitors * 0.041),
    rage: Math.round(visitors * 0.027),
    clicks: [["Join this masterclass", 214], ["Find yours", 180], ["See all 20 modules", 133], ["Capstone", 96], ["Join Self-Paced", 61], ["Try a lab for free", 48]],
    ragePages: [["/catalog", 21], ["/courses/vibe-marketing", 11], ["/", 6]],
    daily: days(n).map((x, i) => [name(x), d[i], Math.round(d[i] * 0.05)]),
    weeks: week.map((w, i) => ({ name: w, kept: back.slice(0, 6 - i).map((b, j) => Math.round((180 + i * 34) * b * (1 + (j ? i * 0.04 : 0)))) })),
    chapter: [["A quarter", 310], ["Half", 221], ["Three quarters", 164], ["The end", 139]],
  };
}

export function sampleChecks(path: string, device: "mobile" | "desktop"): Check[] {
  return Array.from({ length: 8 }, (_, i) => {
    const b = 7 - i;
    return {
      id: -1 - i,
      at: new Date(Date.now() - i * 6 * 864e5).toISOString(),
      path,
      device,
      result: {
        scores: { performance: Math.min(99, 58 + b * 4 + (b % 2) * 3), accessibility: Math.min(100, 82 + b * 2), "best-practices": b > 3 ? 96 : 79, seo: b > 1 ? 100 : 85 },
        lcp: 4900 - b * 280,
        cls: 0.21 - b * 0.022,
        tbt: 720 - b * 70,
        fixes: [
          { title: "Make images smaller", note: "Could save 310 KB", kind: "performance" },
          { title: "Remove code the page doesn't use", note: "Could save 96 KB", kind: "performance" },
        ],
      },
    };
  });
}

export function sampleErrors(n: number): Errors {
  const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString();
  const daily = wave(n, 6, -0.3, 53).map((x, i) => (i === n - 3 ? 41 : x));
  const issue = (id: string, title: string, where: string, times: number, people: number, h: number, fresh = false) => ({ id, title, where, times, people, last: ago(h), fresh, url: "https://sentry.io/" });
  return {
    ready: true,
    daily: days(n).map((d, i) => [name(d), daily[i]] as [string, number]),
    more: false,
    issues: [
      issue("1", "TypeError: Cannot read properties of null (reading 'play')", "/books/bring-it-to-life/chapter-1", 64, 41, 2, true),
      issue("2", "checkout: No such price", "checkout", 12, 9, 30, true),
      issue("3", "RangeError: Invalid array length", "/catalog", 8, 8, 71),
      issue("4", "email signup: 503 try again later", "email signup", 3, 3, 190),
    ],
    browsers: [["Chrome", 51], ["Mobile Safari", 29], ["Firefox", 7]],
  };
}

export function sampleSearch(n: number): Search {
  const side = (base: number, seed: number, place: number, engine: string): SearchSide => {
    const shown = wave(n, base * 22, 1.4, seed);
    const clicks = wave(n, base, 1.6, seed + 4);
    const c = sum(clicks);
    const s = sum(shown);
    const part = (rows: [string, number, number][]) => rows.map(([a, x, y]): [string, number, number] => [a, Math.round(c * x), Math.round(s * y)]);
    return {
      state: "ready",
      clicks: c,
      shown: s,
      place,
      daily: days(n).map((d, i) => [name(d), clicks[i], shown[i]]),
      queries: part([["dr lee ai", 0.31, 0.06], ["learn ai with claude", 0.14, 0.13], ["deep learning for beginners", 0.09, 0.22], ["ai masterclass", 0.08, 0.17], ["vibe coding class", 0.05, 0.08]]),
      pages: part([["/", 0.42, 0.3], ["/catalog", 0.21, 0.24], ["/books/bring-it-to-life/chapter-1", 0.17, 0.21], ["/newsletter", 0.05, 0.04]]),
      sitemaps: [{ url: "https://drlee.ai/sitemap.xml", status: "Good", read: new Date(Date.now() - (engine === "google" ? 9 : 31) * 36e5).toISOString(), pages: 34 }],
    };
  };
  return { google: side(9, 61, 14.2, "google"), bing: side(3, 71, 9.6, "bing") };
}
