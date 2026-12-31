"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Search as SearchData, SearchSide } from "@/lib/admin";
import { bingTools, googleApi, searchConsole, searchConsoleUsers } from "@/lib/searchLinks";
import { Card, Lines, Stat } from "@/components/charts/charts";
import { Days, link, out, SampleNote, SampleSwitch, Step } from "./insights";
import { sampleSearch } from "./sample";
import { api, Empty, Problem, Table, Tag, useLoad, Wait, when } from "./shared";

type Ready = Extract<SearchSide, { state: "ready" }>;
type Missing = Exclude<SearchSide, { state: "ready" }>;

// The same color for the same search engine on every chart.
const engines = [
  { id: "google", name: "Google", tool: "Google Search Console", url: searchConsole, card: "search-console", color: 1 },
  { id: "bing", name: "Bing", tool: "Bing Webmaster Tools", url: bingTools, card: "bing", color: 2 },
] as const;
type Engine = (typeof engines)[number];

const num = (n: number) => n.toLocaleString("en-US");

export default function Search() {
  const [days, setDays] = useState(28);
  const [real, setReal] = useState<SearchData | null>(null);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState("");
  const [sample, setSample] = useState(false);
  const get = useCallback(() => {
    if (sample) return;
    let here = true;
    setWrong("");
    setBusy(true);
    api<SearchData>(`search?days=${days}`)
      .then((x) => here && setReal(x))
      .catch((e) => here && setWrong(e.message))
      .finally(() => here && setBusy(false));
    return () => {
      here = false;
    };
  }, [days, sample]);
  useEffect(() => get(), [get]);

  const d = sample ? sampleSearch(days) : real;
  const on = d ? engines.flatMap((e) => (d[e.id].state === "ready" ? [{ ...e, x: d[e.id] as Ready }] : [])) : [];
  const labels = on[0]?.x.daily.map((r) => r[0]) ?? [];
  const chart = (title: string, note: string, k: 1 | 2) => (
    <Card title={title} note={note} head={["Day", ...on.map((e) => e.name)]} rows={labels.map((l, i) => [l, ...on.map((e) => e.x.daily[i][k])])}>
      <Lines name={title} labels={labels} series={on.map((e) => ({ name: e.name, values: e.x.daily.map((r) => r[k]), color: e.color }))} />
    </Card>
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Days days={days} set={setDays} />
        <div className="flex flex-wrap items-center gap-x-6">
          <SampleSwitch on={sample} set={setSample} />
          {engines.map((e) => (
            <a key={e.id} href={e.url} {...out} className={link}>
              Open {e.tool}
            </a>
          ))}
        </div>
      </div>
      {sample && <SampleNote />}
      {!sample && wrong && <Problem text={wrong} retry={() => void get()} />}
      {!d ? (
        !wrong && <Wait />
      ) : (
        <div className={`space-y-12 transition-opacity ${busy && !sample ? "opacity-60" : ""}`}>
          {on.length > 0 && (
            <div className="grid gap-6 xl:grid-cols-2">
              {chart("Clicks each day", "People who clicked through to your site from the results.", 1)}
              {chart("Times you showed up each day", "How often your site was in someone's results, clicked or not.", 2)}
            </div>
          )}
          {engines.map((e) => {
            const x = d[e.id];
            return (
              <section key={e.id}>
                <h2 className="mb-4 text-2xl font-bold">{e.name}</h2>
                {x.state === "ready" ? <Side e={e} x={x} /> : <NotYet e={e} x={x} retry={() => void get()} />}
                {e.id === "bing" && x.state === "ready" && !sample && <AskBing />}
              </section>
            );
          })}
          <p className="text-mute">Both run a few days behind, so the newest days start out empty and fill in later. A new site can take a week or more to show its first numbers.</p>
        </div>
      )}
    </div>
  );
}

function Side({ e, x }: { e: Engine; x: Ready }) {
  const list = (title: string, first: string, rows: [string, number, number][], none: string) => (
    <div>
      <h3 className="mb-3 text-xl font-bold">{title}</h3>
      {rows.length ? <Table head={[first, "Clicks", "Showed up"]} rows={rows.map(([n, c, s]) => ({ key: n, cells: [<span key="n" className="break-words">{n}</span>, num(c), num(s)] }))} /> : <Empty>{none}</Empty>}
    </div>
  );
  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Clicks" value={num(x.clicks)} means={`Visits that came from ${e.name}.`} />
        <Stat label="Times you showed up" value={num(x.shown)} means="Your site was in the results." />
        <Stat label="Clicked when seen" value={x.shown ? `${((x.clicks / x.shown) * 100).toFixed(1)}%` : "-"} means="Better titles and descriptions raise this." />
        <Stat label="Average place" value={x.place ? x.place.toFixed(1) : "-"} means="1 is the top of the results." />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        {list("What people searched for", "Search", x.queries, "No searches yet.")}
        {list("Pages they found", "Page", x.pages, "No pages yet.")}
      </div>
      <div>
        <h3 className="mb-3 text-xl font-bold">Your sitemap</h3>
        {x.sitemaps.length ? (
          <Table
            head={["Sitemap", "How it's doing", "Links inside", `Last read by ${e.name}`]}
            rows={x.sitemaps.map((m) => ({
              key: m.url,
              cells: [
                <a key="u" href={m.url} {...out} className={`break-words ${link}`}>
                  {m.url}
                </a>,
                <Tag key="s" on={m.status === "Good"}>
                  {m.status}
                </Tag>,
                num(m.pages),
                m.read ? when(m.read) : "Not yet",
              ],
            }))}
          />
        ) : (
          <Empty>
            {e.name} doesn&apos;t have your sitemap.{" "}
            <a href={e.url} {...out} className={link}>
              Add it in {e.tool}
            </a>
            .
          </Empty>
        )}
      </div>
    </div>
  );
}

