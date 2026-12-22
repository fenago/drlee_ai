"use client";

import { useState } from "react";
import { BUYER_OFF, HOLD_DAYS, Partner, PartnerKind, RATE, kinds, partnerLink, pct } from "@/lib/partners";
import { api, day, Empty, field, Problem, small, Table, Tag, useLoad, useMe, usd, Wait } from "./shared";

const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const suggest = (name: string) => (name.replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 8) || "PARTNER") + Array.from(crypto.getRandomValues(new Uint8Array(2)), (n) => letters[n % 32]).join("");
const statsLink = (p: Partner) => `https://drlee.ai/partners/stats?code=${p.code}&key=${p.key}`;
const welcome = (p: Partner) =>
  [
    `Hi ${p.name.split(" ")[0]},`,
    "",
    "You're in! Welcome to the DrLee.ai partner program.",
    "",
    `Your code: ${p.code}`,
    `Your link: ${partnerLink(p.code)} (you can also add ?ref=${p.code} to any drlee.ai page)`,
    `Your stats: ${statsLink(p)} (keep this one private)`,
    "",
    `Anyone who uses your link or code gets ${BUYER_OFF}% off any masterclass, and you earn ${pct(p.rate)} of what they pay. Payouts are monthly, for sales older than ${HOLD_DAYS} days.`,
    "",
    "The free lessons at drlee.ai/learn are the easiest thing to share. The site remembers you sent someone for 60 days.",
    "",
    "Dr. Lee",
  ].join("\n");

const load = () => api<{ partners: Partner[]; refundsChecked: boolean }>("partners");

