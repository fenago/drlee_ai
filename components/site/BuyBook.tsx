"use client";

import { useId, useState } from "react";
import JoinButton from "@/components/site/JoinButton";

type Props = { course: string; price: number; email: string; className: string };

/** The book's buy button. Sales are final, so buyers agree to that first. The server checks it too (app/api/join/route.ts). */
export default function BuyBook({ course, price, email, className }: Props) {
  const [agreed, setAgreed] = useState(false);
  const [asked, setAsked] = useState(false);
  const id = useId();
  const label = `Get the book for $${price}`;
  return (
    <div>
      <label htmlFor={id} className="flex max-w-[46ch] cursor-pointer items-start gap-3 text-left">
        <input
          id={id}
          type="checkbox"
          checked={agreed}
          onChange={(e) => {
            setAgreed(e.target.checked);
            setAsked(false);
          }}
          aria-describedby={asked ? `${id}-ask` : undefined}
          aria-invalid={asked}
          className="mt-1 h-5 w-5 shrink-0 accent-[#544AE9] [color-scheme:light]"
        />
        <span>Open the book for me right away. I understand that book sales are final, and that once it opens I lose any 14-day right to cancel.</span>
      </label>
      <p id={`${id}-ask`} role="alert" className="min-h-[1.75rem] pt-1 text-left font-semibold">
        {asked && "Please tick the box first."}
      </p>
      {agreed ? (
        <JoinButton slug={course} format="book" email={email} className={className}>
          {label}
        </JoinButton>
      ) : (
        <button type="button" onClick={() => setAsked(true)} className={className}>
          {label}
        </button>
      )}
    </div>
  );
}
