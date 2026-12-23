import { CatalogClass, getClass, openClasses } from "@/lib/catalog";

// Bundle prices are set by hand. The "bought one at a time" totals add themselves up
// from the catalog, so they can't drift from the class prices.
const pick = (slugs: string[]) => slugs.map(getClass).filter(Boolean) as CatalogClass[];
const leaders = ["agentic-sdk", "vibe-marketing", "the-token-economy", "ai-for-decision-makers", "private-ai-lab", "ai-image-studio"];

export const bundles = [
  {
    id: "founder",
    name: "Founder's AI Stack",
    tagline: "Own the AI inside your product",
    featured: true,
    classes: pick(["large-language-models", "reasoning-models", "frontier-model-architecture", "agentic-systems", "multi-agent-systems", "the-ai-product-factory"]),
    includes: null as string[] | null,
    price: { selfPaced: 4997, cohort: 19997, founder: 49997 },
  },
  {
    id: "engineer",
    name: "AI Engineer Complete",
    tagline: "The whole builder's path",
    featured: false,
    classes: openClasses.filter((c) => !leaders.includes(c.slug)),
    includes: ["Build and train your own models", "Agents and agent teams", "Knowledge, data and forecasting", "Testing, safety and running it all", "Every open class except the six for leaders and creators"],
    price: { selfPaced: 8997, cohort: 34997, founder: 89997 },
  },
  {
    id: "full",
    name: "Full Catalog",
    tagline: "Everything that's open today",
    featured: false,
    classes: openClasses,
    includes: ["Everything in AI Engineer Complete", "AI for Decision Makers", "Vibe marketing and image classes", "Your own private AI lab", "Crypto token design"],
    price: { selfPaced: 11997, cohort: 49997, founder: 119997 },
  },
];
export type Bundle = (typeof bundles)[number];
export const apart = (b: Bundle, k: keyof Bundle["price"]) => b.classes.reduce((n, c) => n + (c.price?.[k] ?? 0), 0);
