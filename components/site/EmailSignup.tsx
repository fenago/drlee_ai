"use client";

import { useState } from "react";
import { track } from "@/lib/track";

export const ON_LIST = "drlee-on-list";

type Props = {
  /** Where on the page this form sits. It's saved with the email, so we learn which spot works. */
  spot: "band" | "leaving";
  className?: string;
  onDone?: () => void;
};

/** The newsletter form. Always sits on a dark background. */
export default function EmailSignup({ spot, className = "", onDone }: Props) {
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
        body: JSON.stringify({ email: data.get("email"), website: data.get("website"), source: `${window.location.pathname} (${spot})` }),
      });
      if (r.ok) {
        try {
          localStorage.setItem(ON_LIST, "1"); // so the leaving note never shows again
        } catch {
          // storage is blocked, which is fine
        }
        track("generate_lead", { where: spot });
        setState("done");
        return onDone?.();
      }
      setError((await r.json()).error);
    } catch {
      setError("That didn't save. Please try again.");
    }
    setState("idle");
  };

  if (state === "done")
    return (
      <p role="status" className={`text-lg font-semibold text-aqua ${className}`}>
        You&apos;re in. I&apos;ll write when there&apos;s something good.
      </p>
    );
  return (
    <form onSubmit={submit} className={className}>
      <label htmlFor={`list-${spot}`} className="font-semibold">
        Your email
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input id={`list-${spot}`} name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" className="min-h-[52px] min-w-[180px] flex-1 rounded-xl border border-white/30 bg-white/10 px-4 text-white placeholder:text-white/65" />
        <button type="submit" disabled={state === "busy"} className="min-h-[52px] shrink-0 rounded-xl bg-aqua px-6 font-semibold text-[#04121B] hover:bg-white">
          {state === "busy" ? "Saving..." : "Sign me up"}
        </button>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {error && (
        <p role="alert" className="mt-2 font-semibold text-[#FF9CCB]">
          {error}
        </p>
      )}
    </form>
  );
}
