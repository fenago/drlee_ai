import { CatalogClass, classes } from "@/lib/catalog";

// Words people use for the thing they want, that the class pages don't say.
const alias: Record<string, string> = {
  scale: "swarm swarms agensh many agents hundreds",
  multi: "swarm team crew agents",
  agent: "email emails inbox reply replies booking appointments chore assistant helper automate customer service support shop store chatbot bot receptionist",
  app: "mobile iphone android expo ios phone app store",
  gemma: "mobile iphone android phone offline local private",
  senses: "mobile phone camera photo bird birds plant plants sound listen see identify recognize",
  rag: "search documents pdf handbook manual policies contracts contract legal law chatbot office faq",
  graphrag: "rag knowledge graph recipes recipe family history genealogy letters notes archive research documents files",
  lab: "local private chatgpt computer files secret secure",
  ml: "machine learning beginner grokking predict prediction customers churn price house",
  dl: "deep learning neural network grokking recognize handwriting",
  deepseek: "deep seek deepseek v3 v4 mixture of experts moe sparse attention open model",
  llm: "chatgpt gpt own model journals diary",
  cc101: "beginner intro vibe coding web page website first tool calculator",
  vibe: "app website site web tool tracker tracks track planner booking game dashboard saas startup product church club",
  claude101: "beginner intro executive report weekly monday summary",
  copilot101: "beginner intro executive microsoft excel outlook teams meetings",
  emp: "advisor advisors board decision employees staff",
  leaders: "team company plan strategy manager boss",
  music: "suno udio song songs music singing vocals lyrics beats audio sound melody musician band",
  image: "diffusion midjourney pictures art paint",
  consult: "codex openai chatgpt consulting consultant freelance freelancer agency client clients small business audit assessment discovery proposal contract scope pricing sell services automation roi local owner side business",
  studio: "logo images photos brand pictures design art poster",
  traffic: "vibe marketing vibe coded visitors eyeballs users launch promote seo aeo ads funnel pipeline conversion utm lighthouse sentry posthog google analytics search console bing tawk tawk.to marketing department synthetic employees admin page dashboard press podcast podcasts newsletter social influencer creators partners tiktok reddit retargeting sponsorship pink team red team blue team gold team",
  subs: "cancel subscription subscriptions saas monthly bill replace self host self-host selfhost server hosting coolify docker supabase mongodb mongo database passkey passkeys login auth template boilerplate open source superset dashboard session replay stirling pdf stripe codex booking invoice crm",
  market: "vibe marketing seo traffic utm ga4 google analytics posthog lighthouse sentry tawk tawk.to gohighlevel ghl crm research agents team employees marketing social posts newsletter content ads leads sales campaign instagram tiktok",
  voice: "phone call calls receptionist answer voice",
  custom: "fine-tune fine tuning lora weekend expert",
  forecast: "forecast sales numbers weather stock demand next month",
  recs: "recommend recommendation music books movies playlist",
  twin: "garden home house car sensor sensors farm greenhouse boat",
  mind: "memory remember remembers brain journal coach companion health",
  rl: "game chess routes pricing",
  data: "spreadsheet messy clean csv data",
};

// "An app" says what shape it is, not what it does, so it only points at the classes that make apps and sites.
const generic = new Set(["app", "apps", "website", "site", "web", "page", "tool"]);
const makers = new Set(["vibe", "app", "cc101"]);
const starters = ["the-10x-developer", "get-traffic-to-your-app", "agentic-systems", "private-ai-lab"].map((s) => classes.find((c) => c.slug === s)!);

const text = new Map(
  classes.map((c) => [
    c.id,
    {
      strong: ` ${[alias[c.id] ?? "", c.name, c.topic, ...c.tech, c.own ?? ""].join(" ").toLowerCase()} `,
      all: [alias[c.id] ?? "", c.name, c.topic, ...c.tech, c.subtitle, c.promise, c.wins.own, c.wins.able, c.wins.use, c.own ?? "", c.formerly ?? "", ...c.chapters.flatMap((h) => [h.title, h.theory, h.build])].join(" ").toLowerCase(),
    },
  ])
);

/** Catalog filter: every word typed has to show up somewhere in the class. */
export const matches = (c: CatalogClass, q: string) => q.toLowerCase().split(/\s+/).every((w) => text.get(c.id)!.all.includes(w));

const skip = new Set(
  "a an and any are at be build built but can could create do does for from get give has have help helps how i i'd i'm in into is it it's its let like make makes me my of on or our own so some something tell tells that the their them thing things this to up us use want wants what when where which who will with would you your ai".split(" ")
);

/** Front page: the classes closest to an idea typed in plain words. Word matching, nothing smarter. */
export function closest(idea: string, n = 3): { list: CatalogClass[]; sure: boolean } {
  const words = Array.from(new Set(idea.toLowerCase().replace(/[^a-z0-9' -]/g, " ").split(/\s+/))).filter((w) => w.length > 2 && !skip.has(w));
  const scored = classes
    .map((c) => {
      const t = text.get(c.id)!;
      const score = words.reduce((sum, w) => {
        if (generic.has(w)) return sum + (makers.has(c.id) ? 3 : 0);
        const stem = w.length > 4 ? w.replace(/(ing|es|s)$/, "") : w;
        return sum + (t.strong.includes(` ${w} `) ? 5 : t.strong.includes(` ${stem}`) ? 3 : t.all.includes(` ${stem}`) ? 1 : 0);
      }, 0);
      return { c, score: score && c.status === "open" ? score + 0.5 : score };
    })
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score);
  const list = scored.map((x) => x.c);
  // Always offer three, best match first.
  for (const c of starters) if (!list.includes(c)) list.push(c);
  return { list: list.slice(0, n), sure: scored.length > 0 };
}
