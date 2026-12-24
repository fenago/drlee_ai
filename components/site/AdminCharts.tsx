import { sources, steps, type Chart, type Status } from "@/lib/adminSample";

// The pictures on the traffic class's sample admin page. Plain SVG and HTML, so they work before any script loads.

export const tone: Record<Status, string> = { good: "var(--adm-good)", watch: "var(--adm-watch)", fix: "var(--adm-fix)" };
const main = "rgb(var(--accent))";
const line = "rgb(var(--line))";
const card = "rgb(var(--card))";
const ink = "rgb(var(--ink))";
const mute = "rgb(var(--mute))";
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const Svg = ({ h, label, children }: { h: number; label: string; children: React.ReactNode }) => (
  <svg viewBox={`0 0 320 ${h}`} role="img" aria-label={label} className="mx-auto block w-full max-w-[480px]" fontFamily="inherit">
    {children}
  </svg>
);
const T = ({ x, y, end, start, bold, children }: { x: number; y: number; end?: boolean; start?: boolean; bold?: boolean; children: React.ReactNode }) => (
  <text x={x} y={y} textAnchor={end ? "end" : start ? "start" : "middle"} fontSize={13} fontWeight={bold ? 700 : 400} fill={bold ? ink : mute}>
    {children}
  </text>
);

function Columns({ data, names, strong, label }: { data: number[]; names: string[]; strong: (v: number, i: number) => boolean; label: string }) {
  const max = Math.max(...data);
  const b = 320 / data.length;
  return (
    <Svg h={178} label={label}>
      <path d="M0 152H320" stroke={line} />
      {data.map((v, i) => {
        const h = (v / max) * 122;
        const x = b * i + b / 2;
        return (
          <g key={i}>
            {h > 0 && <path d={`M${x - 10} 152V${156 - h}q0 -4 4 -4h12q4 0 4 4V152z`} fill={main} opacity={strong(v, i) ? 1 : 0.35} />}
            {strong(v, i) && <T x={x} y={144 - h} bold>{v}</T>}
            <T x={x} y={172}>{names[i]}</T>
          </g>
        );
      })}
    </Svg>
  );
}

function Bars({ rows, strong, show = String, note }: { rows: [string, number][]; strong: number; show?: (n: number) => string; note?: string }) {
  const max = Math.max(...rows.map((r) => r[1]));
  return (
    <div>
      <ul className="space-y-3">
        {rows.map(([name, v], i) => (
          <li key={name} className="grid grid-cols-[8.5rem_1fr_3rem] items-center gap-3 text-ink">
            <span>{name}</span>
            <span className="block h-5" aria-hidden>
              <span className="block h-full rounded-r bg-accent" style={{ width: `${(v / max) * 100}%`, opacity: i === strong ? 1 : 0.35 }} />
            </span>
            <strong className="text-right">{show(v)}</strong>
          </li>
        ))}
      </ul>
      {note && <p className="mt-4 text-mute">{note}</p>}
    </div>
  );
}

function Uptime() {
  return (
    <Svg h={172} label="One square for every hour of the week. All are up except Thursday at 2 PM, when the app was down for 7 minutes.">
      {days.map((d, y) => (
        <g key={d}>
          <T x={0} y={y * 21 + 14} start>{d}</T>
          {Array.from({ length: 24 }, (_, x) => {
            const down = y === 3 && x === 14;
            return <rect key={x} x={34 + x * 11.9} y={y * 21} width={10} height={19} rx={2.5} fill={down ? tone.fix : tone.good} opacity={down ? 1 : 0.55} />;
          })}
        </g>
      ))}
      {["12 AM", "6 AM", "12 PM", "6 PM"].map((t, i) => (
        <T key={t} x={34 + i * 71.4} y={166} start>{t}</T>
      ))}
    </Svg>
  );
}

