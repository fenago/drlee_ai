import { createSign } from "crypto";

const URL = "https://oauth2.googleapis.com/token";
const enc = (x: object) => Buffer.from(JSON.stringify(x)).toString("base64url");

/** The email of the site's own Google identity, or null if it has none. It isn't secret. */
export function googleEmail(): string | null {
  try {
    return JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT ?? "").client_email ?? null;
  } catch {
    return null;
  }
}

/** Trades the site's own Google key for a pass that lasts an hour. Null means there's no key yet. The key never leaves the server. */
export async function googlePass(scope: string): Promise<{ value: string; seconds: number } | null> {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT?.trim();
  if (!raw) return null;
  const key = JSON.parse(raw) as { client_email: string; private_key: string };
  const now = Math.floor(Date.now() / 1000);
  const body = `${enc({ alg: "RS256", typ: "JWT" })}.${enc({ iss: key.client_email, scope, aud: URL, iat: now, exp: now + 3600 })}`;
  const signed = createSign("RSA-SHA256").update(body).sign(key.private_key.replace(/\\n/g, "\n"), "base64url");
  const r = await fetch(URL, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${body}.${signed}` }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const out = await r.json();
  if (!r.ok || !out.access_token) throw new Error(`${r.status} ${out.error ?? ""}`);
  return { value: out.access_token, seconds: out.expires_in ?? 3600 };
}
