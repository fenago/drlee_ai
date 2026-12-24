/** The traffic class's admin page, drawn with sample numbers. Each panel says which module adds it. */
const bars = [22, 30, 27, 41, 48, 45, 63, 78];
const funnel: [string, number][] = [["Visited", 1000], ["Opened sign-up", 240], ["Joined", 60], ["Paid", 12]];

function Panel({ module, title, wide, children }: { module: string; title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <li className={`flex flex-col rounded-2xl bg-card p-5 ${wide ? "sm:col-span-2" : ""}`}>
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-ink">{title}</span>
        <span className="shrink-0 text-sm font-semibold text-accent">{module}</span>
      </p>
      <div className="mt-4 flex flex-1 flex-col justify-end">{children}</div>
    </li>
  );
}

const Big = ({ n, label }: { n: string; label: string }) => (
  <p className="text-mute">
    <span className="block text-4xl font-extrabold tabular-nums tracking-tight text-ink">{n}</span>
    {label}
  </p>
);

const Bar = ({ pct }: { pct: number }) => (
  <span className="block h-3 overflow-hidden rounded-full bg-line" aria-hidden>
    <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
  </span>
);

export default function AdminPage() {
  return (
    <section id="admin" aria-labelledby="admin-title" className="scroll-mt-[72px] bg-paper py-20 md:py-28">
      <div className="wrap">
        <h2 id="admin-title" className="display max-w-[18ch] text-4xl md:text-6xl">One admin page to see it all</h2>
        <p className="mt-6 max-w-[62ch] text-lg text-mute md:text-xl">
          A department needs a boss who can see what&apos;s going on. In Module 3 you build a private admin page inside your own app, and later modules
          add to it. By the end, you open one page and see how your app is doing.
        </p>
        <ul className="mt-12 grid gap-4 rounded-[28px] border border-line bg-lilac/40 p-4 dark:bg-lilac/10 sm:grid-cols-2 md:p-6 lg:grid-cols-4">
          <Panel module="Module 3" title="Is it working?">
            <ul className="space-y-2 text-mute">
              <li>Online: <strong className="text-ink">yes</strong></li>
              <li>New errors: <strong className="text-ink">1</strong></li>
              <li>Lighthouse speed: <strong className="text-ink">94</strong></li>
            </ul>
          </Panel>
          <Panel module="Module 4" title="Visitors, week by week" wide>
            <div className="flex h-28 items-end gap-2" role="img" aria-label="Sample bar chart. Weekly visitors grow from 220 to 780 over eight weeks.">
              {bars.map((h, i) => (
                <span key={i} className="flex-1 rounded-t-md bg-accent" style={{ height: `${h}%` }} />
              ))}
            </div>
            <p className="mt-3 text-mute"><strong className="text-ink">780</strong> this week, up from 220 eight weeks ago</p>
          </Panel>
          <Panel module="Module 5" title="Found on Google">
            <Big n="312" label="clicks from search this month" />
          </Panel>
          <Panel module="Module 6" title="Your plan">
            <Bar pct={8} />
            <p className="mt-3 text-mute"><strong className="text-ink">8,000</strong> of the 100,000 visits you planned for this year</p>
          </Panel>
          <Panel module="Module 10" title="Where people quit" wide>
            <ul className="space-y-2.5">
              {funnel.map(([k, n]) => (
                <li key={k} className="grid grid-cols-[8.5rem_1fr_3rem] items-center gap-3 text-mute">
                  <span>{k}</span>
                  <Bar pct={n / 10} />
                  <strong className="text-right tabular-nums text-ink">{n.toLocaleString("en-US")}</strong>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel module="Module 11" title="Is the ad paying?">
            <Big n="$70 in, $96 back" label="keep it running" />
          </Panel>
        </ul>
        <p className="mt-5 max-w-[70ch] text-mute">Sample numbers, to show the idea. Yours will be your own, and only you can open the page.</p>
      </div>
    </section>
  );
}
