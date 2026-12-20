"use client";

import { useState } from "react";

/** The email list form in the footer. */
export default function EmailSignup() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setState("busy");
    setError("");
    try {
      const r = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), website: data.get("website"), source: window.location.pathname }),
      });
      if (r.ok) return setState("done");
      setError((await r.json()).error);
    } catch {
      setError("That didn't save. Please try again.");
    }
    setState("idle");
  };

  if (state === "done") return <p role="status" className="mt-8 max-w-[34ch] text-lg font-semibold text-aqua">You&apos;re on the list. We&apos;ll write when there&apos;s something good.</p>;
  return (
    <form onSubmit={submit} className="mt-8 max-w-[380px]">
      <label htmlFor="list-email" className="font-bold">
        Get new masterclasses and free chapters by email
      </label>
      <div className="mt-3 flex gap-2">
        <input id="list-email" name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" className="min-h-[48px] w-full min-w-0 rounded-xl border border-white/25 bg-white/10 px-4 text-white placeholder:text-white/60" />
        <button type="submit" disabled={state === "busy"} className="min-h-[48px] shrink-0 rounded-xl bg-aqua px-5 font-semibold text-[#04121B] hover:bg-white">
          {state === "busy" ? "Saving..." : "Join"}
        </button>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-[#FF9CCB]">{error}</p>}
    </form>
  );
}
