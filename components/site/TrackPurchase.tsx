"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/** Counts a sale once, even if the buyer refreshes the page. */
export default function TrackPurchase({ id, cents, item, name }: { id: string; cents: number; item: string; name: string }): null {
  useEffect(() => {
    const key = `drlee-sale-${id.slice(-24)}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {
      // can't remember, so a refresh may count twice
    }
    const value = cents / 100;
    track("purchase", { transaction_id: id, currency: "USD", value, items: [{ item_id: item, item_name: name, price: value, quantity: 1 }] });
  }, [id, cents, item, name]);
  return null;
}
