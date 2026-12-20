"use client";

import { useEffect, useState } from "react";
import type { FormatId } from "@/lib/catalog";

type Props = { slug: string; format: FormatId; email: string; className: string; children: React.ReactNode };

/** Opens Stripe checkout. If checkout can't open for any reason, it opens an email to a person instead. */
export default function JoinButton({ slug, format, email, className, children }: Props) {
  const [busy, setBusy] = useState(false);

  // Coming back from Stripe with the Back button can restore the page mid-click.
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const go = async (e: React.MouseEvent): Promise<void> => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      // A coupon link looks like /courses/some-class?code=FRIEND50, and the code goes along to checkout.
      const code = new URLSearchParams(window.location.search).get("code") ?? undefined;
      const r = await fetch("/api/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, format, code }) });
      const { url }: { url?: string } = await r.json();
      if (r.ok && url) return void window.location.assign(url);
    } catch {
      // fall through to the email
    }
    setBusy(false);
    window.location.href = email;
  };

  return (
    <a href={email} onClick={go} aria-busy={busy} className={className}>
      {busy ? "One second..." : children}
    </a>
  );
}
