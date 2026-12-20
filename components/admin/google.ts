"use client";

import { useEffect, useState } from "react";
import { api } from "./shared";

// Reads Google Analytics and runs Lighthouse. Once the site has its own Google key (GOOGLE_SERVICE_ACCOUNT),
// our server hands staff a read-only pass that lasts an hour, and gets a new one when it runs out.
// Without that key, each person connects with their own Google account. Passes are kept only in memory.
const CLIENT_ID = "545063873266-at5ejo4feqtq0bn6hijs0mennt3qbg7t.apps.googleusercontent.com"; // public by design
const SCOPE = "openid https://www.googleapis.com/auth/analytics.readonly";

type Answer = { access_token?: string; expires_in?: number; scope?: string; error?: string };
type Gsi = { accounts: { oauth2: { initTokenClient: (o: object) => { requestAccessToken: (o?: object) => void } } } };

let pass: { value: string; until: number } | null = null;
const live = () => (pass && pass.until > Date.now() ? pass.value : null);

let asking: Promise<boolean> | null = null;
/** Asks our server for a pass. False means the site has no key of its own yet. */
const fromSite = () =>
  (asking ??= api<{ ready: boolean; pass?: string; seconds?: number }>("google")
    .then((r) => {
      if (!r.ready || !r.pass) return false;
      pass = { value: r.pass, until: Date.now() + ((r.seconds ?? 3600) - 120) * 1000 };
      kept = true;
      return true;
    })
    .finally(() => void (asking = null)));
let kept = false;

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
  const [checking, setChecking] = useState(!live());
  useEffect(() => {
    if (live()) return;
    let here = true;
    fromSite()
      .then((ok) => {
        if (!ok) void load().catch((): void => undefined); // ready before the click, so the pop-up isn't blocked
        else if (here) setConnected(true);
      })
      .catch((e) => {
        void load().catch((): void => undefined);
        if (here) setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => here && setChecking(false));
    return () => {
      here = false;
    };
  }, []);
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
  return { connected, connect, busy, error, checking, kept };
}

/** Calls a Google API. Throws a plain-English message if Google says no. */
export async function google<T>(url: string, body?: object): Promise<T> {
  if (!live() && kept) await fromSite();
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
    throw new Error(kept ? "Google turned down the site's pass. Refresh this page to get a new one." : "Your Google connection ran out. Refresh this page and connect again.");
  }
  if (/has not been used|is disabled/i.test(m)) throw new Error("This Google service isn't switched on yet for the DrLee-ai website project in Google Cloud.");
  if (r.status === 403 && kept) throw new Error("The site's Google identity can't see that Analytics property. In Google Analytics, add its email as a Viewer.");
  if (r.status === 403) throw new Error("This Google account can't see that Analytics property. Connect with the account that owns it.");
  if (r.status === 429) throw new Error("That's the most checks Google allows for now. Please try again later.");
  throw new Error(m || "Google didn't answer. Please try again.");
}
