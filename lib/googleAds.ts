import { googleEmail, googlePass } from "@/lib/googlePass";
import { AdPlan, AdsData, Campaign, change, EVERYWHERE, Keyword, Missing, Place, SUFFIX } from "@/lib/ads";

// Server only. Talks to the Google Ads API as the site's own Google identity (GOOGLE_SERVICE_ACCOUNT).
// There's no developer token: Google ended those in September 2026, and now approves the Google Cloud project instead.
const API = "https://googleads.googleapis.com/v26";
const US = `geoTargetConstants/${EVERYWHERE.id}`;
const ENGLISH = "languageConstants/1000";
const MICRO = 1e6;
const micros = (dollars: number) => String(Math.round(dollars * 100) * 1e4); // whole cents, which Google insists on
const digits = (x?: string) => (x ?? "").replace(/\D/g, "");

/** Something that has to be set up first, or a refusal in plain words. */
export class NotReady extends Error {
  constructor(public why: Missing) {
    super(why.state === "error" ? why.text : why.state);
  }
}

interface GoogleError {
  error?: { message?: string; details?: { errors?: { errorCode?: Record<string, string>; message?: string }[] }[] };
}
/** Reads Google's error and says which step is missing, or what it didn't like. */
export function explain(status: number, out: GoogleError | null, need: "Explorer" | "Basic" = "Explorer"): Missing {
  const errors = (out?.error?.details ?? []).flatMap((d) => d.errors ?? []);
  const all = JSON.stringify(out ?? {});
  if (/SERVICE_DISABLED|has not been used in project|is disabled/i.test(all)) return { state: "off" };
  if (/NOT_APPROVED/.test(all)) return { state: "access", need };
  if (/NOT_ADS_USER|USER_PERMISSION_DENIED|CUSTOMER_NOT_ENABLED|CUSTOMER_NOT_FOUND/.test(all)) return { state: "account", email: googleEmail() ?? "" };
  if (status === 429 || /RESOURCE_(TEMPORARILY_)?EXHAUSTED/.test(all)) return { state: "error", text: "Google wants us to slow down. Wait a minute and try again." };
  const said = errors.map((e) => e.message).filter(Boolean).slice(0, 3).join(" ");
  return { state: "error", text: said ? `Google said: ${said}` : "Google Ads didn't answer. Please try again." };
}

async function pass(): Promise<string> {
  let p: Awaited<ReturnType<typeof googlePass>>;
  try {
    p = await googlePass("https://www.googleapis.com/auth/adwords");
  } catch {
    // The error can quote the key, so it's never logged.
    throw new NotReady({ state: "error", text: "Google didn't accept the site's saved key. Check GOOGLE_SERVICE_ACCOUNT in Netlify." });
  }
  if (!p) throw new NotReady({ state: "key" });
  return p.value;
}

export interface Account {
  id: string;
  name: string;
  money: string;
  zone: string;
  test: boolean;
  ask: <T>(path: string, body: object, need?: "Explorer" | "Basic") => Promise<T>;
}

