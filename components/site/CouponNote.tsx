"use client";

import { useEffect, useState } from "react";

/** Tells people where a coupon goes. If they came through a coupon link, it shows that code. */
export default function CouponNote() {
  const [code, setCode] = useState("");
  useEffect(() => setCode((new URLSearchParams(window.location.search).get("code") ?? "").replace(/[^A-Za-z0-9]/g, "").slice(0, 40).toUpperCase()), []);
  return (
    <p className="mt-10 text-mute">
      {code ? (
        <>
          Your coupon <strong className="text-ink">{code}</strong> goes to checkout with you. You&apos;ll see the new price before you pay.
        </>
      ) : (
        "Have a coupon? You can enter it at checkout."
      )}
    </p>
  );
}
