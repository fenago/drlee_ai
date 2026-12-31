"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ThemeToggle from "@/components/site/ThemeToggle";
import { rememberStaff } from "@/components/site/StaffLink";
import { supabase } from "@/lib/supabaseBrowser";
import { groups, roles, Section, sections, StaffRole } from "@/lib/admin";
import { ClassRow, field, Me, Problem, rpc, Wait } from "./shared";
import Ads from "./Ads";
import Coupons from "./Coupons";
import Keywords from "./Keywords";
import Partners from "./Partners";
import Prices from "./Prices";
import Search from "./Search";
import { Behavior, Connections, Errors, Events, Health, Traffic } from "./insights";
import { Activity, Chat, Masterclasses, Overview, People, Roles, Sales, Settings } from "./pages";

const built: Record<string, React.ComponentType> = {
  "": Overview,
  sales: Sales,
  coupons: Coupons,
  partners: Partners,
  prices: Prices,
  keywords: Keywords,
  ads: Ads,
  traffic: Traffic,
  search: Search,
  behavior: Behavior,
  events: Events,
  errors: Errors,
  health: Health,
  connections: Connections,
  people: People,
  roles: Roles,
  masterclasses: Masterclasses,
  chat: Chat,
  activity: Activity,
  settings: Settings,
};

type TawkWindow = Window & { Tawk_API?: { hideWidget?: () => void; showWidget?: () => void; onLoad?: () => void } };

export default function Admin({ section, classes }: { section: string; classes: ClassRow[] }) {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; email: string } | null | undefined>(undefined); // undefined: still checking
  const [role, setRole] = useState<StaffRole | null | undefined>(undefined);
  const [error, setError] = useState("");
  const [again, setAgain] = useState(0);

  useEffect(() => {
    const { data } = supabase().auth.onAuthStateChange((_, s): void => {
      const u = s?.user;
      setUser((old) => (u ? (old?.id === u.id ? old : { id: u.id, email: u.email ?? "" }) : null));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const id = user?.id;
  useEffect(() => {
    setRole(undefined);
    setError("");
    if (!id) return;
    let here = true;
    rpc<StaffRole | null>("my_site_role")
      .then((r) => {
        if (!here) return;
        setRole(r);
        rememberStaff(r);
      })
      .catch((e) => here && setError(e.message));
    return () => {
      here = false;
    };
  }, [id, again]);

  // The visitor chat bubble has no job in here.
  useEffect(() => {
    const w = window as TawkWindow;
    w.Tawk_API ??= {};
    w.Tawk_API.onLoad = () => w.Tawk_API?.hideWidget?.();
    w.Tawk_API.hideWidget?.();
    return () => {
      if (w.Tawk_API) w.Tawk_API.onLoad = undefined;
      w.Tawk_API?.showWidget?.();
    };
  }, []);

  const s = sections.find((x) => x.id === section)!;
  const Page = built[section];
  const href = (x: Section) => `/admin${x.id ? `/${x.id}` : ""}`;

  let gate: React.ReactNode = null;
  if (error) gate = <Problem text={error} retry={() => setAgain(again + 1)} />;
  else if (user === undefined || (user && role === undefined)) gate = <Wait />;
  else if (!user || !role)
    gate = (
      <div className="max-w-[560px]">
        <h1 className="display text-4xl md:text-5xl">{user ? "This page is for staff." : "Sign in first."}</h1>
        <p className="mt-5 text-lg text-mute">
          {user ? (
            <>
              You&apos;re signed in as <strong className="break-all text-ink">{user.email}</strong>, which doesn&apos;t have a staff role.
            </>
          ) : (
            "The admin opens once you're signed in with a staff account."
          )}
        </p>
        <Link href="/login" className="btn-ink mt-8">
          {user ? "Use another account" : "Sign in"}
        </Link>
      </div>
    );

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-8">
          <Link href="/" className="shrink-0" aria-label="Back to the site">
            <Image src="/DrLeeAI_Logo.png" alt="DrLee.ai" width={160} height={53} priority className="logo h-10 w-auto" />
          </Link>
          <div className="flex min-w-0 items-center gap-4">
            {user && role && (
              <Link href="/login" className="hidden truncate text-mute hover:text-ink sm:block">
                {user.email} · {roles[role].name}
              </Link>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>
      {gate ? (
        <main className="mx-auto max-w-[1440px] px-5 py-16 lg:px-8">{gate}</main>
      ) : (
        <div className="mx-auto max-w-[1440px] gap-10 px-5 lg:flex lg:px-8">
          <nav aria-label="Admin" className="hidden w-[220px] shrink-0 py-8 lg:block">
            {groups.map((g) => (
              <div key={g.name} className="mb-6">
                <p className="mb-1 px-3 text-sm text-mute">{g.name}</p>
                {g.sections.map((x) => (
                  <Link
                    key={x.id}
                    href={href(x)}
                    aria-current={x.id === section ? "page" : undefined}
                    className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 font-medium ${x.id === section ? "bg-iris text-white" : "hover:bg-card"}`}
                  >
                    {x.name}
                    {x.soon && <span className={`text-sm font-normal ${x.id === section ? "text-white" : "text-mute"}`}>Soon</span>}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <main className="min-w-0 flex-1 pb-24 pt-6 lg:pt-8">
            <label className="mb-8 block font-semibold lg:hidden">
              Go to
              <select value={href(s)} onChange={(e) => router.push(e.target.value)} className={field}>
                {groups.map((g) => (
                  <optgroup key={g.name} label={g.name}>
                    {g.sections.map((x) => (
                      <option key={x.id} value={href(x)}>
                        {x.name}
                        {x.soon ? " (soon)" : ""}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <h1 className="display text-4xl md:text-5xl">{s.name}</h1>
            <p className="mt-3 text-lg text-mute">{s.about}</p>
            <div className="mt-8">
              <Me.Provider value={{ id: user!.id, role: role!, classes }}>{Page ? <Page /> : <Soon s={s} />}</Me.Provider>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}

/** A page that isn't built yet: what it will do, and what has to happen first. */
function Soon({ s }: { s: Section }) {
  return (
    <div className="max-w-[640px] rounded-2xl border border-line p-6 md:p-8">
      <h2 className="text-xl font-bold">Not built yet. Here&apos;s what it will do</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-lg">
        {s.soon!.does.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <h3 className="mt-8 font-bold">What it needs first</h3>
      <p className="mt-1 text-lg text-mute">{s.soon!.first}</p>
    </div>
  );
}