/** Asks Bing to read new or changed pages now, instead of waiting for it to come by. */
function AskBing() {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  const send = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setBusy(true);
    setSaid("");
    try {
      const { sent } = await api<{ sent: number }>("search", { method: "POST", body: { pages: text.split("\n").filter((l) => l.trim()) } });
      setSaid(`Bing took ${sent} ${sent === 1 ? "page" : "pages"}. It decides when to read them.`);
      setText("");
    } catch (e) {
      setSaid(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    }
    setBusy(false);
  };
  return (
    <form onSubmit={send} className="mt-6 max-w-[640px]">
      <label htmlFor="ask-bing" className="mb-3 block text-xl font-bold">
        Ask Bing to read pages
      </label>
      <textarea id="ask-bing" rows={5} value={text} onChange={(ev) => setText(ev.target.value)} placeholder={"/courses/vibe-marketing\n/catalog"} className="block w-full rounded-xl border border-line bg-card p-3 text-ink placeholder:text-mute" />
      <p className="mt-2 text-mute">One page on each line.</p>
      <button type="submit" disabled={busy || !text.trim()} className="btn-iris mt-4 text-base disabled:opacity-50">
        {busy ? "Sending" : "Send to Bing"}
      </button>
      <p role="status" className="mt-3 font-semibold">
        {said}
      </p>
    </form>
  );
}

function NotYet({ e, x, retry }: { e: Engine; x: Missing; retry: () => void }) {
  if (x.state === "error") return <Problem text={x.text} retry={retry} />;
  return (
    <div className="max-w-[640px] rounded-2xl border border-line p-6 text-lg">
      <p>
        {e.tool} is watching your site. To show its numbers here, it still has to be connected.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href={`/admin/connections#${e.card}`} className="btn-iris text-base">
          Finish connecting
        </Link>
        <a href={e.url} {...out} className="btn-line text-base">
          Open {e.tool}
        </a>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- The two cards on the Connections page

export function SearchCards() {
  const { data: d, error, load } = useLoad(() => api<SearchData>("search?days=7"));
  const head = (e: Engine, what: string) => {
    const x = d?.[e.id];
    return (
      <>
        <h2 className="flex flex-wrap items-center gap-3 text-2xl font-bold">
          {e.tool} {x && <Tag on={x.state === "ready"}>{x.state === "ready" ? "On" : x.state === "error" ? "Not answering" : "Not connected"}</Tag>}
        </h2>
        <p className="mt-2 text-lg text-mute">{what}</p>
        {x?.state === "error" && (
          <p role="alert" className="mt-4 font-semibold">
            {x.text}
          </p>
        )}
        {error && <Problem text={error} retry={() => void load()} />}
        <div className="mt-5 flex flex-wrap gap-3">
          {x?.state === "ready" && (
            <Link href="/admin/search" className="btn-iris">
              See your searches
            </Link>
          )}
          <a href={e.url} {...out} className="btn-line">
            Open {e.tool}
          </a>
        </div>
      </>
    );
  };
  const g = d?.google;
  const card = "scroll-mt-6 rounded-2xl border border-line p-6 md:p-8";
  return (
    <>
      <section id="search-console" className={card}>
        {head(engines[0], "Shows what people type into Google to find you, and whether Google can read your sitemap.")}
        {g?.state === "key" && (
          <p className="mt-6">
            It uses the same Google key as your traffic numbers.{" "}
            <a href="#google" className={link}>
              Set up Google Analytics first
            </a>
            .
          </p>
        )}
        {(g?.state === "off" || g?.state === "access") && (
          <ol className="mt-6 space-y-6">
            <Step n={1}>
              <p className="flex flex-wrap items-center gap-3">
                <span>
                  Turn on the{" "}
                  <a href={googleApi} {...out} className={link}>
                    Search Console API
                  </a>{" "}
                  in Google Cloud.
                </span>
                {g.state === "access" && <Tag on>Done</Tag>}
              </p>
            </Step>
            <Step n={2}>
              <p>
                In Search Console, open{" "}
                <a href={searchConsoleUsers} {...out} className={link}>
                  Users and permissions
                </a>{" "}
                and add the site&apos;s own Google identity as a <strong>Restricted</strong> user. It can look, but it can&apos;t change anything.
              </p>
              {g.state === "access" && g.email && <code className="mt-3 block break-all rounded-xl bg-card p-3">{g.email}</code>}
            </Step>
          </ol>
        )}
      </section>
      <section id="bing" className={card}>
        {head(engines[1], "The same thing for Bing. Copilot and DuckDuckGo use Bing's results too.")}
        {d && d.bing.state !== "ready" && (
          <ol className="mt-6 space-y-6">
            <Step n={1}>
              <p>
                Open{" "}
                <a href={bingTools} {...out} className={link}>
                  Bing Webmaster Tools
                </a>
                . Choose the gear at the top, then API access, then API Key, and make a key.
              </p>
            </Step>
            <Step n={2}>
              <p>
                In Netlify, add it as an environment variable named <strong>BING_WEBMASTER_KEY</strong>. This one is secret, so paste it only there.
              </p>
            </Step>
            <Step n={3}>
              <p>In Netlify, open Deploys and choose Trigger deploy.</p>
            </Step>
          </ol>
        )}
      </section>
    </>
  );
}