async function call<T>(token: string, path: string, body?: object, need?: "Explorer" | "Basic"): Promise<T> {
  const manager = digits(process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID);
  const r = await fetch(`${API}/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(manager ? { "login-customer-id": manager } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
  }).catch((): null => null);
  if (!r) throw new NotReady({ state: "error", text: "Google Ads took too long to answer. Please try again." });
  const out = await r.json().catch((): null => null);
  if (!r.ok) {
    const why = explain(r.status, out, need);
    if (why.state === "error") console.error("google ads:", r.status, path.split(/[/:]/).pop(), why.text);
    throw new NotReady(why);
  }
  return out as T;
}

interface Row {
  customer?: { id: string; descriptiveName?: string; currencyCode?: string; timeZone?: string; manager?: boolean; testAccount?: boolean; status?: string };
  campaign?: { id: string; name: string; status: string; primaryStatus?: string; primaryStatusReasons?: string[]; startDateTime?: string; endDateTime?: string; finalUrlSuffix?: string };
  campaignBudget?: { period?: string; amountMicros?: string; totalAmountMicros?: string };
  adGroupCriterion?: { keyword?: { text: string } };
  searchTermView?: { searchTerm: string; status: string };
  segments?: { date: string };
  metrics?: Record<string, string | number | undefined>;
}
const search = async (a: Pick<Account, "id" | "ask">, query: string) =>
  (await a.ask<{ results?: Row[] }[]>(`customers/${a.id}/googleAds:searchStream`, { query })).flatMap((x) => x.results ?? []);

/** The one open Google Ads account the site can use. GOOGLE_ADS_CUSTOMER_ID picks it when there's more than one. */
export async function account(): Promise<Account> {
  const token = await pass();
  const ask: Account["ask"] = (path, body, need) => call(token, path, body, need);
  const set = digits(process.env.GOOGLE_ADS_CUSTOMER_ID);
  const ids = set ? [set] : ((await call<{ resourceNames?: string[] }>(token, "customers:listAccessibleCustomers")).resourceNames ?? []).map((n) => n.split("/")[1]);
  let why: unknown;
  const found = await Promise.all(
    ids.slice(0, 10).map((id) =>
      search({ id, ask }, "SELECT customer.id, customer.descriptive_name, customer.currency_code, customer.time_zone, customer.manager, customer.test_account, customer.status FROM customer LIMIT 1")
        .then((r) => r[0]?.customer)
        .catch((e): undefined => {
          // A closed account next to an open one is fine. Anything else is worth knowing if none work.
          if (!(e instanceof NotReady && e.why.state === "account")) why = e;
          return undefined;
        })
    )
  );
  const open = found.filter((c) => c && !c.manager && (c.status ?? "ENABLED") === "ENABLED");
  if (!open.length) throw why ?? new NotReady({ state: "account", email: googleEmail() ?? "" });
  if (open.length > 1) throw new NotReady({ state: "many", accounts: open.map((c) => `${c!.descriptiveName || "No name"} (${c!.id})`) });
  const c = open[0]!;
  return { id: String(c.id), name: c.descriptiveName || "Google Ads", money: c.currencyCode ?? "USD", zone: c.timeZone ?? "America/New_York", test: !!c.testAccount, ask };
}

// ---- Keyword Planner

interface Idea {
  text: string;
  keywordIdeaMetrics?: { avgMonthlySearches?: string; competition?: string; lowTopOfPageBidMicros?: string; highTopOfPageBidMicros?: string; monthlySearchVolumes?: { year: string; month: string; monthlySearches?: string }[] };
}
const MONTHS = "JANUARY FEBRUARY MARCH APRIL MAY JUNE JULY AUGUST SEPTEMBER OCTOBER NOVEMBER DECEMBER".split(" ");

export function fromIdea(x: Idea): Keyword {
  const m = x.keywordIdeaMetrics ?? {};
  const by = new Map((m.monthlySearchVolumes ?? []).filter((v) => v.monthlySearches !== undefined).map((v) => [Number(v.year) * 12 + MONTHS.indexOf(v.month), Number(v.monthlySearches)]));
  const at = Array.from(by.keys()).sort((a, b) => a - b);
  const last = at[at.length - 1];
  const money = (v?: string) => (Number(v) > 0 ? Math.round(Number(v) / 1e4) / 100 : null);
  const comp = { LOW: "Low", MEDIUM: "Medium", HIGH: "High" } as const;
  return {
    text: x.text,
    avg: m.avgMonthlySearches === undefined ? null : Number(m.avgMonthlySearches),
    m3: change(by.get(last), by.get(last - 2)),
    yoy: change(by.get(last), by.get(last - 12)),
    competition: comp[m.competition as keyof typeof comp] ?? null,
    share: null,
    low: money(m.lowTopOfPageBidMicros),
    high: money(m.highTopOfPageBidMicros),
    months: at.slice(-13).map((k) => by.get(k)!),
  };
}

/** Asks Keyword Planner for ideas from some seed words plus the class's own page. United States, English, Google Search only. */
export async function ideas(a: Account, keywords: string[], url: string): Promise<Keyword[]> {
  // The year-over-year change needs 13 months of numbers. Google posts a month's numbers weeks after it ends, so ask for 14.
  const now = new Date();
  const back = (n: number) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - n, 1));
    return { year: String(d.getUTCFullYear()), month: MONTHS[d.getUTCMonth()] };
  };
  const out = await a.ask<{ results?: Idea[] }>(
    `customers/${a.id}:generateKeywordIdeas`,
    { language: ENGLISH, geoTargetConstants: [US], keywordPlanNetwork: "GOOGLE_SEARCH", includeAdultKeywords: false, pageSize: 1000, keywordAndUrlSeed: { url, keywords }, historicalMetricsOptions: { yearMonthRange: { start: back(14), end: back(1) } } },
    "Basic"
  );
  return (out.results ?? []).map(fromIdea);
}

/** How often our own ads showed for each keyword, last 30 days. Empty until ads have run. */
export async function shares(a: Account): Promise<Map<string, number>> {
  const rows = await search(a, "SELECT ad_group_criterion.keyword.text, metrics.search_impression_share FROM keyword_view WHERE segments.date DURING LAST_30_DAYS AND metrics.impressions > 0");
  return new Map(rows.flatMap((r) => (r.metrics?.searchImpressionShare === undefined ? [] : [[r.adGroupCriterion!.keyword!.text.toLowerCase(), Math.round(Number(r.metrics.searchImpressionShare) * 100)] as [string, number]])));
}

// ---- Places

interface Suggestion {
  reach?: string;
  geoTargetConstant?: { id: string; name: string; canonicalName?: string; targetType?: string; status?: string };
}
export function fromSuggestion(x: Suggestion): Place[] {
  const g = x.geoTargetConstant;
  if (!g || g.status !== "ENABLED") return [];
  return [{ id: String(g.id), name: (g.canonicalName ?? g.name).replace(/,United States$/, "").replace(/,/g, ", "), kind: g.targetType, reach: Number(x.reach ?? 0) || undefined }];
}
/** Looks a place up in Google's own list: a city, county, state, ZIP code or campus in the United States. */
export async function places(a: Account, name: string): Promise<Place[]> {
  const out = await a.ask<{ geoTargetConstantSuggestions?: Suggestion[] }>("geoTargetConstants:suggest", { locale: "en", countryCode: "US", locationNames: { names: [name] } });
  return (out.geoTargetConstantSuggestions ?? []).flatMap(fromSuggestion).slice(0, 8);
}

// ---- Campaigns

const dollars = (v: string | number | undefined) => Number(v ?? 0) / MICRO;
const n = (v: string | number | undefined) => Number(v ?? 0);
const today = (zone: string) => new Date().toLocaleDateString("en-CA", { timeZone: zone });
const plus = (iso: string, days: number) => new Date(Date.parse(iso) + days * 864e5).toISOString().slice(0, 10);
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const words = (s: string) => s.toLowerCase().replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

export async function report(a: Account, days: number): Promise<Extract<AdsData, { state: "ready" }>> {
  const last = today(a.zone);
  const first = plus(last, 1 - days);
  const span = `segments.date BETWEEN '${first}' AND '${last}'`;
  const [ever, daily, kw, terms] = await Promise.all([
    search(a, "SELECT campaign.id, campaign.name, campaign.status, campaign.primary_status, campaign.primary_status_reasons, campaign.start_date_time, campaign.end_date_time, campaign.final_url_suffix, campaign_budget.period, campaign_budget.amount_micros, campaign_budget.total_amount_micros, metrics.cost_micros FROM campaign WHERE campaign.status != 'REMOVED' ORDER BY campaign.id DESC LIMIT 100"),
    search(a, `SELECT campaign.id, segments.date, metrics.cost_micros, metrics.clicks, metrics.impressions FROM campaign WHERE ${span}`),
    search(a, `SELECT campaign.id, ad_group_criterion.keyword.text, metrics.cost_micros, metrics.clicks, metrics.impressions, metrics.search_impression_share, metrics.search_top_impression_share FROM keyword_view WHERE ${span} AND metrics.impressions > 0 ORDER BY metrics.cost_micros DESC LIMIT 100`),
    search(a, `SELECT campaign.id, search_term_view.search_term, search_term_view.status, metrics.cost_micros, metrics.clicks, metrics.impressions FROM search_term_view WHERE ${span} ORDER BY metrics.cost_micros DESC LIMIT 100`),
  ]);
  const sum = new Map<string, { spent: number; clicks: number; shown: number }>();
  const dates = new Map<string, [number, number]>();
  for (const r of daily) {
    const s = sum.get(r.campaign!.id) ?? { spent: 0, clicks: 0, shown: 0 };
    const cost = dollars(r.metrics?.costMicros), clicks = n(r.metrics?.clicks);
    sum.set(r.campaign!.id, { spent: s.spent + cost, clicks: s.clicks + clicks, shown: s.shown + n(r.metrics?.impressions) });
    const d = dates.get(r.segments!.date) ?? [0, 0];
    dates.set(r.segments!.date, [d[0] + cost, d[1] + clicks]);
  }
  const share = (v: string | number | undefined) => (v === undefined ? null : Math.round(Number(v) * 100));
  const some = (r: Row) => ({ campaign: r.campaign!.id, spent: dollars(r.metrics?.costMicros), clicks: n(r.metrics?.clicks), shown: n(r.metrics?.impressions) });
  return {
    state: "ready",
    account: { id: a.id.replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3"), name: a.name, money: a.money, test: a.test },
    campaigns: ever.map((r): Campaign => {
      const c = r.campaign!, b = r.campaignBudget ?? {};
      const whole = b.period === "CUSTOM_PERIOD";
      return {
        id: c.id,
        name: c.name,
        slug: c.finalUrlSuffix?.match(/utm_campaign=([a-z0-9-]+)_\{campaignid\}/)?.[1] ?? null,
        on: c.status === "ENABLED",
        status: words(c.primaryStatus ?? c.status),
        why: (c.primaryStatusReasons ?? []).map(words),
        start: (c.startDateTime ?? "").slice(0, 10),
        end: (c.endDateTime ?? "").slice(0, 10),
        total: whole ? dollars(b.totalAmountMicros) : null,
        daily: whole ? null : dollars(b.amountMicros),
        spentEver: dollars(r.metrics?.costMicros),
        ...(sum.get(c.id) ?? { spent: 0, clicks: 0, shown: 0 }),
      };
    }),
    daily: Array.from({ length: days }, (_, i) => plus(first, i)).map((d) => [day(d), ...(dates.get(d) ?? ([0, 0] as [number, number]))]),
    keywords: kw.map((r) => ({ ...some(r), text: r.adGroupCriterion!.keyword!.text, share: share(r.metrics?.searchImpressionShare), top: share(r.metrics?.searchTopImpressionShare) })),
    searches: terms.map((r) => ({ ...some(r), text: r.searchTermView!.searchTerm, state: r.searchTermView!.status })),
  };
}

/** Everything Google needs to make one paused Search campaign, in one all-or-nothing request. */
export function operations(id: string, p: AdPlan, name: string, start: string) {
  const at = (kind: string, k: number) => `customers/${id}/${kind}/-${k}`;
  const campaign = at("campaigns", 2), adGroup = at("adGroups", 3);
  return [
    // A budget for the whole run. Google promises never to charge more than this in total.
    { campaignBudgetOperation: { create: { resourceName: at("campaignBudgets", 1), name, period: "CUSTOM_PERIOD", totalAmountMicros: micros(p.total), explicitlyShared: false } } },
    {
      campaignOperation: {
        create: {
          resourceName: campaign,
          name,
          status: "PAUSED",
          advertisingChannelType: "SEARCH",
          campaignBudget: at("campaignBudgets", 1),
          targetSpend: { cpcBidCeilingMicros: micros(p.maxClick) }, // "Maximize clicks", with a lid on each click
          networkSettings: { targetGoogleSearch: true, targetSearchNetwork: false, targetContentNetwork: false, targetPartnerSearchNetwork: false },
          geoTargetTypeSetting: { positiveGeoTargetType: "PRESENCE" },
          startDateTime: `${start} 00:00:00`,
          endDateTime: `${plus(start, p.days - 1)} 23:59:59`,
          containsEuPoliticalAdvertising: "DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING",
          finalUrlSuffix: SUFFIX(p.slug),
        },
      },
    },
    ...p.places.map((x) => ({
      campaignCriterionOperation: {
        create: { campaign, ...(x.at ? { proximity: { geoPoint: { latitudeInMicroDegrees: Math.round(x.at[0] * MICRO), longitudeInMicroDegrees: Math.round(x.at[1] * MICRO) }, radius: x.at[2], radiusUnits: "MILES" } } : { location: { geoTargetConstant: `geoTargetConstants/${x.id}` } }) },
      },
    })),
    { campaignCriterionOperation: { create: { campaign, language: { languageConstant: ENGLISH } } } },
    ...p.blocked.map((text) => ({ campaignCriterionOperation: { create: { campaign, negative: true, keyword: { text, matchType: "PHRASE" } } } })),
    { adGroupOperation: { create: { resourceName: adGroup, campaign, name: "Main", type: "SEARCH_STANDARD", status: "ENABLED" } } },
    ...p.keywords.map((text) => ({ adGroupCriterionOperation: { create: { adGroup, status: "ENABLED", keyword: { text, matchType: "PHRASE" } } } })),
    {
      adGroupAdOperation: {
        create: {
          adGroup,
          status: "ENABLED",
          ad: { finalUrls: [`https://drlee.ai/courses/${p.slug}`], responsiveSearchAd: { headlines: p.headlines.map((text) => ({ text })), descriptions: p.descriptions.map((text) => ({ text })), path1: "masterclass" } },
        },
      },
    },
  ];
}

