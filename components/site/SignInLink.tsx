"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SESSION_KEY } from "@/lib/supabase";

/** "Sign in", or "My account" once someone is signed in. */
export default function SignInLink({ className, onClick }: { className: string; onClick?: () => void }) {
  const [inside, setInside] = useState(false);
  useEffect(() => {
    const read = () => {
      try {
        setInside(!!localStorage.getItem(SESSION_KEY));
      } catch {
        // storage is blocked, so leave it as "Sign in"
      }
    };
    read();
    window.addEventListener("sessionchange", read);
    return () => window.removeEventListener("sessionchange", read);
  }, []);
  return (
    <Link href="/login" onClick={onClick} className={className}>
      {inside ? "My account" : "Sign in"}
    </Link>
  );
}
