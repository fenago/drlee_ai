"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseBrowser";
import type { Role, Sale, StaffRole } from "@/lib/admin";

export interface ClassRow {
  slug: string;
  name: string;
  topic: string;
  open: boolean;
  prices: { id: string; name: string; price: number }[];
}
export interface Account {
  id: string | null;
  email: string;
  name: string;
  role: StaffRole | null;
  on_list: boolean;
  confirmed: boolean;
  joined: string;
  last_seen: string | null;
}
export interface Person extends Account {
  as: Role;
  cents: number;
  bought: string[];
}

export const Me = createContext<{ id: string; role: StaffRole; classes: ClassRow[] }>(null!);
export const useMe = () => useContext(Me);

/** Calls the admin's own API as the signed-in person. Throws the server's plain-English message if it says no. */
export async function api<T>(path: string, init?: { method: string; body: object }): Promise<T> {
  const { data } = await supabase().auth.getSession();
  const r = await fetch(`/api/admin/${path}`, {
    method: init?.method,
    headers: { Authorization: `Bearer ${data.session?.access_token ?? ""}`, "Content-Type": "application/json" },
    body: init ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const out = await r.json().catch((): null => null);
  if (!r.ok || !out) throw new Error(out?.error ?? "Something went wrong. Please try again.");
  return out;
}

/** Runs a database function as the signed-in person. */
export async function rpc<T>(fn: string, args?: object): Promise<T> {
  const { data, error } = await supabase().rpc(fn, args);
  if (error) throw new Error(error.code === "42501" || error.code === "22023" ? `${error.message}.` : "Couldn't load that. Please try again.");
  return data as T;
}

export const getSales = () => api<{ sales: Sale[]; more: boolean }>("sales");
export const getAccounts = () => rpc<Account[]>("admin_people");

/** Accounts, the email list and buyers in one list, with prospect and customer worked out from sales. */
export function everyone(accounts: Account[], sales: Sale[]): Person[] {
  const all = new Map<string, Person>(accounts.map((a) => [a.email, { ...a, as: a.role ?? "prospect", cents: 0, bought: [] }]));
  for (const s of sales) {
    if (s.status !== "paid" || !s.email) continue;
    const at = new Date(s.at * 1000).toISOString();
    const p = all.get(s.email) ?? { id: null, email: s.email, name: s.name, role: null, on_list: false, confirmed: false, joined: at, last_seen: null, as: "customer", cents: 0, bought: [] };
    p.name ||= s.name;
    p.cents += s.cents;
    p.bought.push(s.what);
    if (!p.role) p.as = "customer";
    all.set(s.email, p);
  }
  return Array.from(all.values()).sort((a, b) => b.joined.localeCompare(a.joined));
}

export function useLoad<T>(get: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    setError("");
    return get()
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
    // "get" is always one of the fixed loaders, so it never needs to rerun by itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => void load(), [load]);
  return { data, setData, error, load };
}

export const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0 })}`;
export const day = (x: string | number) => new Date(typeof x === "number" ? x * 1000 : x).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
export const when = (x: string) => new Date(x).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** Saves a list as a spreadsheet file. */
export function saveCsv(name: string, rows: (string | number)[][]) {
  // A leading =, +, - or @ would run as a formula in a spreadsheet, so those get a quote mark in front.
  const cell = (v: string | number) => `"${String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const field = "mt-2 min-h-[48px] w-full rounded-xl border border-line bg-paper px-3 text-ink placeholder:text-mute";
export const small = "!min-h-[44px] !px-4 !py-2 text-[15px]";

export const Problem = ({ text, retry }: { text: string; retry?: () => void }) => (
  <div role="alert" className="rounded-2xl border border-line bg-card p-5 font-semibold">
    <p>{text}</p>
    {retry && (
      <button type="button" onClick={retry} className={`btn-line mt-4 ${small}`}>
        Try again
      </button>
    )}
  </div>
);
export const Wait = () => <p className="text-mute">Loading...</p>;
export const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-2xl border border-line p-6 text-mute">{children}</p>;
export const Tag = ({ on, children }: { on?: boolean; children: React.ReactNode }) => (
  <span className={`inline-block whitespace-nowrap rounded-lg px-2 py-0.5 text-sm font-semibold ${on ? "bg-iris text-white" : "border border-line text-ink"}`}>{children}</span>
);

/** A table on a computer, and a stack of labeled cards on a phone. */
export function Table({ head, rows }: { head: string[]; rows: { key: string; cells: React.ReactNode[] }[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <table className="block w-full text-left md:table">
        <thead className="hidden bg-card md:table-header-group">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 text-sm font-semibold text-mute">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map((r) => (
            <tr key={r.key} className="block border-t border-line p-4 first:border-t-0 md:table-row md:p-0 md:first:border-t">
              {r.cells.map((c, i) => (
                <td key={head[i]} className="flex items-baseline justify-between gap-4 py-1 md:table-cell md:border-t md:border-line md:px-4 md:py-3 md:align-middle">
                  <span className="shrink-0 text-sm text-mute md:hidden">{head[i]}</span>
                  <div className="min-w-0 text-right [overflow-wrap:anywhere] md:text-left">{c}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
