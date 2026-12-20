import { NextRequest, NextResponse } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Where the law says to ask before measuring: the EU, EEA, UK and Switzerland.
const ASK = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" "));

function country(req: NextRequest): string {
  const raw = req.headers.get("x-nf-geo");
  if (raw) {
    for (const text of [raw, Buffer.from(raw, "base64").toString("utf8")]) {
      try {
        const code = JSON.parse(text)?.country?.code;
        if (code) return code;
      } catch {
        // try the other form
      }
    }
  }
  return req.headers.get("x-country") ?? req.headers.get("x-nf-country") ?? "";
}

// What public/track.js needs: which tools are on, and whether this visitor has to be asked first.
export async function GET(req: NextRequest) {
  const s: Record<string, string> = {};
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/site_settings?select=key,value`, { headers: { apikey: SUPABASE_KEY }, cache: "no-store" });
    if (r.ok) for (const x of await r.json()) s[x.key] = x.value;
  } catch {
    // no settings means nothing gets measured
  }
  const where = country(req);
  return NextResponse.json(
    { ga: s.ga_id ?? null, posthog: s.posthog_token ?? null, host: s.posthog_host === "eu" ? "eu" : "us", replay: s.posthog_replay === "on", sentry: s.sentry_dsn ?? null, ask: !where || ASK.has(where) },
    { headers: { "Cache-Control": "private, max-age=30" } }
  );
}
