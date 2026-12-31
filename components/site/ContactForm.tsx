"use client";

import { useState } from "react";
import { enrollLink } from "@/lib/catalog";
import { sizes, topics } from "@/lib/consulting";
import { track } from "@/lib/track";

const field = "mt-2 min-h-[52px] w-full rounded-xl border border-line bg-paper px-4 text-lg font-normal text-ink placeholder:text-mute";
const optional = <span className="font-normal text-mute"> (optional)</span>;

/** The free audit request and the general contact form. Both email Dr. Lee; nothing is stored and nothing is charged. */
export default function ContactForm({ kind }: { kind: "audit" | "message" }) {
  const audit = kind === "audit";
  const [state, setState] = useState<"" | "busy" | "sent">("");
  const [wrong, setWrong] = useState("");

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState("busy");
    setWrong("");
    const q = new URLSearchParams(window.location.search);
    const from = ["utm_source", "utm_medium", "utm_campaign"].map((k) => q.get(k)).filter(Boolean).join(" / ");
    const body = { ...Object.fromEntries(new FormData(e.currentTarget)), kind, from };
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? "That didn't send. Please try again, or email us.");
      track("generate_lead", { what: audit ? "consulting_audit" : "contact_message" });
      setState("sent");
    } catch (x) {
      setWrong(x instanceof Error ? x.message : String(x));
      setState("");
    }
  };

  if (state === "sent")
    return (
      <div role="status" className="rounded-3xl border border-line bg-card p-6 md:p-8">
        <p className="display text-3xl">{audit ? "Got it. Your request is in." : "Thanks. Your message is in."}</p>
        <p className="mt-4 text-lg">
          {audit
            ? "Dr. Lee reads every one. If it looks like we can help, you'll get an email to set up the 30-minute talk. If we can't, we'll tell you that too."
            : "It goes straight to Dr. Lee's inbox, and we'll write back to the email you gave us."}
        </p>
      </div>
    );

  return (
    <form onSubmit={send} className="grid gap-5 rounded-3xl border border-line bg-card p-6 md:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-semibold">Your name<input name="name" required maxLength={100} autoComplete="name" className={field} /></label>
        <label className="font-semibold">Email<input name="email" type="email" required maxLength={200} autoComplete="email" className={field} /></label>
      </div>
      {audit ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="font-semibold">Business name<input name="company" required maxLength={150} autoComplete="organization" className={field} /></label>
            <label className="font-semibold">Website{optional}<input name="site" maxLength={300} inputMode="url" placeholder="yourbusiness.com" className={field} /></label>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="font-semibold">
              How many people work there?
              <select name="size" required defaultValue="" className={field}>
                <option value="" disabled>Pick one</option>
                {Object.entries(sizes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="font-semibold">Phone{optional}<input name="phone" type="tel" maxLength={40} autoComplete="tel" className={field} /></label>
          </div>
          <label className="font-semibold">What eats up time, or slips through the cracks?<textarea name="message" required maxLength={2000} rows={4} placeholder="Missed calls, slow follow-up, typing the same thing twice..." className={`${field} py-3`} /></label>
        </>
      ) : (
        <>
          <label className="font-semibold">
            What&apos;s it about?
            <select name="topic" required defaultValue="" className={field}>
              <option value="" disabled>Pick one</option>
              {Object.entries(topics).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="font-semibold">Your message<textarea name="message" required maxLength={2000} rows={6} className={`${field} py-3`} /></label>
        </>
      )}
      {/* Only robots fill this in. */}
      <input name="website_url" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {wrong && (
        <p role="alert" className="rounded-xl border border-line bg-paper p-4 font-semibold">
          {wrong}{" "}
          <a href={enrollLink(audit ? "Free AI audit" : "A question for DrLee.ai", "Hi Dr. Lee,\n\n")} className="text-accent underline underline-offset-4">Email us</a>
        </p>
      )}
      <button type="submit" disabled={state === "busy"} className="btn-iris w-full sm:w-auto sm:justify-self-start">
        {state === "busy" ? "Sending..." : audit ? "Request my free audit" : "Send message"}
      </button>
      <p className="text-sm text-mute">
        {audit ? "It's free, and there's nothing to sign. " : ""}Please don&apos;t send passwords or your customers&apos; private details. We only use this to answer you.
      </p>
    </form>
  );
}
