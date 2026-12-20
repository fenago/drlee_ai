"use client";

import { useEffect, useState } from "react";
import type { PriceRow } from "@/lib/admin";
import { formatNames } from "@/lib/catalog";
import { api, Empty, field, Problem, small, Tag, useLoad, useMe, Wait } from "./shared";

const load = () => api<{ rows: PriceRow[] }>("prices").then((r) => r.rows);

export default function Prices() {
  const me = useMe();
  const { data, setData, error, load: reload } = useLoad(load);
  const [find, setFind] = useState("");

  // The Masterclasses page links here with one class picked.
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("class");
    const c = me.classes.find((x) => x.slug === want);
    if (c) setFind(c.name);
  }, [me.classes]);

  if (error) return <Problem text={error} retry={() => void reload()} />;
  if (!data) return <Wait />;
  const q = find.trim().toLowerCase();
  const rows = data.filter((r) => !q || `${r.name} ${r.about}`.toLowerCase().includes(q));
  return (
    <div className="space-y-5">
      <label className="block max-w-[420px] font-semibold">
        Find a masterclass or bundle
        <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Name or topic" className={field} />
      </label>
      <p className="text-mute">{me.role === "manager" ? "Only an admin can change prices." : "Checkout uses the new price right away. A page that's already open shows it after a refresh."}</p>
      {rows.length ? (
        <div className="divide-y divide-line rounded-2xl border border-line">
          {rows.map((r) => (
            <Row key={r.item} r={r} canEdit={me.role !== "manager"} onSaved={(prices) => setData(data.map((x) => (x.item === r.item ? { ...x, prices } : x)))} />
          ))}
        </div>
      ) : (
        <Empty>Nothing matches that.</Empty>
      )}
    </div>
  );
}

function Row({ r, canEdit, onSaved }: { r: PriceRow; canEdit: boolean; onSaved: (p: PriceRow["prices"]) => void }) {
  const was = () => Object.fromEntries(r.formats.map((f) => [f, r.prices[f] ? String(r.prices[f]) : ""]));
  const [v, setV] = useState<Record<string, string>>(was);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [wrong, setWrong] = useState("");
  const changed = r.formats.some((f) => v[f] !== (r.prices[f] ? String(r.prices[f]) : ""));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    // A missing or extra zero is easy to type and expensive to miss.
    const jump = r.formats.find((f) => r.prices[f] && (Number(v[f]) < r.prices[f]! / 3 || Number(v[f]) > r.prices[f]! * 3));
    if (jump && !window.confirm(`${r.name}, ${formatNames[jump]} goes from $${r.prices[jump]!.toLocaleString("en-US")} to $${Number(v[jump]).toLocaleString("en-US")}. Is that right?`)) return;
    setBusy(true);
    setWrong("");
    setNote("");
    try {
      const { prices } = await api<{ prices: PriceRow["prices"] }>("prices", { method: "POST", body: { item: r.item, prices: Object.fromEntries(r.formats.map((f) => [f, Number(v[f])])) } });
      onSaved(prices);
      setNote("Saved. It's live.");
    } catch (x) {
      setWrong(x instanceof Error ? x.message : String(x));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={save} aria-label={r.name} className="grid gap-x-8 gap-y-4 p-5 xl:grid-cols-[1fr_1.5fr]">
      <div>
        <p className="font-bold">
          {r.name} {!r.open && <Tag>Soon</Tag>}
        </p>
        <p className="text-sm text-mute">{r.about}</p>
      </div>
      <div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {r.formats.map((f) => (
            <label key={f} className="text-sm text-mute">
              {formatNames[f]}
              <span className="mt-1 flex min-h-[44px] items-center rounded-xl border border-line bg-paper px-3 text-base text-ink focus-within:outline focus-within:outline-2 focus-within:outline-accent">
                $
                <input
                  inputMode="numeric"
                  required
                  readOnly={!canEdit}
                  value={v[f]}
                  onChange={(e) => {
                    setV({ ...v, [f]: e.target.value.replace(/\D/g, "").slice(0, 6) });
                    setNote("");
                  }}
                  className="min-w-0 flex-1 bg-transparent pl-1 font-semibold tabular-nums outline-none"
                />
              </span>
            </label>
          ))}
        </div>
        {changed && (
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className={`btn-iris ${small}`}>
              {busy ? "Saving..." : "Save"}
            </button>
            <button type="button" disabled={busy} onClick={() => setV(was())} className={`btn-line ${small}`}>
              Undo
            </button>
          </div>
        )}
        {wrong && (
          <p role="alert" className="mt-3 font-semibold">
            {wrong}
          </p>
        )}
        <p role="status" className="mt-2 font-semibold text-accent empty:hidden">
          {!changed && note}
        </p>
      </div>
    </form>
  );
}
