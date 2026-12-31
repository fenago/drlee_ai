import type { Missing } from "@/lib/ads";
import { link, out, Step } from "./insights";

const project = "?project=drlee-ai-website";
export const adsUrl = "https://ads.google.com/";
export const plannerUrl = "https://ads.google.com/aw/keywordplanner/home";
const accessUrl = `https://console.cloud.google.com/google/ads-apis/overview${project}`;
const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} {...out} className={link}>
    {children}
  </a>
);

/** What's left to do before Google Ads works here, starting from where it's stuck. */
export function AdsSetup({ why, forKeywords = false }: { why: Missing; forKeywords?: boolean }) {
  if (why.state === "error")
    return (
      <p role="alert" className="rounded-2xl border border-line bg-card p-5 font-semibold">
        {why.text}
      </p>
    );
  const now = { key: 1, off: 2, access: 3, account: 4, many: 4 }[why.state];
  const steps: [string, React.ReactNode][] = [
    ["The site's Google key", <>Set it up once in <A href="/admin/connections#google">Connections</A>.</>],
    ["Switch on Google's Ads connection", <>On <A href={accessUrl}>this Google page</A>, choose Enable APIs.</>],
    [
      "Google's approval",
      <>
        On <A href={accessUrl}>the same page</A>, apply for Explorer access. That&apos;s enough to run ads and read results. Keyword numbers need the next level, Basic, and Google asks you to{" "}
        <A href={`https://console.cloud.google.com/auth/branding${project}`}>verify your brand</A> before that one.
        {forKeywords && <> Until then, download them from <A href={plannerUrl}>Keyword Planner</A> and add the file here.</>}
      </>,
    ],
    [
      "An open Google Ads account",
      why.state === "many" ? (
        <>The site can see more than one: {why.accounts.join(", ")}. Put the number of the right one in Netlify as GOOGLE_ADS_CUSTOMER_ID, then publish again.</>
      ) : (
        <>
          In <A href={adsUrl}>Google Ads</A>, open Admin, then Access and security, and add {why.state === "account" && why.email ? <strong className="break-all">{why.email}</strong> : "the site's Google email"} with Standard access.
        </>
      ),
    ],
  ];
  return (
    <section className="rounded-2xl border border-line p-6 md:p-8">
      <h2 className="text-2xl font-bold">{why.state === "access" && why.need === "Basic" ? "Google still has to approve keyword numbers" : "Google Ads isn't connected yet"}</h2>
      <ol className="mt-6 space-y-5">
        {steps.map(([t, x], i) => (
          <Step key={t} n={i + 1}>
            <p className={i + 1 < now ? "text-mute" : "font-semibold"}>
              {t}
              {i + 1 < now ? ": done" : i + 1 === now ? " (you're here)" : ""}
            </p>
            {i + 1 >= now && <p className="mt-1 text-mute">{x}</p>}
          </Step>
        ))}
      </ol>
    </section>
  );
}