function Speed() {
  const at = (v: number, r: number) => [160 + r * Math.cos(Math.PI * (1 - v / 100)), 142 - r * Math.sin(Math.PI * (1 - v / 100))];
  const arc = (a: number, b: number, s: Status) => (
    <path d={`M${at(a, 118).join(" ")}A118 118 0 0 1 ${at(b, 118).join(" ")}`} stroke={tone[s]} strokeWidth={18} fill="none" />
  );
  return (
    <Svg h={176} label="A speed score of 94 out of 100, up from 68 on day one.">
      {arc(0, 49.2, "fix")}
      {arc(50, 89.2, "watch")}
      {arc(90, 100, "good")}
      <path d={`M160 142L${at(68, 80).join(" ")}`} stroke={line} strokeWidth={4} strokeLinecap="round" />
      <path d={`M160 142L${at(94, 102).join(" ")}`} stroke={ink} strokeWidth={4} strokeLinecap="round" />
      <circle cx={160} cy={142} r={7} fill={ink} />
      <T x={42} y={164}>0</T>
      <T x={278} y={164}>100</T>
      <T x={160} y={170}>Gray needle: 68 on day one</T>
    </Svg>
  );
}

const Tick = ({ x, y }: { x: number; y: number }) => <path d={`M${x - 6} ${y}l4 5 9 -10`} stroke={card} strokeWidth={2.8} fill="none" strokeLinecap="round" />;

function Backups() {
  return (
    <Svg h={120} label="A backup was saved on each of the last seven days, and a restore was tested on Sunday.">
      <T x={320} y={14} end bold>Restore tested Sunday</T>
      <path d="M0 50H320" stroke={line} strokeWidth={3} />
      {days.map((d, i) => (
        <g key={d}>
          <circle cx={23 + i * 45.7} cy={50} r={16} fill={tone.good} />
          <Tick x={23 + i * 45.7} y={50} />
          <T x={23 + i * 45.7} y={84}>{d}</T>
        </g>
      ))}
      <T x={160} y={112}>One dot is one saved copy</T>
    </Svg>
  );
}

function Locks() {
  return (
    <Svg h={104} label="Six locks, all closed.">
      {Array.from({ length: 6 }, (_, i) => {
        const x = 27 + i * 53.3;
        return (
          <g key={i}>
            <path d={`M${x - 9} 30V20a9 9 0 0 1 18 0V30`} stroke={tone.good} strokeWidth={5} fill="none" />
            <rect x={x - 17} y={28} width={34} height={30} rx={6} fill={tone.good} />
            <circle cx={x} cy={43} r={4} fill={card} />
          </g>
        );
      })}
      <T x={160} y={92}>One lock is one rule your site gives the browser</T>
    </Svg>
  );
}

function Pages() {
  return (
    <Svg h={96} label="Five pages, and Google can read all of them.">
      {["Home", "Pricing", "How to", "About", "Sign up"].map((p, i) => (
        <g key={p}>
          <rect x={10 + i * 64} y={6} width={44} height={56} rx={6} fill={tone.good} />
          <Tick x={31 + i * 64} y={34} />
          <T x={32 + i * 64} y={86}>{p}</T>
        </g>
      ))}
    </Svg>
  );
}

function Search() {
  const X = (n: number) => 10 + ((n - 1) / 29) * 300;
  const found: [string, number, boolean][] = [["splitit app", 2, false], ["split a bill with friends", 11, false], ["bill splitting app", 14, false], ["split rent calculator", 23, true]];
  return (
    <Svg h={206} label="Four searches and where the app shows up. One is near the top, two are just past the first ten results, and one is far down.">
      <rect width={X(10.5)} height={180} rx={8} fill={main} opacity={0.12} />
      <T x={8} y={18} start bold>First 10</T>
      {found.map(([name, n, left], i) => (
        <g key={name}>
          <path d={`M10 ${44 + i * 38}H310`} stroke={line} />
          <circle cx={X(n)} cy={44 + i * 38} r={8} fill={main} stroke={card} strokeWidth={2} />
          <text x={X(n) + (left ? -13 : 13)} y={62 + i * 38} textAnchor={left ? "end" : "start"} fontSize={13} fill={ink}>{name}</text>
        </g>
      ))}
      <T x={10} y={200} start>Top</T>
      <T x={X(10)} y={200}>10</T>
      <T x={X(20)} y={200}>20</T>
      <T x={310} y={200} end>30</T>
    </Svg>
  );
}

