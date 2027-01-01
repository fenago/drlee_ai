import { googleEmail, googlePass } from "@/lib/googlePass";
import { AdPlan, AdsData, Campaign, Review, Slice, change, EVERYWHERE, Keyword, Missing, Place, SUFFIX } from "@/lib/ads";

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
  adGroupCriterion?: { keyword?: { text: string }; primaryStatus?: string; primaryStatusReasons?: string[] };
  adGroupAd?: { policySummary?: { approvalStatus?: string; reviewStatus?: string; policyTopicEntries?: { topic?: string; type?: string }[] } };
  geoTargetConstant?: { resourceName: string; name: string };
  searchTermView?: { searchTerm: string; status: string };
  segments?: { date: string; device?: string; hour?: number; geoTargetRegion?: string };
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

const KEYWORD_NOTE: Record<string, string> = {
  AD_GROUP_CRITERION_DISAPPROVED: "Google turned it down",
  AD_GROUP_CRITERION_RARELY_SERVED: "Too few people search this",
  AD_GROUP_CRITERION_LOW_QUALITY: "Google thinks the page isn't a close match",
  AD_GROUP_CRITERION_UNDER_REVIEW: "Google is checking it",
  AD_GROUP_CRITERION_PENDING_REVIEW: "Google is checking it",
  AD_GROUP_CRITERION_BELOW_FIRST_PAGE_BID: "Your top price is too low for page one",
  AD_GROUP_CRITERION_RESTRICTED: "Google limits where it can show",
  AD_GROUP_CRITERION_PAUSED: "Switched off",
  AD_GROUP_CRITERION_PAUSED_DUE_TO_LOW_ACTIVITY: "Google switched it off, too few searches",
};
const keywordNote = (c: Row["adGroupCriterion"]) => (c?.primaryStatusReasons ?? []).map((r) => KEYWORD_NOTE[r]).find(Boolean) ?? (!c?.primaryStatus || c.primaryStatus === "ELIGIBLE" ? "Ready to show" : words(c.primaryStatus));

/** One answer for a campaign's ads. One approved ad is enough for it to run. */
export function reviewOf(rows: Row[]): Review {
  const all = rows.map((r) => r.adGroupAd?.policySummary ?? {});
  const has = (k: "approvalStatus" | "reviewStatus", ...v: string[]) => all.some((x) => v.includes(x[k] ?? ""));
  const why = () => Array.from(new Set(all.flatMap((x) => (x.policyTopicEntries ?? []).filter((t) => t.type !== "DESCRIPTIVE" && t.type !== "BROADENING").map((t) => words(t.topic ?? ""))))).filter(Boolean);
  if (!all.length) return { is: "none", why: [] };
  if (has("approvalStatus", "APPROVED")) return { is: "approved", why: [] };
  if (has("approvalStatus", "APPROVED_LIMITED", "AREA_OF_INTEREST_ONLY")) return { is: "limited", why: why() };
  if (has("reviewStatus", "REVIEW_IN_PROGRESS", "UNDER_APPEAL", "ELIGIBLE_MAY_SERVE") || !has("approvalStatus", "DISAPPROVED")) return { is: "checking", why: [] };
  return { is: "refused", why: why() };
}

/** Adds rows up by name. */
function slices(rows: Row[], name: (r: Row) => string): Slice[] {
  const m = new Map<string, Slice>();
  for (const r of rows) {
    const k = name(r), x = m.get(k) ?? [k, 0, 0, 0];
    m.set(k, [k, x[1] + n(r.metrics?.impressions), x[2] + n(r.metrics?.clicks), x[3] + dollars(r.metrics?.costMicros)]);
  }
  return Array.from(m.values()).sort((a, b) => b[1] - a[1]);
}
const DEVICE: Record<string, string> = { MOBILE: "Phone", DESKTOP: "Computer", TABLET: "Tablet", CONNECTED_TV: "TV" };
const HOUR = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;

