"use client";

import { useEffect, useState } from "react";
import type { FormatId } from "@/lib/catalog";
import { AD_KEY } from "@/lib/ads";
import { track } from "@/lib/track";
import { rememberedPartner } from "@/components/site/RememberPartner";

/** The Google ad that brought them here, if there was one. public/track.js remembers it for 30 days, and only when measuring is allowed. */
function rememberedAd(): object | undefined {
  try {
    const v = JSON.parse(localStorage.getItem(AD_KEY) ?? "null");
    return v && v.until > Date.now() ? { campaign: v.campaign, term: v.term } : undefined;
  } catch {
    return undefined;
  }
}

type Props = { slug: string; format: FormatId | "book"; email: string; className: string; children: React.ReactNode };

/** Opens Stripe checkout. For a book, only show it once the buyer has agreed that the sale is final (see BuyBook). If checkout can't open for any reason, it opens an email to a person instead. */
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
      // Otherwise, the code of a partner who sent them here (see RememberPartner).
      const code = new URLSearchParams(window.location.search).get("code") ?? rememberedPartner();
      const r = await fetch("/api/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, format, code, ad: rememberedAd(), ...(format === "book" ? { agreed: true } : {}) }) });
      const { url, name, price }: { url?: string; name?: string; price?: number } = await r.json();
      if (r.ok && url) {
        track("begin_checkout", { currency: "USD", value: price, items: [{ item_id: `${slug}_${format}`, item_name: name, price, quantity: 1 }] });
        return void window.location.assign(url);
      }
    } catch {
      // fall through to the email
    }
    track("checkout_failed", { what: `${slug}_${format}` });
    setBusy(false);
    window.location.href = email;
  };

  return (
    <a href={email} onClick={go} aria-busy={busy} className={className}>
      {busy ? "One second..." : children}
    </a>
  );
}