function Plan() {
  const planned = [250, 600, 1050, 1600, 2300, 3200, 4300, 5600, 7200, 9100, 11400, 14000];
  const real = [300, 710, 1090, 1660, 2330, 2960, 3840, 4900];
  const X = (i: number) => 4 + (i / 11) * 300;
  const Y = (v: number) => 164 - (v / 14000) * 144;
  const path = (d: number[]) => d.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("");
  return (
    <Svg h={190} label="Visits so far, 4,900, a little under the 5,600 planned by week 8.">
      {[0, 7000, 14000].map((v) => (
        <g key={v}>
          <path d={`M0 ${Y(v)}H320`} stroke={line} />
          {v > 0 && <T x={0} y={Y(v) - 5} start>{v.toLocaleString("en-US")}</T>}
        </g>
      ))}
      <path d={path(planned)} stroke={mute} strokeWidth={2} strokeDasharray="6 4" fill="none" />
      <path d={`${path(real)}L${X(7)} 164L${X(0)} 164z`} fill={main} opacity={0.14} />
      <path d={path(real)} stroke={main} strokeWidth={3} fill="none" />
      <circle cx={X(7)} cy={Y(4900)} r={6} fill={main} stroke={card} strokeWidth={2} />
      <T x={X(7) + 10} y={Y(4900) + 18} start bold>You: 4,900</T>
      <T x={X(8)} y={Y(9100) - 6} end>Your plan</T>
      <T x={4} y={184} start>Week 1</T>
      <T x={X(7)} y={184}>Week 8</T>
      <T x={304} y={184} end>Week 12</T>
    </Svg>
  );
}

function Funnel() {
  return (
    <ul className="space-y-1.5">
      {steps.map(([name, v], i) => (
        <li key={name} className="grid grid-cols-[8.5rem_1fr_3rem] items-center gap-x-3 text-ink">
          {i > 0 && (
            <span className={`col-start-2 col-end-4 pb-1.5 ${i === 2 ? "font-bold" : "text-mute"}`} style={i === 2 ? { color: tone.fix } : undefined}>
              {i === 2 ? "Only " : ""}
              {Math.round((v / steps[i - 1][1]) * 100)} of 100 go on
            </span>
          )}
          <span className="col-start-1">{name}</span>
          <span className="block h-6" aria-hidden>
            <span className="block h-full min-w-[4px] rounded-r bg-accent" style={{ width: `${(v / steps[0][1]) * 100}%` }} />
          </span>
          <strong className="text-right">{v}</strong>
        </li>
      ))}
    </ul>
  );
}

const charts: Record<Chart, () => React.ReactElement> = {
  errors: () => <Columns data={[0, 0, 0, 0, 9, 3, 0]} names={days} strong={(v) => v > 0} label="Errors per day. Nine on Friday, three on Saturday and none on the other days." />,
  uptime: Uptime,
  speed: Speed,
  backups: Backups,
  locks: Locks,
  pages: Pages,
  visitors: () => <Columns data={[220, 300, 270, 410, 480, 450, 630, 780]} names={["1", "2", "3", "4", "5", "6", "7", "Now"]} strong={(_, i) => i === 7} label="Weekly visitors over eight weeks, growing from 220 to 780." />,
  links: () => <Bars rows={[["Newsletter", 14.6], ["Forum post", 3.8], ["Short video", 2.8]]} strong={0} note="People who joined, out of every 100 who clicked" />,
  chats: () => <Bars rows={[["Price", 9], ["Trouble signing up", 8], ["How it works", 4], ["Something else", 2]]} strong={1} />,
  search: Search,
  plan: Plan,
  funnel: Funnel,
  ads: () => <Bars rows={[["Cost to win one", 35], ["Worth to you", 48]]} strong={0} show={(n) => `$${n}`} note="$70 in, $96 back. That's only 2 customers, so it's a hint and not proof yet." />,
};

