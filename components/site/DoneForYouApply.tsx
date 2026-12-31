"use client";

import { useState } from "react";
import { enrollLink } from "@/lib/catalog";
import { adBudgets } from "@/lib/doneForYou";
import { track } from "@/lib/track";

const field = "mt-2 min-h-[52px] w-full rounded-xl border border-line bg-paper px-4 text-lg text-ink placeholder:text-mute";

/** The done-for-you application. It emails Dr. Lee; nothing is stored and nothing is charged. */
export default function DoneForYouApply() {
  const [state, setState] = useState<"" | "busy" | "sent">("");
  const [wrong, setWrong] = useState("");

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState("busy");
    setWrong("");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/done-for-you", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? "That didn't send. Please try again, or email us.");
      track("generate_lead", { what: "done_for_you_application" });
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
        <p className="mt-3 text-lg">Dr. Lee reads every one and will write back either way. You haven&apos;t paid or agreed to anything.</p>
      </div>
    );

  return (
    <form onSubmit={send} className="grid gap-5 rounded-3xl border border-line bg-card p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-semibold">Your name<input name="name" required maxLength={100} autoComplete="name" className={field} /></label>
        <label className="font-semibold">Email<input name="email" type="email" required maxLength={200} autoComplete="email" className={field} /></label>
      </div>
      <label className="font-semibold">Link to your app or site<input name="app" required maxLength={300} inputMode="url" placeholder="yourapp.com" className={field} /></label>
      <label className="font-semibold">What does it do, and who is it for?<textarea name="about" required maxLength={1500} rows={3} className={`${field} py-3`} /></label>
      <label className="font-semibold">What do you want to happen?<textarea name="goal" required maxLength={1500} rows={3} placeholder="More sign-ups, my first paying customers, more calls..." className={`${field} py-3`} /></label>
      <label className="font-semibold">
        What could you spend on ads?
        <select name="budget" defaultValue="unsure" className={field}>
          {Object.entries(adBudgets).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      {/* Only robots fill this in. */}
      <input name="website_url" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {wrong && (
        <p role="alert" className="rounded-xl border border-line bg-paper p-4 font-semibold">
          {wrong} <a href={enrollLink("Done for you: get traffic to my app", "Hi Dr. Lee,\n\nMy app: \nWho it's for: \nWhat I want to happen: ")} className="text-accent underline underline-offset-4">Email us</a>
        </p>
      )}
      <button type="submit" disabled={state === "busy"} className="btn-iris justify-self-start">{state === "busy" ? "Sending..." : "Send my application"}</button>
      <p className="text-sm text-mute">Applying is free, and it doesn&apos;t guarantee a seat. We only use this to answer you.</p>
    </form>
  );
}
