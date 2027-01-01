import data from "./catalog.json";

// The one source of truth for every masterclass on the site: the landing page, /catalog,
// /courses/[slug], bundles and prices all read from lib/catalog.json.
export type Level = "start" | "vibe" | "deep";

export interface CatalogClass {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  /** What it teaches in plain technical words, like "Graph neural networks (GNNs)". */
  topic: string;
  /** The technologies and methods covered, as buyers search for them. */
  tech: string[];
  /** Old name, shown so returning students and search engines can match it. */
  formerly: string | null;
  track: string;
  /** "open" can be bought today. "soon" takes a spot on the list. If it has a price, that shows too. */
  status: "open" | "soon";
  /** Open to join while the modules are still being finished. The page and checkout both say so. */
  /** The live cohort is on sale, but its dates aren't set. */
  cohortTba?: boolean;
  /** Students build on their own computer. There's no CourseLabs lab for this one. */
  ownComputer?: boolean;
  /** A "soon" class with its own sign-up form on the page. Without it, "Save me a spot" opens an email. */
  waitlist?: boolean;
  level: Level;
  leaveWith: string;
  /** The big reason to take it, in one breath. */
  promise: string;
  wins: { own: string; able: string; use: string };
  own: string | null;
  need: string;
  /** Anything special this one needs, beyond the usual setup. Often empty. */
  runsOn: string;
  /** True when the big training runs happen on a rented GPU. */
  gpu: boolean;
  /** One question asked at three points in the masterclass. The Making of a Mind has its own demo instead. */
  story: { title: string; intro: string; q: string; a: string[] } | null;
  /** Shown as a "meet your team" section when the masterclass builds a whole team of agents. */
  team?: { group: string; who: string[][] }[];
  hours: number | null;
  price: { selfPaced: number; cohort: number; founder: number } | null;
  /** A format that leads the page instead of self-paced, like a bootcamp. */
  headline: { label: string; price: number } | null;
  chapters: { title: string; theory: string; build: string }[];
  /** A setup session before Module 1. It has no number, so the module numbers stay the same. */
  start?: { title: string; theory: string; build: string };
  /** Groups the modules under headings. Each part starts at module `from` and runs until the next one. */
  parts?: { from: number; name: string; team: string; command: string | null; does: string }[];
}

export interface Track {
  id: string;
  name: string;
  description: string;
}

export const tracks = data.tracks as Track[];
export const classes = data.classes as CatalogClass[];
/** The ones Dr. Lee wants out front, in the order to take them. */
export const flagships = (data.flagships as string[][]).map(([id, line]) => ({ line, c: classes.find((c) => c.id === id)! }));
/** What someone joining a live cohort with no dates yet agrees to. The same words go on the page and at checkout. */
export const COHORT_TBA = "Every chapter opens as soon as you join. Joining the live cohort? Its dates aren't set yet. We'll email them to you, and your 14-day money-back guarantee starts the day of the first live session.";
export const isFlagship = (c: CatalogClass) => flagships.some((f) => f.c.id === c.id);
export const openClasses = classes.filter((c) => c.status === "open");
export const soonClasses = classes.filter((c) => c.status === "soon");

export const levelLabel: Record<Level, string> = {
  start: "No coding",
  vibe: "Vibe coding",
  deep: "Goes deeper",
};

/** Masterclasses folded into another one. Their pages redirect (next.config.js), and orders already on their way still find a class. */
const mergedInto: Record<string, string> = { "the-art-of-adaptation": "make-the-model-yours" };
export const getClass = (slug: string) => classes.find((c) => c.slug === (mergedInto[slug] ?? slug));
export const classesIn = (trackId: string) => classes.filter((c) => c.track === trackId);
export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const leadPrice = (c: CatalogClass) => c.headline?.price ?? c.price?.selfPaced ?? null;

export function priceRange(tier: "selfPaced" | "cohort" | "founder", list: CatalogClass[]) {
  const all = list.map((c) => c.price?.[tier] ?? 0).filter(Boolean);
  return `${money(Math.min(...all))} to ${money(Math.max(...all))}`;
}

/** The ways to take a class, as they read at checkout. */
export const formatNames = { selfPaced: "Self-Paced", cohort: "Live Cohort", founder: "Founder's Edition", bootcamp: "Bootcamp" };
export type FormatId = keyof typeof formatNames;
/** What an order was for, in words. "book" is a masterclass's book bought on its own. */
export const orderName = (format?: string) => (format === "book" ? "The Book" : formatNames[format as FormatId] ?? "");

// Open classes check out through Stripe (components/site/JoinButton.tsx). Everything else,
// and any checkout that can't open, is an email that reaches a person.
export const ENROLL_EMAIL = "socrates73@gmail.com";
export function enrollLink(subject: string, body: string) {
  return `mailto:${ENROLL_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
export const joinLink = (what: string, format?: string) =>
  enrollLink(
    `I want in: ${what}${format ? ` (${format})` : ""}`,
    `Hi Dr. Lee,\n\nI'd like to join ${what}${format ? `, ${format}` : ""}. Please send me the next step.\n\nWhat I want to build: `
  );
export const listLink = (what: string) =>
  enrollLink(`Save me a spot: ${what}`, `Hi Dr. Lee,\n\nPlease tell me when ${what} opens.\n\nWhat I want to build: `);
