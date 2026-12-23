"use client";

// Type an app's address, see what a simple crawler sees, and copy the fixes as one message for the tool that built it.
import { useEffect, useRef, useState } from "react";
import { fixPrompt, type Report, type Result } from "@/lib/appCheck";
import { track } from "@/lib/track";

const LABEL: Record<Result, [string, string]> = {
  fix: ["Fix this", "bg-[#b3261e] text-white"],
  look: ["Worth a look", "bg-[#8a4a08] text-white"],
  good: ["Good", "bg-[#17703f] text-white"],
};
const ORDER: Result[] = ["fix", "look", "good"];

export default function AppChecker() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [copied, setCopied] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);

  useEffect(() => { setUrl(new URLSearchParams(location.search).get("app")?.slice(0, 300) ?? ""); }, []);
  useEffect(() => { if (report) top.current?.focus(); }, [report]);

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(""); setReport(null);
    try {
      const r = await fetch("/api/app-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const j = await r.json();
      if (r.ok) { setReport(j); track("app_check", { good: j.good }); } // the score only, never the address
      else setError(j.error ?? "That didn't work. Please try again.");
    } catch {
      setError("That didn't work. Please try again.");
    }
    setBusy(false);
  };

  const prompt = report ? fixPrompt(report) : "";
  const left = report ? report.checks.length - report.good : 0;
  return (
    <div className="grid gap-8">
      <form onSubmit={check} className="rounded-3xl border border-line bg-card p-6">
        <label htmlFor="app-url" className="text-xl font-semibold">Your app&apos;s address</label>
        <div className="mt-3 flex flex-wrap gap-3">
          <input id="app-url" value={url} onChange={(e) => setUrl(e.target.value)} required maxLength={500} inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="myapp.com" className="min-h-[52px] min-w-[200px] flex-1 rounded-xl border border-line bg-paper px-4 text-lg" />
          <button type="submit" disabled={busy} className="btn-iris min-h-[52px] disabled:opacity-60">{busy ? "Checking…" : "Check my app"}</button>
        </div>
        <p className="mt-3 text-mute">We open the page once, plus its robots.txt and sitemap. We don&apos;t save the address or the results.</p>
        <p role="alert" className={error ? "mt-4 text-lg font-semibold" : "sr-only"}>{error}</p>
      </form>

      {report && (
        <section aria-label="Results" className="grid gap-8">
          <div>
            <h2 ref={top} tabIndex={-1} className="display text-3xl outline-none">{report.good} of {report.checks.length} are ready on {report.host}</h2>
            <p className="mt-3 text-lg">{left ? `Start with anything marked "Fix this". You don't have to do them by hand: the message below hands ${left > 1 ? `all ${left} of them` : "it"} to the tool you built with.` : "All the basics are in place. Being easy to find is the start. Now people need a reason to come."}</p>
          </div>

          <div className="rounded-3xl border border-line bg-card p-6">
            <h3 className="display text-2xl">What a simple crawler sees</h3>
            <p className="mt-2 text-mute">These are the words in the first HTML, before any JavaScript runs.</p>
            <p className="mt-4 rounded-2xl border border-line bg-paper p-5 font-mono text-base [overflow-wrap:anywhere]">{report.sees || "(nothing at all)"}</p>
          </div>

          {prompt && (
            <div className="rounded-3xl border border-line bg-card p-6">
              <h3 className="display text-2xl">Hand it to your AI</h3>
              <p className="mt-2 text-lg">Paste this into Lovable, Replit, Bolt, Claude Code or whatever you built with. Read what it changes before you publish.</p>
              <pre className="mt-4 max-h-[320px] overflow-auto whitespace-pre-wrap rounded-2xl border border-line bg-paper p-5 font-mono text-sm [overflow-wrap:anywhere]" tabIndex={0}>{prompt}</pre>
              <button type="button" className="btn-iris mt-4" onClick={() => navigator.clipboard?.writeText(prompt).then(() => { setCopied(true); track("app_check_copied", {}); setTimeout(() => setCopied(false), 1800); })}>{copied ? "Copied" : "Copy the message"}</button>
            </div>
          )}

          <ul className="grid gap-3">
            {ORDER.flatMap((o) => report.checks.filter((c) => c.result === o)).map((c) => (
              <li key={c.id} className="rounded-2xl border border-line bg-card p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${LABEL[c.result][1]}`}>{LABEL[c.result][0]}</span>
                  <h3 className="text-lg font-semibold">{c.name}</h3>
                </div>
                <p className="mt-3 text-lg [overflow-wrap:anywhere]">{c.found}</p>
                <p className="mt-1 text-mute">{c.why}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
