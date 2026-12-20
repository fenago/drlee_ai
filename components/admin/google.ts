"use client";

import { useEffect, useState } from "react";

// Reads Google Analytics and runs Lighthouse as the staff member, with their own Google account.
// Google hands the browser a pass that lasts an hour. It's kept only in memory and never sent to our server.
const CLIENT_ID = "545063873266-at5ejo4feqtq0bn6hijs0mennt3qbg7t.apps.googleusercontent.com"; // public by design
const SCOPE = "openid https://www.googleapis.com/auth/analytics.readonly";

type Answer = { access_token?: string; expires_in?: number; scope?: string; error?: string };
type Gsi = { accounts: { oauth2: { initTokenClient: (o: object) => { requestAccessToken: (o?: object) => void } } } };

let pass: { value: string; until: number } | null = null;
const live = () => (pass && pass.until > Date.now() ? pass.value : null);

let script: Promise<void> | null = null;
const load = () =>
  (script ??= new Promise<void>((ok, no) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.onload = () => ok();
    s.onerror = () => {
      script = null;
      no(new Error("Google didn't load. Turn off any ad blocker for this page and try again."));
    };
    document.head.appendChild(s);
  }));

async function ask(): Promise<void> {
  await load();
  const google = (window as unknown as { google: Gsi }).google;
  await new Promise<void>((ok, no) => {
    google.accounts.oauth2
      .initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPE,
        callback: (a: Answer) => {
          if (!a.access_token) return no(new Error("Google didn't connect. Please try again."));
          if (!a.scope?.includes("analytics.readonly")) return no(new Error("The box for seeing your Google Analytics data wasn't checked. Try again and leave it checked."));
          pass = { value: a.access_token, until: Date.now() + ((a.expires_in ?? 3600) - 60) * 1000 };
          ok();
        },
        error_callback: (e: { type?: string }) => no(new Error(e?.type === "popup_failed_to_open" ? "Your browser blocked Google's window. Allow pop-ups for drlee.ai and try again." : "The Google window closed before it finished.")),
      })
      .requestAccessToken({ prompt: "" });
  });
}

export function useGoogle() {
  const [connected, setConnected] = useState(!!live());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => void load().catch((): void => undefined), []); // ready before the click, so the pop-up isn't blocked
  const connect = async () => {
    setBusy(true);
    setError("");
    try {
      await ask();
      setConnected(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    setBusy(false);
  };
  return { connected, connect, busy, error };
}

/** Calls a Google API. Throws a plain-English message if Google says no. */
export async function google<T>(url: string, body?: object): Promise<T> {
  const token = live();
  const r = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }).catch((): null => null);
  if (!r) throw new Error("Couldn't reach Google. Please try again.");
  const out = await r.json().catch((): null => null);
  if (r.ok) return out as T;
  const m = String(out?.error?.message ?? "");
  if (r.status === 401) {
    pass = null;
    throw new Error("Your Google connection ran out. Refresh this page and connect again.");
  }
  if (/has not been used|is disabled/i.test(m)) throw new Error("This Google service isn't switched on yet for the DrLee-ai website project in Google Cloud.");
  if (r.status === 403) throw new Error("This Google account can't see that Analytics property. Connect with the account that owns it.");
  if (r.status === 429) throw new Error("Google's free checks are used up for the moment. Connect Google to use your own allowance, or try again later.");
  throw new Error(m || "Google didn't answer. Please try again.");
}