const mutate = <T>(a: Account, mutateOperations: object[], validateOnly = false) => a.ask<T>(`customers/${a.id}/googleAds:mutate`, { mutateOperations, validateOnly });

/** Makes the campaign, switched off. Google checks all of it first, so a mistake makes nothing. */
export async function create(a: Account, p: AdPlan, name: string): Promise<string> {
  if (a.money !== "USD") throw new NotReady({ state: "error", text: `This Google Ads account is in ${a.money}. The admin only works with US dollars.` });
  const ops = operations(a.id, p, name, today(a.zone));
  await mutate(a, ops, true);
  const out = await mutate<{ mutateOperationResponses?: { campaignResult?: { resourceName: string } }[] }>(a, ops);
  return out.mutateOperationResponses?.find((x) => x.campaignResult)?.campaignResult?.resourceName.split("/").pop() ?? "";
}

async function one(a: Account, id: string) {
  const [r] = await search(a, `SELECT campaign.id, campaign.name, campaign.status, campaign.start_date_time, campaign.end_date_time, campaign.final_url_suffix, campaign_budget.period, campaign_budget.total_amount_micros, metrics.cost_micros FROM campaign WHERE campaign.id = ${id} AND campaign.status != 'REMOVED'`);
  if (!r?.campaign) throw new NotReady({ state: "error", text: "That campaign isn't in this account." });
  return r;
}