export default function Partners() {
  const { role } = useMe();
  const isManager = role === "manager";
  const { data, setData, error, load: reload } = useLoad(load);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<PartnerKind>("creator");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [wrong, setWrong] = useState("");
  const [copied, setCopied] = useState("");
  const [made, setMade] = useState<Partner | null>(null);

  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      window.prompt("Copy this:", text);
    }
  };
  const put = (p: Partner) => setData((old) => (old ? { ...old, partners: old.partners.some((x) => x.id === p.id) ? old.partners.map((x) => (x.id === p.id ? p : x)) : [p, ...old.partners] } : old));

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("add");
    setWrong("");
    try {
      const { partner } = await api<{ partner: Partner }>("partners", { method: "POST", body: { name, email, code: code || suggest(name), kind, note } });
      put(partner);
      setMade(partner);
      setName(""); setEmail(""); setCode(""); setNote("");
    } catch (x) {
      setWrong(x instanceof Error ? x.message : String(x));
    }
    setBusy("");
  };

  const change = async (p: Partner, body: object, ask?: string) => {
    if (ask && !window.confirm(ask)) return;
    setBusy(p.id);
    setWrong("");
    try {
      put((await api<{ partner: Partner }>("partners", { method: "PATCH", body: { id: p.id, ...body } })).partner);
    } catch (x) {
      setWrong(x instanceof Error ? x.message : String(x));
    }
    setBusy("");
  };

  const owedAll = data?.partners.reduce((a, p) => a + p.totals.owed, 0) ?? 0;

  return (
    <div className="space-y-12">
      <div className="rounded-2xl border border-line bg-card p-6">
        <p className="text-lg">Partners earn <strong>{pct(RATE)}</strong> of what each buyer pays, and their buyers get <strong>{BUYER_OFF}% off</strong>. A sale is ready to pay once it&apos;s {HOLD_DAYS} days old. You pay partners yourself (PayPal, Zelle or a bank transfer), then press <em>Mark paid</em> here.</p>
        <p className="mt-3 text-mute">Applications from drlee.ai/partners arrive by email. Add the people you approve below.</p>
      </div>

      {!isManager && (
        <form onSubmit={add} className="rounded-2xl border border-line p-6">
          <h2 className="text-xl font-bold">Add a partner</h2>
          <div className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
            <label className="font-semibold">Name<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} className={field} /></label>
            <label className="font-semibold">Email (where you&apos;ll pay them)<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={200} className={field} /></label>
            <label className="font-semibold">
              What they are
              <select value={kind} onChange={(e) => setKind(e.target.value as PartnerKind)} className={field}>
                {Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="font-semibold">
              Their code
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} placeholder={name ? suggest(name).replace(/..$/, "") + "…" : "Made from their name"} minLength={3} maxLength={40} autoComplete="off" className={`${field} tracking-wider`} />
            </label>
            <label className="font-semibold sm:col-span-2">Note (only staff see this)<input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="YouTube, 40k subscribers" className={field} /></label>
          </div>
          <button type="submit" disabled={!!busy} className="btn-iris mt-6">{busy === "add" ? "Adding..." : "Add the partner"}</button>
        </form>
      )}

      {wrong && <p role="alert" className="rounded-xl border border-line bg-card p-4 font-semibold">{wrong}</p>}

      {made && (
        <div role="status" className="rounded-2xl border border-line bg-card p-6">
          <p className="text-mute">Ready to send to {made.name}</p>
          <p className="mt-1 text-3xl font-extrabold tracking-wider">{made.code}</p>
          <p className="mt-2">Copy the welcome note and email it to them from your own inbox. It has their code, their link and their private stats page.</p>
          <button type="button" onClick={() => void copy(welcome(made), "welcome")} className={`btn-ink mt-4 ${small}`}>{copied === "welcome" ? "Copied" : "Copy the welcome note"}</button>
        </div>
      )}

      <section>
        <h2 className="mb-2 text-xl font-bold">Your partners</h2>
        {data && <p className="mb-4 text-mute">Ready to pay now: <strong className="text-ink">{usd(owedAll)}</strong>{!data.refundsChecked && ". The site's Stripe key can't see refunds, so check a sale in Stripe before you pay for it."}</p>}
        {error ? (
          <Problem text={error} retry={() => void reload()} />
        ) : !data ? (
          <Wait />
        ) : !data.partners.length ? (
          <Empty>No partners yet. When someone applies, you&apos;ll get an email. Add them above.</Empty>
        ) : (
          <Table
            head={["Partner", "Sales", "Waiting", "Ready to pay", "Paid", "Status", ""]}
            rows={data.partners.map((p) => ({
              key: p.id,
              cells: [
                <div key="n">
                  <strong>{p.name}</strong> <span className="tracking-wide text-mute">{p.code}</span>
                  <p className="text-sm text-mute">{kinds[p.kind]} · {p.email}{p.paidThrough ? ` · paid through ${day(p.paidThrough)}` : ""}</p>
                </div>,
                <div key="s">{p.totals.sales}<p className="text-sm text-mute">{usd(p.totals.cents)}</p></div>,
                usd(p.totals.pending),
                <strong key="o">{usd(p.totals.owed)}</strong>,
                usd(p.paidCents),
                <Tag key="t" on={p.active}>{p.active ? "On" : "Off"}</Tag>,
                <div key="a" className="flex flex-wrap justify-end gap-x-4 gap-y-1">
                  <button type="button" onClick={() => void copy(statsLink(p), `s${p.id}`)} className="min-h-[40px] font-semibold text-accent underline underline-offset-4">{copied === `s${p.id}` ? "Copied" : "Copy stats link"}</button>
                  <button type="button" onClick={() => void copy(welcome(p), `w${p.id}`)} className="min-h-[40px] font-semibold underline underline-offset-4">{copied === `w${p.id}` ? "Copied" : "Copy welcome note"}</button>
                  {!isManager && p.totals.owed > 0 && (
                    <button type="button" disabled={!!busy} onClick={() => void change(p, { paid: true }, `Did you send ${p.name} ${usd(p.totals.owed)}? This records it as paid.`)} className="min-h-[40px] font-semibold underline underline-offset-4">
                      {busy === p.id ? "One second..." : "Mark paid"}
                    </button>
                  )}
                  {!isManager && (
                    <button type="button" disabled={!!busy} onClick={() => void change(p, { active: !p.active })} className="min-h-[40px] font-semibold underline underline-offset-4">{p.active ? "Turn off" : "Turn on"}</button>
                  )}
                </div>,
              ],
            }))}
          />
        )}
      </section>
    </div>
  );
}
