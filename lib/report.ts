import { randomUUID } from "crypto";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";

// Tells Sentry about something that broke on the server. Small on purpose: no SDK, no slower start-up.
// It never throws, never takes more than a second and a half, and never sends emails, keys or request data.

const scrub = (t: string) =>
  t
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]")
    .replace(/\b(sk|rk|pk|whsec|phx|phc|sntry[a-z]*|eyJ)[\w.-]{8,}/g, "[key]")
    .slice(0, 500);

const dsn = async () => {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/site_settings?select=value&key=eq.sentry_dsn`, { headers: { apikey: SUPABASE_KEY }, next: { revalidate: 300 }, signal: AbortSignal.timeout(1000) });
  return r.ok ? ((await r.json())[0]?.value as string | undefined) : undefined;
};

export async function report(where: string, e: unknown) {
  console.error(`${where}:`, e instanceof Error ? e.message : e);
  if (process.env.NODE_ENV !== "production") return;
  try {
    const raw = await dsn();
    if (!raw) return;
    const u = new URL(raw);
    const err = e instanceof Error ? e : new Error(String(e));
    const frames = (err.stack ?? "")
      .split("\n")
      .slice(1, 30)
      .map((l) => l.match(/at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?$/))
      .filter((m): m is RegExpMatchArray => !!m)
      .map((m) => ({ function: m[1] ?? "?", filename: m[2], lineno: Number(m[3]), colno: Number(m[4]), in_app: !/node_modules|node:/.test(m[2]) }))
      .reverse();
    const id = randomUUID().replace(/-/g, "");
    const event = {
      event_id: id,
      timestamp: Date.now() / 1000,
      platform: "node",
      level: "error",
      environment: "production",
      transaction: where,
      tags: { side: "server", where },
      exception: { values: [{ type: err.name, value: scrub(err.message), ...(frames.length ? { stacktrace: { frames } } : {}) }] },
    };
    await fetch(`${u.origin}/api${u.pathname}/envelope/?sentry_key=${u.username}&sentry_version=7&sentry_client=drlee-site/1.0`, {
      method: "POST",
      headers: { "Content-Type": "application/x-sentry-envelope" },
      body: [{ event_id: id, sent_at: new Date().toISOString() }, { type: "event" }, event].map((x) => JSON.stringify(x)).join("\n"),
      signal: AbortSignal.timeout(1500),
      cache: "no-store",
    });
  } catch {
    // Reporting a problem must never become one.
  }
}
