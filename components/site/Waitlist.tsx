"use client";

import { useState } from "react";
import { track } from "@/lib/track";

/** "Tell me when it opens" for one masterclass. The email is saved with the class, apart from the newsletter list. */
export default function Waitlist({ slug, name }: { slug: string; name: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setState("busy");
    setError("");
    try {
      const r = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), website: data.get("website"), slug }),
      });
      if (r.ok) {
        track("join_waitlist", { what: name.slice(0, 80) });
        return setState("done");
      }
      setError((await r.json()).error);
    } catch {
      setError("That didn't save. Please try again.");
    }
    setState("idle");
  };

  if (state === "done")
    return (
      <p role="status" className="text-2xl font-bold text-accent">
        Your spot is saved. We&apos;ll write to you when it opens.
      </p>
    );
  return (
    <form onSubmit={submit} className="max-w-[620px]">
      <label htmlFor="waitlist-email" className="font-semibold">
        Your email
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input id="waitlist-email" name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" className="min-h-[52px] min-w-[180px] flex-1 rounded-xl border border-mute bg-card px-4 text-ink placeholder:text-mute" />
        <button type="submit" disabled={state === "busy"} className="btn-ink shrink-0">
          {state === "busy" ? "Saving..." : "Save me a spot"}
        </button>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {error && (
        <p role="alert" className="mt-2 font-semibold text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
      <p className="mt-3 text-sm text-mute">We&apos;ll only use it to write to you about this masterclass.</p>
    </form>
  );
}
