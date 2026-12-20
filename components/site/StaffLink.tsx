"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SESSION_KEY, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";

// Only decides whether to show a link and whether to measure visits. The server checks the real role every time.
const KEY = "drlee-staff";

export function rememberStaff(role: string | null) {
  try {
    localStorage.setItem(KEY, role ?? "none");
  } catch {
    // storage is blocked, so the link just doesn't show
  }
  setTimeout(() => window.dispatchEvent(new Event("sessionchange")), 0);
}

/** A quiet way back to the admin. Only staff see it. */
export default function StaffLink({ className }: { className: string }) {
  const [staff, setStaff] = useState(false);
  useEffect(() => {
    const read = (): void => {
      try {
        const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
        if (!session) {
          localStorage.removeItem(KEY);
          return setStaff(false);
        }
        const role = localStorage.getItem(KEY);
        setStaff(!!role && role !== "none");
        // Signed in, but we haven't asked what they are yet.
        if (role || !session.access_token || session.expires_at * 1000 < Date.now()) return;
        fetch(`${SUPABASE_URL}/rest/v1/rpc/my_site_role`, { method: "POST", headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" }, body: "{}" })
          .then(async (r) => r.ok && rememberStaff(await r.json()))
          .catch((): void => undefined);
      } catch {
        // storage is blocked or odd, so show nothing
      }
    };
    read();
    window.addEventListener("sessionchange", read);
    return () => window.removeEventListener("sessionchange", read);
  }, []);
  return staff ? (
    <Link href="/admin" className={className}>
      Admin
    </Link>
  ) : null;
}
