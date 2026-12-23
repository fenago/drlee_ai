// The partner (affiliate) program: the terms, and the shapes shared by the site, the admin page and a partner's own stats page.
// A partner is a Stripe promotion code with partner metadata, so Stripe stays the one record of every sale.

/** What a partner earns: this share of what the buyer actually paid. */
export const RATE = 0.4;
/** What a buyer saves with a partner's link or code. */
export const BUYER_OFF = 20;
/** A sale is paid out only once it's this many days old. Longer than the refund window on purpose (see /tos). */
export const HOLD_DAYS = 30;
/** How long the site remembers the partner who sent someone. */
export const REMEMBER_DAYS = 60;
/** Where the browser keeps it. */
export const STORE_KEY = "drlee-partner";

export const pct = (x: number) => `${Math.round(x * 100)}%`;
export const partnerLink = (code: string) => `https://drlee.ai/?ref=${code}`;

export type PartnerKind = "creator" | "training" | "company" | "other";
export const kinds: Record<PartnerKind, string> = {
  creator: "Creator, newsletter or community",
  training: "Training company",
  company: "Company training its own team",
  other: "Something else",
};

/** One sale that came through a partner. Partners see these without the buyer's name or email. */
export interface PartnerSale {
  id: string;
  at: number;
  what: string;
  cents: number;
  earned: number;
  /** pending: inside the refund window. owed: ready to pay. paid: already paid. refunded: no commission. */
  state: "pending" | "owed" | "paid" | "refunded";
  buyer?: string;
}

export interface Partner {
  id: string;
  code: string;
  active: boolean;
  name: string;
  email: string;
  kind: PartnerKind;
  note: string;
  rate: number;
  /** Sales made on or before this time (seconds) are already paid. */
  paidThrough: number;
  paidCents: number;
  key: string;
  sales: PartnerSale[];
  totals: { sales: number; cents: number; pending: number; owed: number; paid: number };
}

/** Sorts each sale into pending, owed, paid or refunded, and adds them up. */
export function tally(sales: Omit<PartnerSale, "state">[], refunded: Set<string>, paidThrough: number, now = Date.now() / 1000) {
  const hold = HOLD_DAYS * 86400;
  const out: PartnerSale[] = sales.map((s) => ({
    ...s,
    state: refunded.has(s.id) ? "refunded" : s.at <= paidThrough ? "paid" : s.at <= now - hold ? "owed" : "pending",
  }));
  const sum = (st: PartnerSale["state"]) => out.filter((s) => s.state === st).reduce((a, s) => a + s.earned, 0);
  return {
    sales: out,
    totals: { sales: out.filter((s) => s.state !== "refunded").length, cents: out.filter((s) => s.state !== "refunded").reduce((a, s) => a + s.cents, 0), pending: sum("pending"), owed: sum("owed"), paid: sum("paid") },
  };
}

/** The same memory as components/site/RememberPartner.tsx, for the plain lesson pages. */
export const rememberScript = `try{var r=new URLSearchParams(location.search).get("ref");if(r&&/^[A-Za-z0-9]{3,40}$/.test(r))localStorage.setItem(${JSON.stringify(STORE_KEY)},JSON.stringify({code:r.toUpperCase(),until:Date.now()+${REMEMBER_DAYS}*864e5}))}catch(e){}`;
