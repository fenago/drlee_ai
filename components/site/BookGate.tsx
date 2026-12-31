"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseBrowser";
import { ENROLL_EMAIL } from "@/lib/catalog";
import BuyBook from "@/components/site/BuyBook";

type Props = { course: string; name: string; open: boolean; n: number; book: string; price: number | null; count: number; more: boolean };
type State = "checking" | "signed-out" | "no-access" | "failed" | "cookies";

/** Where the sign-in page sends people back to. See SignIn.tsx. */
export const NEXT = "drlee-next";
const store = (k: string, v?: string) => {
  try {
    if (v === undefined) return sessionStorage.getItem(k);
    sessionStorage.setItem(k, v);
  } catch {
    // storage is blocked
  }
  return null;
};

/** Lets owners straight into a paid chapter, and offers everyone else the ways in. */
export default function BookGate({ course, name, open, n, book, price, count, more }: Props) {
  const [state, setState] = useState<State>("checking");
  const [email, setEmail] = useState("");

  useEffect(() => {
    let here = true;
    const say = (s: State) => here && setState(s);
    (async () => {
      const { data } = await supabase().auth.getSession();
      const session = data.session;
      if (!session) return say("signed-out");
      if (here) setEmail(session.user.email ?? "");
      // Someone fresh from checkout can get here before Stripe has told us, so give it a few tries.
      let tries = new URLSearchParams(window.location.search).has("bought") ? 7 : 1;
      let access = false;
      while (tries-- > 0 && !access && here) {
        const r = await fetch("/api/books/pass", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ course, n }) });
        if (r.status === 401) return say("signed-out");
        if (!r.ok) return say("failed");
        access = ((await r.json()) as { access: boolean }).access;
        if (!access && tries) await new Promise((done) => setTimeout(done, 2500));
      }
      if (!access) return say("no-access");
      if (!here) return;
      // Sent back here seconds after being let in: the browser didn't keep the cookie.
      const key = `drlee-opened-${course}-${n}`;
      if (Date.now() - Number(store(key) ?? 0) < 8000) return say("cookies");
      store(key, String(Date.now()));
      window.location.replace(`/books/${book}/chapter-${n}`);
    })().catch(() => say("failed"));
    return () => {
      here = false;
    };
  }, [course, n, book]);

  if (state === "checking") return <p role="status" className="mt-10 text-lg text-mute">One second, checking your account...</p>;
  if (state === "failed" || state === "cookies")
    return (
      <p role="alert" className="mt-10 max-w-[52ch] text-lg">
        {state === "failed" ? "The chapter didn't open. Reload the page to try again." : "Your browser isn't keeping the cookie that opens the chapter. Allow cookies for drlee.ai, then reload the page."} Still stuck? Write to{" "}
        <a href={`mailto:${ENROLL_EMAIL}`} className="font-semibold text-accent underline underline-offset-4">
          {ENROLL_EMAIL}
        </a>
        .
      </p>
    );

  const mail = `mailto:${ENROLL_EMAIL}?subject=${encodeURIComponent(`I'd like the ${name} book`)}`;
  return (
    <div className="mt-10 max-w-[640px] rounded-3xl border border-line bg-card p-6 md:p-8">
      <h2 className="display text-2xl md:text-3xl">Keep reading</h2>
      {price === null ? (
        <>
          <p className="mt-3 text-lg">
            This chapter comes with the {name} masterclass. Join, and you can read {count === 1 ? "it" : count === 2 ? "both paid chapters" : `all ${count} paid chapters`} right away, and new ones as they come out.
          </p>
          <Link href={`/courses/${course}${open ? "#join" : ""}`} className="btn-ink mt-6">
            See the masterclass
          </Link>
        </>
      ) : (
        <>
          <p className="mt-3 text-lg">
            Get the book for ${price}, paid once. It opens {count === 1 ? "this chapter" : `all ${count} paid chapters`} now{more ? ", and new ones as they come out" : ""}.
          </p>
          <div className="mt-6 flex flex-wrap items-end gap-3">
            <BuyBook course={course} price={price} email={mail} className="btn-ink" />
            {open && (
              <Link href={`/courses/${course}#join`} className="btn-line">
                Or join the masterclass
              </Link>
            )}
          </div>
          <p className="mt-5 text-mute">The {name} masterclass includes the book{open ? "." : ". It opens soon."}</p>
        </>
      )}
      <div className="mt-6 border-t border-line pt-6">
        {state === "signed-out" ? (
          <p>
            Already bought it?{" "}
            <Link href="/login" onClick={() => void store(NEXT, `/read/${course}/${n}`)} className="font-semibold text-accent underline underline-offset-4">
              Sign in
            </Link>{" "}
            with the email you paid with.
          </p>
        ) : (
          <p>
            You&apos;re signed in as <strong className="break-all">{email}</strong>, and that account doesn&apos;t have {price === null ? "the masterclass" : "the book"} yet. Paid with another email?{" "}
            <Link href="/login" onClick={() => void store(NEXT, `/read/${course}/${n}`)} className="font-semibold text-accent underline underline-offset-4">
              Switch accounts
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}
