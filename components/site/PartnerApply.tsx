"use client";

import { useState } from "react";
import { kinds, PartnerKind } from "@/lib/partners";
import { track } from "@/lib/track";

const field = "mt-2 min-h-[52px] w-full rounded-xl border border-line bg-paper px-4 text-lg text-ink placeholder:text-mute";

/** The partner application. It emails Dr. Lee; nothing is stored. */
export default function PartnerApply() {
  const [kind, setKind] = useState<PartnerKind>("creator");
  const [state, setState] = useState<"" | "busy" | "sent">("");
  const [wrong, setWrong] = useState("");

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState("busy");
    setWrong("");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/partners/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? "That didn't send. Please try again.");
      track("generate_lead", { what: "partner_application" });
      setState("sent");
    } catch (x) {
      setWrong(x instanceof Error ? x.message : String(x));
      setState("");
    }
  };

  if (state === "sent")
    return (
      <div role="status" className="rounded-3xl border border-line bg-card p-6">
        <p className="display text-2xl">Thanks. Your application is in.</p>
        <p className="mt-3 text-lg">Dr. Lee&apos;s team reads every one. If it&apos;s a fit, you&apos;ll get an email with your own code, your link and your stats page.</p>
      </div>
    );

  return (
    <form onSubmit={send} className="grid gap-5 rounded-3xl border border-line bg-card p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-semibold">Your name<input name="name" required maxLength={100} autoComplete="name" className={field} /></label>
        <label className="font-semibold">Email<input name="email" type="email" required maxLength={200} autoComplete="email" className={field} /></label>
      </div>
      <label className="font-semibold">
        What describes you
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value as PartnerKind)} className={field}>
          {Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label className="font-semibold">
        {kind === "training" || kind === "company" ? "Your company and website" : "Where your audience is (links to your channel, newsletter or site)"}
        <input name="where" required maxLength={500} className={field} />
      </label>
      <label className="font-semibold">
        {kind === "training" ? "Roughly how many learners or corporate clients you serve" : "Roughly how many people you reach (optional)"}
        <input name="reach" maxLength={100} className={field} />
      </label>
      <label className="font-semibold">
        {kind === "training" ? "How you'd like to work together (reselling, co-delivery, private cohorts)" : "How you'd share the masterclasses"}
        <textarea name="how" maxLength={1500} rows={4} className={`${field} py-3`} />
      </label>
      {/* Only robots fill this in. */}
      <input name="website_url" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {wrong && <p role="alert" className="rounded-xl border border-line bg-paper p-4 font-semibold">{wrong}</p>}
      <button type="submit" disabled={state === "busy"} className="btn-iris justify-self-start">{state === "busy" ? "Sending..." : "Apply to be a partner"}</button>
    </form>
  );
}