export async function report(a: Account, days: number): Promise<Extract<AdsData, { state: "ready" }>> {
  const last = today(a.zone);
  const first = plus(last, 1 - days);
  const span = `segments.date BETWEEN '${first}' AND '${last}'`;
  const sums = "metrics.cost_micros, metrics.clicks, metrics.impressions";
  // Extra detail. If Google won't answer one of these, the rest of the page still works.
  const extra = (q: string) =>
    search(a, q).catch((e): null => {
      console.error("Google Ads detail:", e instanceof NotReady ? JSON.stringify(e.why) : e);
      return null;
    });
  const where = async () => {
    const rows = await extra(`SELECT campaign.id, segments.geo_target_region, ${sums} FROM user_location_view WHERE ${span}`);
    const ids = Array.from(new Set((rows ?? []).map((r) => r.segments?.geoTargetRegion).filter((x): x is string => !!x && /^geoTargetConstants\/\d+$/.test(x))));
    const names = ids.length ? await extra(`SELECT geo_target_constant.resource_name, geo_target_constant.name FROM geo_target_constant WHERE geo_target_constant.resource_name IN (${ids.map((x) => `'${x}'`).join(", ")})`) : [];
    const by = new Map((names ?? []).map((r) => [r.geoTargetConstant!.resourceName, r.geoTargetConstant!.name]));
    return rows && names && slices(rows, (r) => by.get(r.segments?.geoTargetRegion ?? "") ?? "Somewhere else");
  };
  const [ever, daily, kw, terms, mine, ads, missed, devices, hours, places] = await Promise.all([
    search(a, "SELECT campaign.id, campaign.name, campaign.status, campaign.primary_status, campaign.primary_status_reasons, campaign.start_date_time, campaign.end_date_time, campaign.final_url_suffix, campaign_budget.period, campaign_budget.amount_micros, campaign_budget.total_amount_micros, metrics.cost_micros FROM campaign WHERE campaign.status != 'REMOVED' ORDER BY campaign.id DESC LIMIT 100"),
    search(a, `SELECT campaign.id, segments.date, metrics.cost_micros, metrics.clicks, metrics.impressions FROM campaign WHERE ${span}`),
    search(a, `SELECT campaign.id, ad_group_criterion.keyword.text, metrics.cost_micros, metrics.clicks, metrics.impressions, metrics.search_impression_share, metrics.search_top_impression_share FROM keyword_view WHERE ${span} AND metrics.impressions > 0 ORDER BY metrics.cost_micros DESC LIMIT 100`),
    search(a, `SELECT campaign.id, search_term_view.search_term, search_term_view.status, metrics.cost_micros, metrics.clicks, metrics.impressions FROM search_term_view WHERE ${span} ORDER BY metrics.cost_micros DESC LIMIT 100`),
    extra("SELECT campaign.id, campaign.status, ad_group_criterion.keyword.text, ad_group_criterion.primary_status, ad_group_criterion.primary_status_reasons FROM ad_group_criterion WHERE ad_group_criterion.type = 'KEYWORD' AND ad_group_criterion.negative = FALSE AND ad_group_criterion.status != 'REMOVED' AND campaign.status = 'ENABLED' LIMIT 200"),
    extra("SELECT campaign.id, ad_group_ad.policy_summary.approval_status, ad_group_ad.policy_summary.review_status, ad_group_ad.policy_summary.policy_topic_entries FROM ad_group_ad WHERE ad_group_ad.status = 'ENABLED' AND campaign.status != 'REMOVED' LIMIT 500"),
    extra(`SELECT campaign.id, metrics.search_impression_share, metrics.search_budget_lost_impression_share, metrics.search_rank_lost_impression_share FROM campaign WHERE ${span} AND campaign.advertising_channel_type = 'SEARCH' AND campaign.status != 'REMOVED'`),
    extra(`SELECT campaign.id, segments.device, ${sums} FROM campaign WHERE ${span}`),
    extra(`SELECT campaign.id, segments.hour, ${sums} FROM campaign WHERE ${span}`),
    where(),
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
  const share = (v: string | number | undefined) => (v === undefined ? null : Math.round(Number(v) * 10000) / 100);
  const reachOf = (m: Row["metrics"]) => ({ shown: share(m?.searchImpressionShare), budget: share(m?.searchBudgetLostImpressionShare), rank: share(m?.searchRankLostImpressionShare) });
  const some = (r: Row) => ({ campaign: r.campaign!.id, spent: dollars(r.metrics?.costMicros), clicks: n(r.metrics?.clicks), shown: n(r.metrics?.impressions) });
  const byHour = hours && new Map(slices(hours, (r) => HOUR(n(r.segments?.hour))).map((x) => [x[0], x]));
  const key = (r: Row) => `${r.campaign!.id} ${r.adGroupCriterion!.keyword!.text.toLowerCase()}`;
  const notes = new Map((mine ?? []).map((r) => [key(r), keywordNote(r.adGroupCriterion)]));
  const seen = new Set(kw.map(key));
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
        review: ads && reviewOf(ads.filter((x) => x.campaign!.id === c.id)),
        reach: missed && reachOf(missed.find((x) => x.campaign!.id === c.id)?.metrics),
      };
    }),
    daily: Array.from({ length: days }, (_, i) => plus(first, i)).map((d) => [day(d), ...(dates.get(d) ?? ([0, 0] as [number, number]))]),
    // The ones that have shown, then every other keyword in an ad that's on.
    keywords: [...kw, ...(mine ?? []).filter((r) => !seen.has(key(r)))].map((r) => ({ ...some(r), text: r.adGroupCriterion!.keyword!.text, share: share(r.metrics?.searchImpressionShare), top: share(r.metrics?.searchTopImpressionShare), note: notes.get(key(r)) ?? (mine ? "Switched off" : "-") })),
    searches: terms.map((r) => ({ ...some(r), text: r.searchTermView!.searchTerm, state: r.searchTermView!.status })),
    devices: devices && slices(devices, (r) => DEVICE[r.segments?.device ?? ""] ?? "Other").filter((x) => x[1]),
    hours: byHour && Array.from({ length: 24 }, (_, h) => byHour.get(HOUR(h)) ?? ([HOUR(h), 0, 0, 0] as Slice)),
    places: places && places.filter((x) => x[1]).slice(0, 10),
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
