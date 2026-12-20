"use client";

import { useEffect, useRef, useState } from "react";
import { Coupon, MANAGER_MAX_PERCENT } from "@/lib/admin";
import { formatNames, FormatId } from "@/lib/catalog";
import { api, day, Empty, field, Problem, small, Table, Tag, useLoad, useMe, usd, Wait } from "./shared";

// No 0, O, 1 or I, so a code is easy to read out loud.
const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makeCode = () => "DRLEE" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => letters[n % 32]).join("");

const load = () => api<{ coupons: Coupon[] }>("coupons").then((r) => r.coupons);

export default function Coupons() {
  const { role, classes } = useMe();
  const isManager = role === "manager";
  const { data, setData, error, load: reload } = useLoad(load);
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<Coupon["off"]>(isManager ? "percent" : "free");
  const [value, setValue] = useState("");
  const [slug, setSlug] = useState("");
  const [format, setFormat] = useState("selfPaced");
  const [max, setMax] = useState("1");
  const [expires, setExpires] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [wrong, setWrong] = useState("");
  const [made, setMade] = useState<Coupon | null>(null);
  const [copied, setCopied] = useState("");
  const result = useRef<HTMLDivElement>(null);

  // The link on the Masterclasses page opens this form with that class already picked.
  useEffect(() => {
    setCode(makeCode());
    const want = new URLSearchParams(window.location.search).get("class");
    if (want && classes.some((c) => c.slug === want && c.open)) setSlug(want);
  }, [classes]);

  const open = classes.filter((c) => c.open);
  const cls = open.find((c) => c.slug === slug);
  const ways = cls ? cls.prices : (Object.keys(formatNames) as FormatId[]).map((id) => ({ id: id as string, name: formatNames[id], price: 0 }));
  // Picking a class that doesn't come in the chosen format falls back to any format.
  const way = format && ways.some((w) => w.id === format) ? format : "";
  const nameOf = (s: string | null) => (s ? classes.find((c) => c.slug === s)?.name ?? s : "Any masterclass");
  const link = (c: Coupon) => (c.slug ? `https://drlee.ai/courses/${c.slug}?code=${c.code}#join` : `https://drlee.ai/catalog`);

  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      window.prompt("Copy this:", text);
    }
  };

  const make = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("make");
    setWrong("");
    try {
      const { coupon } = await api<{ coupon: Coupon }>("coupons", { method: "POST", body: { code, kind, value: Number(value), slug, format: way, max: max ? Number(max) : null, expires, note } });
      setMade(coupon);
      setData((old) => [coupon, ...(old ?? [])]);
      setCode(makeCode());
      setNote("");
      setTimeout(() => result.current?.focus(), 0);
    } catch (x) {
      setWrong(x instanceof Error ? x.message : String(x));
    }
    setBusy("");
  };

  const flip = async (c: Coupon) => {
    setBusy(c.id);
    setWrong("");
    try {
      const { coupon } = await api<{ coupon: Coupon }>("coupons", { method: "PATCH", body: { id: c.id, active: !c.active } });
      setData((old) => (old ?? []).map((x) => (x.id === c.id ? coupon : x)));
    } catch (x) {
      setWrong(x instanceof Error ? x.message : String(x));
    }
    setBusy("");
  };

  return (
    <div className="space-y-12">
      <form onSubmit={make} className="rounded-2xl border border-line p-6">
        <h2 className="text-xl font-bold">Make a coupon</h2>
        <div className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
          <label className="font-semibold">
            What it does
            <select value={kind} onChange={(e) => setKind(e.target.value)} className={field}>
              {!isManager && <option value="free">Makes it free</option>}
              <option value="percent">Takes a percent off</option>
              {!isManager && <option value="amount">Takes dollars off</option>}
            </select>
          </label>
          {kind !== "free" ? (
            <label className="font-semibold">
              {kind === "percent" ? "Percent off" : "Dollars off"}
              <input type="number" inputMode="numeric" min={1} max={kind === "percent" ? (isManager ? MANAGER_MAX_PERCENT : 100) : undefined} step={1} required value={value} onChange={(e) => setValue(e.target.value)} placeholder={kind === "percent" ? "25" : "200"} className={field} />
            </label>
          ) : (
            <div className="hidden sm:block" />
          )}
          <label className="font-semibold">
            Masterclass
            <select value={slug} onChange={(e) => setSlug(e.target.value)} className={field}>
              <option value="">Any masterclass</option>
              {open.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="font-semibold">
            Format
            <select value={way} onChange={(e) => setFormat(e.target.value)} className={field}>
              {ways.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                  {w.price ? ` (${usd(w.price * 100)})` : ""}
                </option>
              ))}
              <option value="">Any format, even one-on-one</option>
            </select>
          </label>
          <label className="font-semibold">
            How many people can use it
            <input type="number" inputMode="numeric" min={1} step={1} value={max} onChange={(e) => setMax(e.target.value)} placeholder="No limit" className={field} />
          </label>
          <label className="font-semibold">
            Last day it works (optional)
            <input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} className={field} />
          </label>
          <label className="font-semibold">
            Code
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} required minLength={3} maxLength={40} autoComplete="off" className={`${field} tracking-wider`} />
          </label>
          <label className="font-semibold">
            Who it&apos;s for (only staff see this)
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Friend from the conference" className={field} />
          </label>
        </div>
        {!max && kind === "free" && <p className="mt-4 font-semibold">With no limit, anyone who gets this code can take the masterclass free.</p>}
        {wrong && (
          <p role="alert" className="mt-5 rounded-xl border border-line bg-card p-4 font-semibold">
            {wrong}
          </p>
        )}
        <button type="submit" disabled={!!busy} className="btn-iris mt-6">
          {busy === "make" ? "Making it..." : "Make the coupon"}
        </button>
      </form>

      {made && (
        <div ref={result} tabIndex={-1} role="status" className="rounded-2xl border border-line bg-card p-6 outline-none">
          <p className="text-mute">Ready to send</p>
          <p className="mt-1 text-3xl font-extrabold tracking-wider [overflow-wrap:anywhere]">{made.code}</p>
          <p className="mt-2">
            {made.off}, {nameOf(made.slug)}
            {made.slug ? ". The link fills in the code for them." : ". They type the code at checkout."}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => void copy(made.code, "code")} className={`btn-ink ${small}`}>
              {copied === "code" ? "Copied" : "Copy the code"}
            </button>
            {made.slug && (
              <button type="button" onClick={() => void copy(link(made), "link")} className={`btn-line ${small}`}>
                {copied === "link" ? "Copied" : "Copy the link"}
              </button>
            )}
          </div>
        </div>
      )}

      <section>
        <h2 className="mb-4 text-xl font-bold">Your coupons</h2>
        {error ? (
          <Problem text={error} retry={() => void reload()} />
        ) : !data ? (
          <Wait />
        ) : !data.length ? (
          <Empty>No coupons yet. Make your first one above.</Empty>
        ) : (
          <Table
            head={["Code", "Does", "Works on", "Used", "Ends", "Status", ""]}
            rows={data.map((c) => ({
              key: c.id,
              cells: [
                <div key="c">
                  <strong className="tracking-wide">{c.code}</strong>
                  {c.note && <p className="text-sm text-mute">{c.note}</p>}
                </div>,
                c.off,
                <div key="w">
                  {nameOf(c.slug)}
                  <p className="text-sm text-mute">{c.format ? formatNames[c.format as FormatId] : "Any format"}</p>
                </div>,
                c.max ? `${c.used} of ${c.max}` : c.used,
                c.expires ? day(c.expires) : "Never",
                <Tag key="s" on={c.active}>
                  {c.active ? "On" : c.max && c.used >= c.max ? "Used up" : c.expires && c.expires * 1000 < Date.now() ? "Ended" : "Off"}
                </Tag>,
                <div key="a" className="flex flex-wrap justify-end gap-x-4 gap-y-1">
                  {c.active && (
                    <button type="button" onClick={() => void copy(c.slug ? link(c) : c.code, c.id)} className="min-h-[40px] font-semibold text-accent underline underline-offset-4">
                      {copied === c.id ? "Copied" : c.slug ? "Copy link" : "Copy code"}
                    </button>
                  )}
                  {!isManager && (c.active || !((c.max && c.used >= c.max) || (c.expires && c.expires * 1000 < Date.now()))) && (
                    <button type="button" disabled={!!busy} onClick={() => void flip(c)} aria-label={`Turn ${c.active ? "off" : "on"} ${c.code}`} className="min-h-[40px] font-semibold underline underline-offset-4">
                      {busy === c.id ? "One second..." : c.active ? "Turn off" : "Turn on"}
                    </button>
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