export function AdminChart({ name }: { name: Chart }) {
  const Draw = charts[name];
  return <Draw />;
}

const story = `${steps[0][1]} people visited, ${steps[1][1]} opened sign-up, ${steps[2][1]} joined and ${steps[3][1]} paid. The biggest loss is at the sign-up form, where 265 left.`;

/** From visitor to paying customer. The band is as wide as the number of people in it. */
export function Flow() {
  const k = 0.29;
  const mid = 136;
  const gap = 10;
  const all = steps[0][1] * k;
  const X = (i: number) => 302 + i * 246;
  let from = mid - (all + gap * 4) / 2;
  let to = mid - all / 2;
  const width = (v: number) => Math.max(v * k, 4);
  return (
    <>
      <svg viewBox="0 0 1130 312" role="img" aria-label={story} className="hidden w-full md:block" fontFamily="inherit" fill="#fff">
        {sources.map(([name, v]) => {
          const h = v * k;
          const band = `M192 ${from}C247 ${from} 247 ${to} 302 ${to}V${to + h}C247 ${to + h} 247 ${from + h} 192 ${from + h}z`;
          const y = from + h / 2 + 5;
          from += h + gap;
          to += h;
          return (
            <g key={name}>
              <path d={band} opacity={0.3} />
              <text x={182} y={y} textAnchor="end" fontSize={15}>{name}, {v}</text>
            </g>
          );
        })}
        {steps.map(([name, v], i) => {
          const h = width(v) / 2;
          const n = i < 3 ? width(steps[i + 1][1]) / 2 : 0;
          const x = X(i) + 14;
          const x2 = X(i + 1);
          return (
            <g key={name}>
              {i < 3 && <path d={`M${x} ${mid - h}C${x + 60} ${mid - h} ${x2 - 70} ${mid - n} ${x2} ${mid - n}V${mid + n}C${x2 - 70} ${mid + n} ${x + 60} ${mid + h} ${x} ${mid + h}z`} opacity={i === 1 ? 0.95 : 0.55} />}
              <rect x={X(i)} y={mid - h} width={14} height={h * 2} rx={3} />
              <text x={X(i)} y={mid + all / 2 + 30} fontSize={30} fontWeight={750}>{v}</text>
              <text x={X(i)} y={mid + all / 2 + 54} fontSize={17} fontWeight={650}>{name}</text>
            </g>
          );
        })}
        <path d={`M652 ${mid - 52}V${mid - 24}`} stroke="#fff" strokeWidth={2} />
        <rect x={638} y={mid - 106} width={210} height={54} rx={12} />
        <text x={652} y={mid - 83} fontSize={16} fontWeight={700} fill="#c92a2a">The leak: 265 left here</text>
        <text x={652} y={mid - 63} fontSize={15} fill="#0d1117">85 of every 100</text>
      </svg>
      <svg viewBox="0 0 320 324" role="img" aria-label={story} className="block w-full md:hidden" fontFamily="inherit" fill="#fff">
        {steps.map(([name, v], i) => {
          const s = 0.2;
          const h = Math.max(v * s, 4) / 2;
          const n = i < 3 ? Math.max(steps[i + 1][1] * s, 4) / 2 : 0;
          const y = 4 + i * 92;
          return (
            <g key={name}>
              {i < 3 && <path d={`M${78 - h} ${y + 12}C${78 - h} ${y + 50} ${78 - n} ${y + 50} ${78 - n} ${y + 92}H${78 + n}C${78 + n} ${y + 50} ${78 + h} ${y + 50} ${78 + h} ${y + 12}z`} opacity={i === 1 ? 0.95 : 0.5} />}
              <rect x={78 - h} y={y} width={h * 2} height={12} rx={3} />
              <text x={172} y={y + 16} fontSize={24} fontWeight={750}>{v}</text>
              <text x={172} y={y + 36} fontSize={15} fontWeight={650}>{name}</text>
              {i === 1 && <text x={172} y={y + 57} fontSize={15} fontWeight={700}>265 leave here</text>}
            </g>
          );
        })}
      </svg>
    </>
  );
}
