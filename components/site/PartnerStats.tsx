"use client";

import { useEffect, useState } from "react";
import { BUYER_OFF, HOLD_DAYS, PartnerSale, partnerLink, pct } from "@/lib/partners";

type Stats = { name: string; code: string; active: boolean; rate: number; paidCents: number; totals: { sales: number; cents: number; pending: number; owed: number; paid: number }; sales: PartnerSale[] };

const usd = (c: number) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const day = (s: number) => new Date(s * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const words: Record<PartnerSale["state"], string> = { pending: "In the refund window", owed: "To be paid next", paid: "Paid", refunded: "Refunded" };

/** A partner's own page, opened from their private link: /partners/stats?code=...&key=... */
export default function PartnerStats() {
  const [s, setS] = useState<Stats | null>(null);
  const [wrong, setWrong] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    fetch(`/api/partners/stats?${new URLSearchParams({ code: q.get("code") ?? "", key: q.get("key") ?? "" })}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        setS(j);
      })
      .catch((e) => setWrong(e instanceof Error && e.message ? e.message : "That didn't load. Please try again."));
  }, []);

  if (wrong) return <p role="alert" className="rounded-3xl border border-line bg-card p-6 text-lg">{wrong}</p>;
  if (!s) return <p className="text-mute">Loading...</p>;
  const link = partnerLink(s.code);
  const cards: [string, string][] = [
    ["Sales", String(s.totals.sales)],
    ["In the refund window", usd(s.totals.pending)],
    ["To be paid next", usd(s.totals.owed)],
    ["Paid so far", usd(s.paidCents)],
  ];
  return (
    <div className="grid gap-8">
      <div>
        <p className="font-semibold uppercase tracking-wide text-accent">Partner stats</p>
        <h1 className="display mt-2 text-4xl">Hi {s.name.split(" ")[0]}</h1>
        {!s.active && <p className="mt-3 rounded-xl border border-line bg-card p-4 font-semibold">Your code is turned off right now. Write to us if that&apos;s a surprise.</p>}
      </div>
      <div className="rounded-3xl border border-line bg-card p-6">
        <p className="text-lg">Your code is <strong className="tracking-wider">{s.code}</strong>. Buyers get {BUYER_OFF}% off, and you earn {pct(s.rate)} of what they pay. Add <strong>?ref={s.code}</strong> to any drlee.ai page, or share this link:</p>
        <button type="button" className="btn-line mt-4 font-mono text-sm [overflow-wrap:anywhere]" onClick={() => navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}>
          {copied ? "Copied" : link}
        </button>
      </div>
      <ul className="grid gap-4 sm:grid-cols-4">
        {cards.map(([k, v]) => (
          <li key={k} className="rounded-3xl border border-line bg-card p-5">
            <p className="text-mute">{k}</p>
            <p className="display mt-2 text-3xl tabular-nums">{v}</p>
          </li>
        ))}
      </ul>
      <p className="text-mute">Sales are paid monthly, once they are {HOLD_DAYS} days old, so refunds can settle first.</p>
      {s.sales.length ? (
        <div className="overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full min-w-[560px] text-left">
            <thead className="text-sm text-mute"><tr className="border-b border-line"><th className="p-3">Date</th><th className="p-3">Masterclass</th><th className="p-3">Paid</th><th className="p-3">You earn</th><th className="p-3">Status</th></tr></thead>
            <tbody>
              {s.sales.map((x) => (
                <tr key={x.id} className="border-b border-line last:border-0">
                  <td className="p-3">{day(x.at)}</td><td className="p-3">{x.what}</td><td className="p-3 tabular-nums">{usd(x.cents)}</td>
                  <td className="p-3 tabular-nums">{x.state === "refunded" ? "$0.00" : usd(x.earned)}</td><td className="p-3">{words[x.state]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-3xl border border-line bg-card p-6 text-lg">No sales yet. They&apos;ll show here as soon as someone buys with your link or code.</p>
      )}
    </div>
  );
}
