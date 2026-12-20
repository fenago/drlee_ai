import { createSign } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { fail, staffOnly } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

const SCOPE = "openid https://www.googleapis.com/auth/analytics.readonly";
const URL = "https://oauth2.googleapis.com/token";
const enc = (x: object) => Buffer.from(JSON.stringify(x)).toString("base64url");

// Keeps Google connected without anyone signing in again. The site has its own Google identity, which can only
// look at Analytics. Its key stays here. Staff get a pass that lasts an hour and can only read.
export async function GET(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT?.trim();
  if (!raw) return NextResponse.json({ ready: false });
  try {
    const key = JSON.parse(raw) as { client_email: string; private_key: string };
    const now = Math.floor(Date.now() / 1000);
    const body = `${enc({ alg: "RS256", typ: "JWT" })}.${enc({ iss: key.client_email, scope: SCOPE, aud: URL, iat: now, exp: now + 3600 })}`;
    const signed = createSign("RSA-SHA256").update(body).sign(key.private_key.replace(/\\n/g, "\n"), "base64url");
    const r = await fetch(URL, {
      method: "POST",
      body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${body}.${signed}` }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const out = await r.json();
    if (!r.ok || !out.access_token) throw new Error(`${r.status} ${out.error ?? ""}`);
    return NextResponse.json({ ready: true, pass: out.access_token, seconds: out.expires_in ?? 3600 }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    // JSON.parse can quote the key back in its message, so only Google's own short answer is ever logged.
    console.error("google:", e instanceof Error && /^\d{3} /.test(e.message) ? e.message : "the saved key couldn't be used");
    return fail(502, "Google didn't accept the site's saved key. Check GOOGLE_SERVICE_ACCOUNT in Netlify.");
  }
}
