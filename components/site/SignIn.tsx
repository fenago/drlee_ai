"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Provider, User } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";
import { supabase } from "@/lib/supabaseBrowser";
import { rememberStaff } from "./StaffLink";
import { NEXT } from "./BookGate";

// Each button shows up by itself once that provider is switched on in Supabase.
const names: [Provider, string][] = [["google", "Google"], ["apple", "Apple"], ["azure", "Microsoft"], ["linkedin_oidc", "LinkedIn"], ["github", "GitHub"]];

// Signing in isn't measured on this page. The next page counts it, without saying who it was. See public/track.js.
const TRYING = "drlee-signing";
const TRYING_NEXT = "drlee-signing-next";
const trying = () => {
  try {
    sessionStorage.setItem(TRYING_NEXT, "1");
    sessionStorage.setItem(TRYING, "1");
  } catch {
    // storage is blocked, so it just isn't counted
  }
};
function countSignIn(u: User) {
  try {
    if (!sessionStorage.getItem(TRYING)) return; // already signed in from before
    sessionStorage.removeItem(TRYING);
    const isNew = Date.now() - Date.parse(u.created_at) < 10 * 60 * 1000;
    localStorage.setItem("drlee-signed", JSON.stringify({ name: isNew ? "sign_up" : "login", method: u.app_metadata?.provider ?? "email" }));
  } catch {
    // same as above
  }
}

// A paid chapter or the research Lab sends people here to sign in, then they go back to it (see BookGate.tsx).
// Someone switching accounts is still signed in when they arrive, so they aren't sent back until they sign in again.
function nextStop() {
  try {
    if (!sessionStorage.getItem(TRYING_NEXT)) return null;
    const next = sessionStorage.getItem(NEXT);
    sessionStorage.removeItem(TRYING_NEXT);
    sessionStorage.removeItem(NEXT);
    return next && /^(\/read\/[a-z0-9-]+\/\d+|\/research\/lab)$/.test(next) ? next : null;
  } catch {
    return null;
  }
}

const field = "mt-2 min-h-[54px] w-full rounded-xl border border-line bg-paper px-4 text-lg text-ink placeholder:text-mute";