/** Turns a campaign on or off. Turning on is only for ones made here, with a budget that can't be passed, and only if the person saw that same budget. */
export async function flip(a: Account, id: string, on: boolean, seen: number): Promise<{ name: string; end: string; total: number }> {
  const r = await one(a, id);
  const c = r.campaign!;
  const total = r.campaignBudget?.period === "CUSTOM_PERIOD" ? dollars(r.campaignBudget.totalAmountMicros) : 0;
  let end = (c.endDateTime ?? "").slice(0, 10);
  const change: Record<string, string> = { resourceName: `customers/${a.id}/campaigns/${id}`, status: on ? "ENABLED" : "PAUSED" };
  if (on) {
    if (!total || !/utm_campaign=[a-z0-9-]+_\{campaignid\}/.test(c.finalUrlSuffix ?? "")) throw new NotReady({ state: "error", text: "This campaign wasn't made here, so turn it on in Google Ads." });
    if (Math.abs(total - seen) > 0.004) throw new NotReady({ state: "error", text: "The budget changed since this page loaded. Reload and look again." });
    const now = today(a.zone);
    if (!n(r.metrics?.costMicros)) {
      // It sat switched off for a while, so give it its full number of days from today.
      const fresh = plus(now, Math.max(2, Math.round((Date.parse(end) - Date.parse((c.startDateTime ?? "").slice(0, 10))) / 864e5)));
      if (fresh > end) change.endDateTime = `${(end = fresh)} 23:59:59`;
    } else if (end < now) throw new NotReady({ state: "error", text: "This campaign already finished. Make a new one." });
  }
  await mutate(a, [{ campaignOperation: { update: change, updateMask: Object.keys(change).filter((k) => k !== "resourceName").join(",") } }]);
  return { name: c.name, end, total };
}

/** Stops a campaign from showing for a search. */
export async function block(a: Account, id: string, text: string): Promise<string> {
  const r = await one(a, id);
  await mutate(a, [{ campaignCriterionOperation: { create: { campaign: `customers/${a.id}/campaigns/${id}`, negative: true, keyword: { text, matchType: "EXACT" } } } }]);
  return r.campaign!.name;
}
