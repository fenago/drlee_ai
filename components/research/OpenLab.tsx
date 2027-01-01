"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SESSION_KEY } from "@/lib/supabase";
import { NEXT } from "@/components/site/BookGate";

/** "Open the Lab" for members, "Sign in to open the Lab" for everyone else, sent back here after signing in. */
export default function OpenLab({ className }: { className: string }) {
  const [inside, setInside] = useState(false);
  useEffect(() => {
    try {
      setInside(!!localStorage.getItem(SESSION_KEY));
    } catch {
      // storage is blocked, so ask them to sign in
    }
  }, []);
  if (inside)
    return (
      <Link href="/research/lab" className={className}>
        Open the Lab
      </Link>
    );
  return (
    <Link
      href="/login"
      onClick={() => {
        try {
          sessionStorage.setItem(NEXT, "/research/lab");
        } catch {
          // storage is blocked; they'll land on their account page instead
        }
      }}
      className={className}
    >
      Sign in to open the Lab
    </Link>
  );
}
