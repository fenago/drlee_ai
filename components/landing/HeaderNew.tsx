"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import ThemeToggle from "@/components/site/ThemeToggle";
import SignInLink from "@/components/site/SignInLink";
import StaffLink from "@/components/site/StaffLink";
import config from "@/config";

const nav = [
  { href: "/catalog", label: "Masterclasses" },
  { href: "/consulting", label: "Consulting" },
  { href: "/#flagships", label: "Flagships" },
  { href: "/courses/the-making-of-a-mind", label: "The Making of a Mind" },
  { href: "/labs", label: "Hands-on labs" },
  { href: "/#prices", label: "Prices" },
];

export default function HeaderNew() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-paper">
      <nav aria-label="Main" className="wrap flex h-[72px] items-center justify-between gap-4 min-[1536px]:gap-6">
        <Link href="/" className="shrink-0">
          <Image src="/DrLeeAI_Logo.png" alt={config.appName} width={160} height={53} priority className="logo h-10 w-auto sm:h-12" />
        </Link>
        <ul className="hidden items-center gap-3.5 whitespace-nowrap text-[15px] min-[1360px]:flex min-[1536px]:gap-5 min-[1536px]:text-base">
          {nav.map((x) => (
            <li key={x.href}>
              <Link href={x.href} className="font-medium text-ink hover:text-accent">
                {x.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <div className="mr-2 hidden min-[1360px]:block">
            <ThemeToggle />
          </div>
          <Link href="/research" className="mr-2 hidden whitespace-nowrap text-[15px] font-medium text-mute hover:text-accent md:block">
            Research
          </Link>
          <StaffLink className="mr-2 whitespace-nowrap font-medium text-mute hover:text-accent" />
          <SignInLink className="mr-2 hidden whitespace-nowrap font-medium text-ink hover:text-accent sm:block" />
          <Link href="/#build" className="btn-ink !min-h-[44px] whitespace-nowrap !px-4 !py-2 text-[15px] sm:!px-5 sm:text-base">
            Find yours
          </Link>
          <button type="button" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="grid h-11 w-11 place-items-center rounded-xl min-[1360px]:hidden">
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </nav>
      {open && (
        <ul className="wrap border-t border-line bg-paper py-3 min-[1360px]:hidden">
          {nav.map((x) => (
            <li key={x.href}>
              <Link href={x.href} onClick={() => setOpen(false)} className="block py-3 text-xl font-semibold text-ink">
                {x.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/research" onClick={() => setOpen(false)} className="block py-3 text-xl font-semibold text-mute">
              Research
            </Link>
          </li>
          <li>
            <SignInLink onClick={() => setOpen(false)} className="block py-3 text-xl font-semibold text-ink" />
          </li>
          <li className="mt-2 flex items-center justify-between border-t border-line pt-4 text-lg font-semibold text-ink">
            Theme <ThemeToggle />
          </li>
        </ul>
      )}
    </header>
  );
}