/** One page for both signing in and signing up. A new email simply becomes a new account. */
export default function SignIn() {
  const [user, setUser] = useState<User | null | undefined>(undefined); // undefined: still checking
  const [providers, setProviders] = useState<typeof names>([]);
  const [canPasskey, setCanPasskey] = useState(false);
  const [passkeys, setPasskeys] = useState<number | null>(null); // how many this account has, once we know
  const [staff, setStaff] = useState(false); // people with a staff role get a way into the admin
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // A link that expired or a canceled Google sign-in comes back with the reason in the address.
    const back = new URLSearchParams(window.location.hash.slice(1) || window.location.search);
    if (back.get("error")) {
      setError(back.get("error_code") === "otp_expired" ? "That link has expired. Enter your email and we'll send a new one." : "That sign-in didn't finish. Please try again.");
      window.history.replaceState(null, "", "/login");
    }
    const { data } = supabase().auth.onAuthStateChange((_, session): void => {
      setUser(session?.user ?? null);
      if (session?.user) {
        countSignIn(session.user);
        const next = nextStop();
        // The library saves the session just after this runs, so leave a moment later.
        if (next) setTimeout(() => window.location.replace(next), 100);
      }
      // The library saves the session just after this runs, so tell the header a moment later.
      setTimeout(() => window.dispatchEvent(new Event("sessionchange")), 50);
    });
    setCanPasskey(typeof window.PublicKeyCredential === "function");
    fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })
      .then((r) => r.json())
      .then((s) => setProviders(names.filter(([id]) => s?.external?.[id] === true)))
      .catch((): void => undefined);
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = user?.id;
  useEffect(() => {
    setPasskeys(null);
    setStaff(false);
    if (!userId) return;
    let here = true;
    supabase()
      .rpc("my_site_role")
      .then(({ data, error: e }) => {
        if (!here || e) return;
        setStaff(!!data);
        rememberStaff(data);
      });
    supabase()
      .auth.passkey.list()
      .then(({ data }) => here && data && setPasskeys(data.length))
      .catch((): void => undefined);
    return () => {
      here = false;
    };
  }, [userId]);

  const run = async (job: () => Promise<{ error: { status?: number; message: string } | null }>, failed: string) => {
    setBusy(true);
    setError("");
    if (!user) trying();
    const { error: e } = await job().catch((x) => ({ error: { status: undefined, message: String(x) } }));
    if (e) setError(e.status === 429 ? "Too many tries. Give it a minute, then try again." : failed);
    setBusy(false);
    return !e;
  };
  const back = () => `${window.location.origin}/login`;
  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run(() => supabase().auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: back() } }), "We couldn't send that email. Check the address and try again.")) setSent(true);
  };
  const checkCode = (e: React.FormEvent) => {
    e.preventDefault();
    void run(() => supabase().auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" }), "That code didn't work. Check it, or send a new one.");
  };
  const withProvider = (provider: Provider, label: string): void =>
    void run(() => supabase().auth.signInWithOAuth({ provider, options: { redirectTo: back(), scopes: provider === "azure" ? "email" : undefined } }), `${label} sign-in didn't open. Please try again.`);
  const withPasskey = (): void =>
    void run(() => supabase().auth.signInWithPasskey(), "Passkey sign-in didn't finish. First time here? Sign in another way once, then add a passkey.");
  const addPasskey = async () => {
    if (await run(() => supabase().auth.registerPasskey(), "The passkey wasn't added. Please try again.")) setPasskeys((n) => (n ?? 0) + 1);
  };

  const others = canPasskey || providers.length > 0;

  if (user === undefined) return <p className="text-lg text-mute">One second...</p>;

  if (user) {
    const name = (user.user_metadata?.full_name ?? user.user_metadata?.name ?? "").split(" ")[0];
    return (
      <div className="max-w-[640px]">
        <h1 className="display text-5xl md:text-7xl">{name ? `Hi, ${name}.` : "You're signed in."}</h1>
        <p className="mt-6 text-xl text-mute">
          Your account is <strong className="break-all text-ink">{user.email}</strong>. It also works in the DrLee.ai app.
        </p>
        {canPasskey && passkeys !== null && (
          <div className="mt-8 rounded-2xl border border-line p-6">
            <p role="status" className="text-lg font-bold">{passkeys ? "You have a passkey. Next time, just tap it." : "Skip the email next time"}</p>
            {!passkeys && (
              <>
                <p className="mt-2 text-mute">Add a passkey and sign in with your face, your fingerprint or your device&apos;s PIN.</p>
                {error && (
                  <p role="alert" className="mt-3 font-semibold text-ink">
                    {error}
                  </p>
                )}
                <button type="button" onClick={() => void addPasskey()} disabled={busy} className="btn-line mt-5">
                  {busy ? "One second..." : "Add a passkey"}
                </button>
              </>
            )}
          </div>
        )}
        <div className="mt-10 flex flex-wrap gap-3">
          {staff && (
            <Link href="/admin" className="btn-iris">
              Open the admin
            </Link>
          )}
          <Link href="/catalog" className="btn-ink">
            See the masterclasses
          </Link>
          <button type="button" onClick={() => void fetch("/api/books/pass", { method: "DELETE" }).catch((): void => undefined).then(() => supabase().auth.signOut({ scope: "local" })).then(() => setSent(false))} className="btn-line">
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[460px]">
      <h1 className="display text-4xl md:text-5xl">{sent ? "Check your email." : "Sign in or sign up."}</h1>
      <p className="mt-4 text-lg text-mute">
        {sent ? (
          <>
            We sent a message to <strong className="break-all text-ink">{email.trim()}</strong>. Type the code from it here.
          </>
        ) : (
          "No password to remember. New here? This makes your account."
        )}
      </p>
      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-line p-4 font-semibold text-ink">
          {error}
        </p>
      )}
      {sent ? (
        <form onSubmit={checkCode} className="mt-8">
          <label htmlFor="code" className="font-semibold">
            Code
          </label>
          <input id="code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} inputMode="numeric" autoComplete="one-time-code" minLength={6} maxLength={10} required className={`${field} tracking-[.3em]`} />
          <button type="submit" disabled={busy} className="btn-ink mt-4 w-full">
            {busy ? "One second..." : "Sign in"}
          </button>
          <button type="button" onClick={() => (setSent(false), setCode(""), setError(""))} className="mt-5 font-semibold text-accent underline underline-offset-4">
            Use a different email or send it again
          </button>
        </form>
      ) : (
        <>
          {others && (
            <>
              <div className="mt-8 space-y-3">
                {providers.map(([id, label]) => (
                  <button key={id} type="button" onClick={() => withProvider(id, label)} disabled={busy} className="btn-line w-full">
                    Continue with {label}
                  </button>
                ))}
                {canPasskey && (
                  <button type="button" onClick={withPasskey} disabled={busy} className="btn-line w-full">
                    Sign in with a passkey
                  </button>
                )}
              </div>
              <p className="mt-6 text-center text-mute">or use your email</p>
            </>
          )}
          <form onSubmit={sendCode} className={others ? "mt-4" : "mt-8"}>
            <label htmlFor="email" className="font-semibold">
              Email
            </label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required maxLength={254} placeholder="you@example.com" className={field} />
            <button type="submit" disabled={busy} className="btn-ink mt-4 w-full">
              {busy ? "Sending..." : "Email me a code"}
            </button>
          </form>
          <p className="mt-6 text-sm text-mute">
            By continuing you agree to our{" "}
            <Link href="/tos" className="underline underline-offset-4">
              terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="underline underline-offset-4">
              privacy policy
            </Link>
            .
          </p>
        </>
      )}
    </div>
  );
}
