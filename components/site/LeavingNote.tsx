"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { track } from "@/lib/track";
import EmailSignup, { ON_LIST } from "./EmailSignup";

const SEEN = "drlee-leaving-note";
const WAIT_DAYS = 30;

/** Only on pages people browse. Never while someone is signing in, buying, getting help or working in the admin. */
const browsing = (path: string) => path === "/" || path === "/catalog" || path.startsWith("/courses/");

/**
 * A small newsletter card for someone about to leave. It doesn't cover the page or stop anything.
 * On a computer it shows when the mouse heads for the top of the window. On a phone, where there's no
 * mouse, it shows when someone who has read a good part of the page scrolls back up.
 * It shows at most once every 30 days, and never again after signing up.
 */
export default function LeavingNote() {
  const path = usePathname();
  const [show, setShow] = useState(false);
  const shown = useRef(false);

  useEffect(() => {
    setShow(false);
    if (shown.current || !browsing(path) || new URLSearchParams(window.location.search).has("code")) return;
    try {
      if (localStorage.getItem(ON_LIST) || Date.now() - Number(localStorage.getItem(SEEN) ?? 0) < WAIT_DAYS * 864e5) return;
    } catch {
      return; // we couldn't remember a "no thanks", so don't ask at all
    }
    const start = Date.now();
    const open = () => {
      // Don't pop up over someone who's typing.
      if (shown.current || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "")) return;
      shown.current = true;
      try {
        localStorage.setItem(SEEN, String(Date.now()));
      } catch {
        // checked above
      }
      setShow(true);
      track("leaving_note_shown", {});
    };
    const mouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0 && Date.now() - start > 8000) open();
    };
    let deepest = 0;
    const scroll = () => {
      const y = window.scrollY;
      deepest = Math.max(deepest, y);
      const page = document.documentElement.scrollHeight - window.innerHeight;
      if (deepest > page * 0.4 && deepest - y > window.innerHeight && Date.now() - start > 20000) open();
    };
    const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (hasMouse) document.addEventListener("mouseout", mouseOut);
    else window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      document.removeEventListener("mouseout", mouseOut);
      window.removeEventListener("scroll", scroll);
    };
  }, [path]);

  useEffect(() => {
    if (!show) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setShow(false);
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [show]);

  if (!show) return null;
  return (
    <aside aria-label="Newsletter" className="on-dark fixed bottom-24 left-4 right-4 z-[60] rounded-2xl border border-white/20 bg-plum p-6 text-white shadow-2xl sm:bottom-6 sm:left-6 sm:right-auto sm:w-[420px]">
      <button type="button" onClick={() => setShow(false)} aria-label="Close" data-track="leaving_note_closed" className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-xl hover:bg-white/10">
        <X aria-hidden className="h-5 w-5" />
      </button>
      <p className="pr-10 text-2xl font-bold leading-tight">Heading out? Take the next chapter with you.</p>
      <p className="mt-2 text-white/80">I&apos;ll email you when a free chapter or a new masterclass comes out.</p>
      <EmailSignup spot="leaving" className="mt-4" onDone={() => setTimeout(() => setShow(false), 4000)} />
      <button type="button" data-track="leaving_note_closed" onClick={() => setShow(false)} className="mt-2 min-h-[44px] font-semibold text-white/80 underline underline-offset-4 hover:text-white">
        No thanks
      </button>
    </aside>
  );
}
