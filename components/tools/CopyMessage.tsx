"use client";
import { useState } from "react";
import { track } from "@/lib/track";

// A message to paste into an AI builder, with a copy button.
export default function CopyMessage({ text, event }: { text: string; event: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-3xl border border-line bg-card p-6">
      <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed [overflow-wrap:anywhere]">{text}</pre>
      <button type="button" className="btn-iris mt-5" onClick={() => navigator.clipboard?.writeText(text).then(() => { setCopied(true); track(event, {}); setTimeout(() => setCopied(false), 1800); })}>{copied ? "Copied" : "Copy the message"}</button>
    </div>
  );
}
