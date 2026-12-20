"use client";

import { useState } from "react";
import Link from "next/link";
import { Role, roles, Sale, StaffRole, staffRoles } from "@/lib/admin";
import { api, day, Empty, everyone, field, getAccounts, getSales, Person, Problem, rpc, saveCsv, small, Table, Tag, useLoad, useMe, usd, Wait, when } from "./shared";

const out = { target: "_blank", rel: "noopener noreferrer" };

// If Stripe can't be reached, the people still show. They just can't be marked as customers.
const getPeople = async () => {
  const [accounts, sales] = await Promise.all([getAccounts(), getSales().catch((e): { sales: Sale[]; more: boolean; error: string } => ({ sales: [], more: false, error: e.message }))]);
  return { people: everyone(accounts, sales.sales), sales: sales.sales, salesError: "error" in sales ? sales.error : "" };
};

export function Overview() {
  const { data, error, load } = useLoad(getPeople);
  if (error) return <Problem text={error} retry={() => void load()} />;
  if (!data) return <Wait />;
  const month = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime() / 1000;
  const paid = data.sales.filter((s) => s.status === "paid");
  const thisMonth = paid.filter((s) => s.at >= month);
  const count = (r: Role) => data.people.filter((p) => p.as === r).length;
  const stopped = new Set(data.sales.filter((s) => s.status === "unfinished" && s.email && !paid.some((p) => p.email === s.email)).map((s) => s.email)).size;
  const total = thisMonth.reduce((n, s) => n + s.cents, 0);
  const stats: [string, string, string][] = [
    ...(data.salesError
      ? []
      : ([
          [usd(total), "paid this month", `From ${thisMonth.length} ${thisMonth.length === 1 ? "sale" : "sales"}, free ones included.`],
          [String(count("customer")), count("customer") === 1 ? "customer" : "customers", "People who own at least one masterclass."],
          [String(stopped), "stopped at checkout", "They gave an email, then left. Worth a friendly note."],
        ] as [string, string, string][])),
    [String(count("prospect")), count("prospect") === 1 ? "prospect" : "prospects", "They know you, but haven't bought yet."],
  ];
  return (
    <div className="space-y-10">
      {data.salesError && <Problem text={data.salesError} retry={() => void load()} />}
      <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
        {stats.map(([n, what, means]) => (
          <div key={what} className="bg-paper p-6">
            <dt className="font-semibold">
              <span className="block text-4xl font-extrabold tracking-tight">{n}</span> {what}
            </dt>
            <dd className="mt-1 text-mute">{means}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/coupons" className="btn-iris">
          Make a coupon
        </Link>
        <Link href="/admin/people" className="btn-line">
          See your people
        </Link>
        <Link href="/admin/chat" className="btn-line">
          Open live chat
        </Link>
      </div>
      <section>
        <h2 className="mb-4 text-xl font-bold">Latest sales</h2>
        {paid.length ? <SalesTable sales={paid.slice(0, 5)} /> : <Empty>No sales yet. The first one shows up here the moment it goes through.</Empty>}
      </section>
    </div>
  );
}

const statusName: Record<Sale["status"], string> = { paid: "Paid", clearing: "Bank payment clearing", unfinished: "Didn't finish", open: "At checkout now" };

const SalesTable = ({ sales }: { sales: Sale[] }) => (
  <Table
    head={["When", "Who", "Masterclass", "Amount", "Status"]}
    rows={sales.map((s) => ({
      key: s.id,
      cells: [
        day(s.at),
        <div key="w">
          {s.name || s.email || "No name given"}
          {s.name && s.email && (
            <a href={`mailto:${s.email}`} className="block text-sm text-accent hover:underline">
              {s.email}
            </a>
          )}
        </div>,
        <div key="m">
          {s.what}
          <p className="text-sm text-mute">{s.format}</p>
        </div>,
        <div key="a">
          {usd(s.cents)}
          {s.offCents > 0 && <p className="text-sm text-mute">{usd(s.offCents)} off</p>}
        </div>,
        <Tag key="s" on={s.status === "paid"}>
          {statusName[s.status]}
        </Tag>,
      ],
    }))}
  />
);

export function Sales() {
  const { data, error, load } = useLoad(getSales);
  const [all, setAll] = useState(false);
  if (error) return <Problem text={error} retry={() => void load()} />;
  if (!data) return <Wait />;
  const list = all ? data.sales : data.sales.filter((s) => s.status === "paid" || s.status === "clearing");
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="flex min-h-[44px] items-center gap-3 font-semibold">
          <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="h-5 w-5 accent-iris" />
          Also show people who didn&apos;t finish
        </label>
        <a href="https://dashboard.stripe.com/payments" {...out} className="font-semibold text-accent underline underline-offset-4">
          Refunds and receipts are in Stripe
        </a>
      </div>
      {list.length ? <SalesTable sales={list} /> : <Empty>No sales yet. The first one shows up here the moment it goes through.</Empty>}
      {data.more && <p className="text-mute">This shows the newest checkouts. Older ones are in Stripe.</p>}
    </div>
  );
}

export function People() {
  const me = useMe();
  const { data, setData, error, load } = useLoad(getPeople);
  const [find, setFind] = useState("");
  const [only, setOnly] = useState<"" | Role>("");
  const [busy, setBusy] = useState("");
  const [wrong, setWrong] = useState("");
  const [done, setDone] = useState("");
  if (error) return <Problem text={error} retry={() => void load()} />;
  if (!data) return <Wait />;

  const q = find.trim().toLowerCase();
  const list = data.people.filter((p) => (!only || p.as === only) && (!q || `${p.name} ${p.email}`.toLowerCase().includes(q)));
  const boss = me.role === "super_admin";

  const change = async (p: Person, to: StaffRole | null) => {
    const name = p.name || p.email;
    if (to && !window.confirm(`Give ${name} (${p.email}) the ${roles[to].name} role?\n\nThey can:\n${roles[to].can.map((x) => `- ${x}`).join("\n")}`)) return;
    if (!to && !window.confirm(`Take away ${name}'s staff role?`)) return;
    setBusy(p.email);
    setWrong("");
    setDone("");
    try {
      await rpc("admin_set_role", { target: p.id, new_role: to });
      setData({ ...data, people: data.people.map((x) => (x.email === p.email ? { ...x, role: to, as: to ?? (x.bought.length ? "customer" : "prospect") } : x)) });
      setDone(to ? `${name} has the ${roles[to].name} role now.` : `${name} no longer has a staff role.`);
    } catch (e) {
      setWrong(e instanceof Error ? e.message : String(e));
    }
    setBusy("");
  };

  return (
    <div className="space-y-5">
      {data.salesError && <Problem text={`Can't tell who's a customer right now. ${data.salesError}`} />}
      <div className="flex flex-wrap items-end gap-4">
        <label className="min-w-[220px] flex-1 font-semibold">
          Find someone
          <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Name or email" className={field} />
        </label>
        <label className="font-semibold">
          Show
          <select value={only} onChange={(e) => setOnly(e.target.value as Role)} className={field}>
            <option value="">Everyone</option>
            {(Object.keys(roles) as Role[]).map((r) => (
              <option key={r} value={r}>
                {roles[r].name}s
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={`btn-line ${small}`}
          onClick={() =>
            saveCsv("drlee-people.csv", [["Name", "Email", "Role", "On the email list", "Bought", "Paid", "Joined"], ...list.map((p) => [p.name, p.email, roles[p.as].name, p.on_list ? "Yes" : "No", p.bought.join("; "), p.cents / 100, day(p.joined)])])
          }
        >
          Download the list
        </button>
      </div>
      {wrong && <Problem text={wrong} />}
      <p role="status" className="font-semibold empty:hidden">
        {done}
      </p>
      <p className="text-mute">
        {list.length} {list.length === 1 ? "person" : "people"}. {boss ? "To add staff, have them sign in to drlee.ai once, then pick their role here." : "Only a super admin can change roles."}
      </p>
      {list.length ? (
        <Table
          head={["Person", "Role", "Came from", "Bought", "Joined", "Last seen"]}
          rows={list.map((p) => ({
            key: p.email,
            cells: [
              <div key="p">
                <strong>{p.name || p.email}</strong>
                {p.name && (
                  <a href={`mailto:${p.email}`} className="block text-sm text-accent hover:underline">
                    {p.email}
                  </a>
                )}
              </div>,
              boss && p.id && p.confirmed && p.id !== me.id ? (
                <select key="r" aria-label={`Role for ${p.email}`} value={p.role ?? ""} disabled={!!busy} onChange={(e) => void change(p, (e.target.value || null) as StaffRole | null)} className="min-h-[44px] rounded-xl border border-line bg-paper px-2">
                  <option value="">{p.bought.length ? roles.customer.name : roles.prospect.name}</option>
                  {staffRoles.map((r) => (
                    <option key={r} value={r}>
                      {roles[r].name}
                    </option>
                  ))}
                </select>
              ) : (
                <Tag key="r" on={!!p.role}>
                  {roles[p.as].name}
                </Tag>
              ),
              [p.id && (p.confirmed ? "Account" : "Account, email not confirmed"), p.on_list && "Email list", !p.id && p.bought.length > 0 && "Checkout"].filter(Boolean).join(", "),
              p.bought.length ? (
                <div key="b">
                  {p.bought.join(", ")}
                  <p className="text-sm text-mute">{usd(p.cents)} paid</p>
                </div>
              ) : (
                "Nothing yet"
              ),
              day(p.joined),
              p.last_seen ? day(p.last_seen) : "Never signed in",
            ],
          }))}
        />
      ) : (
        <Empty>Nobody matches that.</Empty>
      )}
    </div>
  );
}

export const Roles = () => (
  <div className="divide-y divide-line border-y border-line">
    {(Object.keys(roles) as Role[]).map((r) => (
      <section key={r} className="grid gap-4 py-7 md:grid-cols-[1fr_1.2fr] md:gap-10">
        <div>
          <h2 className="text-2xl font-bold">{roles[r].name}</h2>
          <p className="mt-1">{roles[r].who}</p>
          <p className="mt-1 text-mute">{roles[r].how}</p>
        </div>
        <ul className="list-disc space-y-1 pl-5">
          {roles[r].can.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>
    ))}
    <p className="py-6 text-mute">These roles are for this website. The DrLee.ai app keeps its own roles, and nothing here changes them.</p>
  </div>
);

export function Masterclasses() {
  const { classes } = useMe();
  const [find, setFind] = useState("");
  const q = find.trim().toLowerCase();
  const list = classes.filter((c) => !q || `${c.name} ${c.topic}`.toLowerCase().includes(q));
  const open = classes.filter((c) => c.open).length;
  return (
    <div className="space-y-5">
      <p className="text-mute">
        {open} are open to buy and {classes.length - open} are coming soon.
      </p>
      <label className="block max-w-[420px] font-semibold">
        Find a masterclass
        <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Name or topic" className={field} />
      </label>
      {list.length ? (
        <Table
          head={["Masterclass", "Status", "Prices", ""]}
          rows={list.map((c) => ({
            key: c.slug,
            cells: [
              <div key="n">
                <Link href={`/courses/${c.slug}`} className="font-bold hover:text-accent hover:underline">
                  {c.name}
                </Link>
                <p className="text-sm text-mute">{c.topic}</p>
              </div>,
              <Tag key="s" on={c.open}>
                {c.open ? "Open" : "Soon"}
              </Tag>,
              <div key="p">
                {c.prices.length ? c.prices.map((p) => <p key={p.id} className="text-sm">{`${p.name} ${usd(p.price * 100)}`}</p>) : "Not set"}
                <Link href={`/admin/prices?class=${c.slug}`} aria-label={`Change the price of ${c.name}`} className="text-sm font-semibold text-accent underline underline-offset-4">
                  Change
                </Link>
              </div>,
              c.open ? (
                <Link key="c" href={`/admin/coupons?class=${c.slug}`} aria-label={`Make a coupon for ${c.name}`} className="font-semibold text-accent underline underline-offset-4">
                  Make a coupon
                </Link>
              ) : (
                ""
              ),
            ],
          }))}
        />
      ) : (
        <Empty>No masterclass matches that.</Empty>
      )}
    </div>
  );
}

export const Chat = () => (
  <div className="max-w-[640px] space-y-5 text-lg">
    <p>Visitors start a chat from the bubble on the site. You answer them in tawk.to, on your computer or in its phone app.</p>
    <a href="https://dashboard.tawk.to/" {...out} className="btn-iris">
      Open tawk.to
    </a>
    <p className="text-mute">Want someone else to answer too? In tawk.to, open Administration, then Property Members, and invite them by email. Giving someone a role here doesn&apos;t add them there.</p>
  </div>
);

export function Activity() {
  const { data, error, load } = useLoad(() => rpc<{ id: number; at: string; who: string; action: string; detail: string }[]>("admin_activity"));
  if (error) return <Problem text={error} retry={() => void load()} />;
  if (!data) return <Wait />;
  if (!data.length) return <Empty>Nothing yet. Making a coupon or changing someone&apos;s role gets written down here.</Empty>;
  return <Table head={["When", "Who", "What", "Details"]} rows={data.map((a) => ({ key: String(a.id), cells: [when(a.at), a.who, a.action, a.detail] }))} />;
}

const links: [string, string, string][] = [
  ["Stripe", "Payments, refunds and payouts", "https://dashboard.stripe.com/"],
  ["Supabase", "Accounts and the database", "https://supabase.com/dashboard/project/hplmrlvzbqeiimzgzmbw"],
  ["Google Analytics", "The full traffic reports", "https://analytics.google.com/"],
  ["PostHog", "Recordings, heatmaps and funnels", "https://us.posthog.com/"],
  ["Netlify", "Hosting and secret keys", "https://app.netlify.com/"],
  ["Google sign-in", "The \"Continue with Google\" button", "https://console.cloud.google.com/auth/overview?project=drlee-ai-website"],
  ["tawk.to", "Live chat", "https://dashboard.tawk.to/"],
  ["GitHub", "The site's code", "https://github.com/fenago/drlee_ai"],
];

export function Settings() {
  const { data, error, load } = useLoad(() => api<{ checkout: boolean; alerts: boolean }>("status"));
  return (
    <div className="space-y-12">
      <section>
        <h2 className="mb-4 text-xl font-bold">What&apos;s connected</h2>
        {error ? (
          <Problem text={error} retry={() => void load()} />
        ) : !data ? (
          <Wait />
        ) : (
          <Table
            head={["What", "Status"]}
            rows={[
              { key: "a", cells: ["Taking payments", <Tag key="t" on={data.checkout}>{data.checkout ? "On" : "Off"}</Tag>] },
              { key: "b", cells: ["Email to you when someone buys", <Tag key="t" on={data.alerts}>{data.alerts ? "On" : "Off"}</Tag>] },
              { key: "c", cells: ["Welcome email to the buyer", <Tag key="t">Off until you approve the wording</Tag>] },
            ]}
          />
        )}
      </section>
      <section>
        <h2 className="mb-4 text-xl font-bold">Behind the site</h2>
        <ul className="divide-y divide-line border-y border-line">
          {links.map(([name, what, url]) => (
            <li key={name}>
              <a href={url} {...out} className="group flex flex-wrap items-baseline gap-x-4 py-4">
                <strong className="min-w-[150px] text-accent group-hover:underline">{name}</strong>
                <span className="text-mute">{what}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
