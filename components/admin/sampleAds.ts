import { AdsData, Keyword, KeywordSet, KeywordSummary, Ranked } from "@/lib/ads";
import type { ClassRow } from "./shared";

// Made-up numbers for "Show me with sample numbers". Nothing here is ever saved, sent or used to make an ad.
const roll = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const list: [string, number, number, number, Keyword["competition"], number | null, number, number, number][] = [
  ["vibe marketing course", 390, 22, 560, "Medium", null, 6.1, 21.4, 96],
  ["ai marketing course", 2900, 0, 52, "High", null, 6.5, 22.8, 95],
  ["ai marketing agents", 1300, 23, 210, "Medium", null, 9.1, 30.5, 85],
  ["vibe marketing", 5400, 24, 900, "Low", null, 9.5, 32.1, 81],
  ["learn ai marketing", 480, 0, 84, "Medium", null, 5.2, 19.1, 80],
  ["ai marketing automation", 1900, -18, 49, "High", null, 10.5, 34.3, 78],
  ["ai marketing team", 210, 50, 320, "Low", null, 5.6, 20.8, 74],
  ["ai agents for marketing", 880, 22, 174, "Medium", null, 3.9, 12.7, 72],
  ["ai seo agent", 720, 22, 260, "Medium", null, 2.9, 9.9, 58],
  ["marketing automation tools", 8100, -19, -17, "High", null, 7.4, 29.6, 52],
  ["digital marketing course", 27100, 0, -18, "High", null, 2.8, 12.1, 47],
  ["free marketing course", 1600, 0, 22, "Medium", null, 0.8, 3.2, 18],
  ["marketing agency", 40500, -18, 0, "Medium", null, 5.1, 21.3, 14],
];
const picks = new Set(["vibe marketing course", "ai marketing course", "ai marketing agents", "vibe marketing", "learn ai marketing", "ai marketing team"]);

export function sampleSet(slug: string): KeywordSet {
  const r = roll(17);
  return {
    slug,
    source: "google",
    at: new Date().toISOString(),
    rows: list.map(([text, avg, m3, yoy, competition, share, low, high, score]): Ranked => ({
      text, avg, m3, yoy, competition, share, low, high, score,
      fit: score >= 65 ? "Strong" : score >= 40 ? "Good" : "Loose",
      pick: picks.has(text),
      months: Array.from({ length: 13 }, (_, i) => Math.round((avg / (1 + yoy / 200)) * (1 + (yoy / 100) * (i / 12)) * (0.92 + r() * 0.16))),
    })),
  };
}

export function sampleSummaries(classes: ClassRow[]): KeywordSummary[] {
  const r = roll(5);
  return classes.map((c) => {
    const low = 1 + r() * 4;
    return { slug: c.slug, at: new Date().toISOString(), fits: 12 + Math.round(r() * 60), searches: Math.round(r() * 400) * 100 + 300, low, high: low * (2.5 + r() * 2), best: c.topic.toLowerCase().slice(0, 40) };
  });
}

export function sampleAds(days: number): Extract<AdsData, { state: "ready" }> {
  const day = (back: number) => {
    const d = new Date();
    d.setDate(d.getDate() - back);
    return d;
  };
  const spent = [6.2, 0, 7.1, 0, 9.4, 5.3], clicks = [1, 0, 1, 0, 1, 1];
  return {
    state: "ready",
    account: { id: "123-456-7890", name: "Sample account", money: "USD", test: false },
    campaigns: [{ id: "1", name: "Vibe Marketing, sample", slug: "vibe-marketing", on: true, status: "Eligible", why: [], start: day(5).toISOString().slice(0, 10), end: day(0).toISOString().slice(0, 10), total: 30, daily: null, spentEver: 28, spent: 28, clicks: 4, shown: 146 }],
    daily: Array.from({ length: days }, (_, i) => {
      const k = i - (days - 6);
      return [day(days - 1 - i).toLocaleDateString("en-US", { month: "short", day: "numeric" }), spent[k] ?? 0, clicks[k] ?? 0];
    }),
    keywords: [
      { campaign: "1", text: "vibe marketing", spent: 16.5, clicks: 2, shown: 82, share: 14, top: 9 },
      { campaign: "1", text: "ai marketing course", spent: 6.2, clicks: 1, shown: 41, share: 6, top: 3 },
      { campaign: "1", text: "ai marketing agents", spent: 5.3, clicks: 1, shown: 23, share: 5, top: 2 },
    ],
    searches: [
      { campaign: "1", text: "what is vibe marketing", spent: 7.1, clicks: 1, shown: 38, state: "NONE" },
      { campaign: "1", text: "ai marketing course online", spent: 6.2, clicks: 1, shown: 21, state: "NONE" },
      { campaign: "1", text: "ai marketing agents software", spent: 5.3, clicks: 1, shown: 14, state: "NONE" },
      { campaign: "1", text: "vibe marketing salary", spent: 9.4, clicks: 1, shown: 9, state: "EXCLUDED" },
    ],
  };
}
export const sampleVisits = new Map([["1", { visits: 4, leads: 1, checkouts: 0 }]]);
