"use client";

import { useEffect } from "react";
import { REMEMBER_DAYS, STORE_KEY } from "@/lib/partners";

// A partner's link looks like drlee.ai/any-page?ref=CODE. The site remembers the code for 60 days, so a sale on a later visit still counts for them.
// The free lessons are plain pages, so app/learn/[slug]/route.ts adds rememberScript (lib/partners.ts) to them.

export function rememberedPartner(): string | undefined {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) ?? "null");
    return v && typeof v.code === "string" && v.until > Date.now() ? v.code : undefined;
  } catch {
    return undefined;
  }
}

export default function RememberPartner(): null {
  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get("ref");
    if (!r || !/^[A-Za-z0-9]{3,40}$/.test(r)) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ code: r.toUpperCase(), until: Date.now() + REMEMBER_DAYS * 864e5 }));
    } catch {
      // private browsing: the code still works if they type it at checkout
    }
  }, []);
  return null;
}
