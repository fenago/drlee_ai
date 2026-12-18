import { ReactNode } from "react";
import { CatalogClass } from "@/lib/catalog";

// Cover art for every class, drawn in code: the track picks the colors, the subject picks the picture.
const colors: Record<string, [string, string]> = {
  mind: ["#7c3aed", "#10b981"],
  pocket: ["#0ea5e9", "#4f46e5"],
  agents: ["#8b5cf6", "#2563eb"],
  software: ["#2563eb", "#10b981"],
  leaders: ["#f59e0b", "#ea580c"],
  models: ["#2563eb", "#7c3aed"],
  own: ["#10b981", "#0f766e"],
  data: ["#06b6d4", "#2563eb"],
  trust: ["#e11d48", "#7c3aed"],
  more: ["#64748b", "#334155"],
};
export const trackColor = (track: string) => (colors[track] ?? colors.more)[0];

const n1 = (x: number) => Math.round(x * 10) / 10;
const span = (n: number) => Array.from({ length: n }, (_, i) => i);
const ring = (n: number, r: number, cx = 200, cy = 112, turn = -Math.PI / 2) =>
  span(n).map((i) => [n1(cx + Math.cos(turn + (i * 2 * Math.PI) / n) * r), n1(cy + Math.sin(turn + (i * 2 * Math.PI) / n) * r)] as [number, number]);

type Rand = () => number;
const L = ({ a, b, o = 0.45, w = 2.5 }: { a: [number, number]; b: [number, number]; o?: number; w?: number }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#fff" strokeOpacity={o} strokeWidth={w} strokeLinecap="round" />
);
const D = ({ p, r = 9, o = 1 }: { p: [number, number]; r?: number; o?: number }) => <circle cx={p[0]} cy={p[1]} r={r} fill="#fff" fillOpacity={o} />;
const B = ({ x, y, w, h, r = 8, o = 1 }: { x: number; y: number; w: number; h: number; r?: number; o?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill="#fff" fillOpacity={o} />
);
const O = ({ x, y, w, h, r = 12, o = 0.9 }: { x: number; y: number; w: number; h: number; r?: number; o?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill="#0f172a" fillOpacity={0.35} stroke="#fff" strokeOpacity={o} strokeWidth={3} />
);
const P = ({ d, o = 1, w = 4 }: { d: string; o?: number; w?: number }) => (
  <path d={d} fill="none" stroke="#fff" strokeOpacity={o} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);

const art: Record<string, (r: Rand) => ReactNode> = {
  mind: () => {
    const p = ring(6, 74);
    return (
      <>
        <circle cx="200" cy="112" r="94" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="2" />
        {p.map((q, i) => <L key={i} a={[200, 112]} b={q} />)}
        {p.map((q, i) => <L key={`e${i}`} a={q} b={p[(i + 1) % 6]} o={0.25} />)}
        {p.map((q, i) => <D key={`d${i}`} p={q} r={11} o={0.9} />)}
        <D p={[200, 112]} r={24} />
      </>
    );
  },
  net: () => {
    const cols = [3, 5, 5, 2].map((n, c) => span(n).map((i) => [80 + c * 80, 112 + (i - (n - 1) / 2) * 36] as [number, number]));
    return (
      <>
        {cols.slice(0, -1).map((a, c) => a.map((p, i) => cols[c + 1].map((q, j) => <L key={`${c}${i}${j}`} a={p} b={q} o={(i + j) % 3 ? 0.16 : 0.55} w={2} />)))}
        {cols.map((a, c) => a.map((p, i) => <D key={`${c}d${i}`} p={p} r={10} o={(i + c) % 2 ? 1 : 0.65} />))}
      </>
    );
  },
  fit: (r) => (
    <>
      <P d="M70 185H335M70 185V40" o={0.4} w={3} />
      {span(16).map((i) => <D key={i} p={[88 + i * 15, n1(168 - i * 7 + (r() - 0.5) * 44)]} r={5.5} o={0.75} />)}
      <P d="M84 172L326 56" w={5} />
    </>
  ),
  tokens: () => (
    <>
      {[46, 62, 38, 70].map((w, i, a) => <B key={i} x={56 + a.slice(0, i).reduce((x, y) => x + y + 10, 0)} y={92} w={w} h={40} o={0.35 + i * 0.12} />)}
      <rect x="312" y="92" width="44" height="40" rx="8" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="6 6" />
      <P d="M78 84C140 20 260 20 334 82M150 84C200 44 280 48 334 82" o={0.6} w={2.5} />
    </>
  ),
  steps: () => (
    <>
      {span(5).map((i) => <B key={i} x={76 + i * 52} y={160 - i * 28} w={44} h={20 + i * 28} r={6} o={0.35 + i * 0.16} />)}
      <P d="M80 128L284 22" o={0.7} w={3} />
      <P d="M268 20L288 20L282 40" o={0.7} w={3} />
    </>
  ),
  experts: () => (
    <>
      {span(24).map((i) => {
        const hot = [4, 13, 18].includes(i);
        return <B key={i} x={88 + (i % 8) * 29} y={66 + Math.floor(i / 8) * 33} w={23} h={25} r={6} o={hot ? 1 : 0.22} />;
      })}
    </>
  ),
  diffusion: (r) => (
    <>
      {span(3).map((k) => (
        <g key={k}>
          <O x={42 + k * 110} y={66} w={96} h={96} o={0.6} />
          {k === 2 ? (
            <>
              <D p={[326, 96]} r={13} />
              <path d="M270 152L294 118L312 138L330 122L350 152Z" fill="#fff" fillOpacity=".85" />
            </>
          ) : (
            span(k ? 26 : 60).map((i) => <D key={i} p={[n1(50 + k * 110 + r() * 80), n1(74 + r() * 80)]} r={k ? 4.5 : 2.5} o={0.4 + r() * 0.5} />)
          )}
        </g>
      ))}
    </>
  ),
  papers: () => (
    <>
      {span(4).map((i) => <g key={i} transform={`translate(${130 + i * 20} ${28 + i * 12}) rotate(${-9 + i * 5} 50 65)`}><rect width="100" height="130" rx="9" fill="#fff" fillOpacity={0.25 + i * 0.22} /></g>)}
      <g transform="translate(190 64) rotate(6 50 65)" fill="#0f172a" fillOpacity=".55">{span(5).map((i) => <rect key={i} x="16" y={22 + i * 19} width={[46, 68, 68, 58, 34][i]} height="7" rx="3.5" />)}</g>
    </>
  ),
  chip: () => (
    <>
      {span(6).map((i) => <g key={i}><L a={[138 + i * 25, 32]} b={[138 + i * 25, 192]} o={0.5} w={5} /><L a={[120, 50 + i * 25]} b={[280, 50 + i * 25]} o={0.5} w={5} /></g>)}
      <rect x="134" y="46" width="132" height="132" rx="16" fill="#0f172a" stroke="#fff" strokeWidth="3.5" />
      {span(16).map((i) => <B key={i} x={150 + (i % 4) * 26} y={62 + Math.floor(i / 4) * 26} w={21} h={21} r={4} o={[0, 5, 6, 9, 10, 15].includes(i) ? 1 : 0.28} />)}
    </>
  ),
  phone: () => (
    <>
      <O x={146} y={20} w={108} h={190} r={20} />
      <B x={184} y={30} w={32} h={6} r={3} o={0.7} />
      <B x={160} y={50} w={80} h={50} o={0.9} />
      {span(4).map((i) => <B key={i} x={160 + (i % 2) * 42} y={110 + Math.floor(i / 2) * 38} w={38} h={32} r={7} o={0.4} />)}
      <B x={160} y={188} w={80} h={10} r={5} o={0.9} />
    </>
  ),
  phonechat: () => (
    <>
      <O x={146} y={20} w={108} h={190} r={20} />
      <B x={160} y={46} w={62} h={24} r={12} o={0.45} />
      <B x={172} y={80} w={68} h={34} r={12} />
      <B x={160} y={124} w={54} h={24} r={12} o={0.45} />
      <P d="M184 178v-8a16 16 0 0 1 32 0v8" w={4} />
      <B x={178} y={176} w={44} h={22} r={6} />
    </>
  ),
  wave: () => <>{span(21).map((i) => { const h = n1(22 + 120 * Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.21))); return <B key={i} x={70 + i * 12.6} y={n1(112 - h / 2)} w={7} h={h} r={3.5} o={i % 3 ? 0.65 : 1} />; })}</>,
  cut: () => (
    <>
      {span(5).map((i) => <B key={i} x={92} y={44 + i * 29} w={i === 1 || i === 3 ? 92 : 216} h={21} r={6} o={i === 1 || i === 3 ? 0.4 : 0.95} />)}
      {[1, 3].map((i) => <rect key={i} x="192" y={44 + i * 29} width="116" height="21" rx="6" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" strokeDasharray="5 6" />)}
      <P d="M188 28V198" o={0.8} w={3} />
    </>
  ),
  target: () => (
    <>
      {[86, 60, 34].map((r, i) => <circle key={r} cx="200" cy="112" r={r} fill="#fff" fillOpacity={0.12 + i * 0.06} stroke="#fff" strokeOpacity={0.4 + i * 0.2} strokeWidth="3" />)}
      <D p={[200, 112]} r={11} />
      <P d="M200 112L292 34M276 30L294 32L294 50" w={4} />
    </>
  ),
  lock: () => (
    <>
      <circle cx="200" cy="112" r="92" fill="#fff" fillOpacity=".1" />
      <P d="M170 102V80a30 30 0 0 1 60 0v22" w={10} />
      <B x={150} y={98} w={100} h={76} r={16} />
      <circle cx="200" cy="130" r="10" fill="#0f172a" fillOpacity=".7" /><rect x="196" y="134" width="8" height="20" rx="4" fill="#0f172a" fillOpacity=".7" />
    </>
  ),
  loop: () => (
    <>
      {ring(4, 72).map((p, i) => <D key={i} p={p} r={17} o={[1, 0.8, 0.6, 0.4][i]} />)}
      {span(4).map((i) => <g key={i} transform={`rotate(${i * 90} 200 112)`}><P d="M224 44A72 72 0 0 1 268 88M256 80L269 90L276 75" o={0.8} w={3.5} /></g>)}
      <B x={178} y={90} w={44} h={44} r={12} />
    </>
  ),
  agent: () => (
    <>
      <O x={66} y={48} w={110} h={130} />
      {span(3).map((i) => <g key={i}><P d={`M82 ${78 + i * 36}l8 8 14-16`} w={4} /><B x={114} y={74 + i * 36} w={46} h={9} r={4.5} o={0.6} /></g>)}
      <L a={[182, 112]} b={[236, 112]} o={0.8} w={4} />
      <B x={244} y={74} w={88} h={76} r={22} />
      <circle cx="270" cy="108" r="8" fill="#0f172a" /><circle cx="306" cy="108" r="8" fill="#0f172a" /><rect x="274" y="128" width="28" height="6" rx="3" fill="#0f172a" />
      <P d="M288 72V52" w={4} /><D p={[288, 46]} r={8} />
    </>
  ),
  team: () => {
    const p = ring(5, 72);
    return <>{p.map((a, i) => p.slice(i + 1).map((b, j) => <L key={`${i}${j}`} a={a} b={b} o={0.28} />))}{p.map((q, i) => <g key={i}><circle cx={q[0]} cy={q[1]} r="23" fill="#fff" fillOpacity={i ? 0.75 : 1} /><circle cx={q[0] - 7} cy={q[1] - 1} r="3.5" fill="#0f172a" /><circle cx={q[0] + 7} cy={q[1] - 1} r="3.5" fill="#0f172a" /></g>)}</>;
  },
  swarm: () => (
    <>{span(150).map((i) => { const a = i * 2.39996, d = 7.6 * Math.sqrt(i); return <D key={i} p={[n1(200 + Math.cos(a) * d * 1.55), n1(112 + Math.sin(a) * d)]} r={i % 7 ? 3 : 5} o={i % 7 ? 0.5 : 1} />; })}</>
  ),
  tiles: () => <>{span(12).map((i) => <g key={i}><B x={92 + (i % 4) * 56} y={38 + Math.floor(i / 3.99) * 52} w={48} h={44} r={10} o={[0, 5, 7, 10].includes(i) ? 1 : 0.28} /></g>)}</>,
  funnel: (r) => (
    <>
      {span(30).map((i) => <D key={i} p={[n1(78 + r() * 244), n1(30 + r() * 46)]} r={4} o={0.4} />)}
      <path d="M86 92H314L226 150V196L174 176V150Z" fill="#fff" fillOpacity=".92" />
    </>
  ),
  rise: () => <><P d="M88 178C150 178 150 130 200 130S250 74 312 44" w={6} /><P d="M292 40L316 42L306 64" w={6} />{[[88, 178], [200, 130], [312, 44]].map((p, i) => <D key={i} p={p as [number, number]} r={i === 2 ? 0 : 10} />)}{span(3).map((i) => <circle key={i} cx={200} cy={130} r={26 + i * 18} fill="none" stroke="#fff" strokeOpacity={0.3 - i * 0.08} strokeWidth="2.5" />)}</>,
  layers: () => <>{span(4).map((i) => <path key={i} d={`M200 ${116 - i * 26}L302 ${158 - i * 26}L200 ${200 - i * 26}L98 ${158 - i * 26}Z`} fill="#fff" fillOpacity={0.25 + i * 0.22} stroke="#0f172a" strokeOpacity=".35" strokeWidth="2" />)}</>,
  terminal: () => (
    <>
      <O x={76} y={36} w={248} h={152} r={14} />
      {span(3).map((i) => <D key={i} p={[96 + i * 16, 54]} r={4.5} o={0.6} />)}
      <P d="M98 88l16 14-16 14" w={5} /><B x={126} y={96} w={92} h={11} r={5.5} /><B x={98} y={130} w={150} h={10} r={5} o={0.4} /><B x={98} y={152} w={112} h={10} r={5} o={0.4} /><B x={218} y={148} w={11} h={18} r={2} />
    </>
  ),
  browser: () => (
    <>
      <O x={70} y={34} w={260} h={156} r={14} />
      <L a={[70, 64]} b={[330, 64]} o={0.7} />
      {span(3).map((i) => <D key={i} p={[90 + i * 16, 49]} r={4.5} o={0.6} />)}
      <B x={90} y={82} w={108} h={88} o={0.9} /><B x={212} y={84} w={98} h={12} r={6} /><B x={212} y={106} w={80} h={9} r={4.5} o={0.45} /><B x={212} y={124} w={90} h={9} r={4.5} o={0.45} /><B x={212} y={146} w={58} h={24} r={12} />
    </>
  ),
  lens: (r) => (
    <>
      {span(40).map((i) => <B key={i} x={60 + (i % 8) * 36} y={36 + Math.floor(i / 8) * 34} w={n1(14 + r() * 18)} h={9} r={4.5} o={0.3} />)}
      <circle cx="194" cy="100" r="50" fill="#fff" fillOpacity=".2" stroke="#fff" strokeWidth="7" /><P d="M231 138L270 178" w={12} />
      <B x={168} y={84} w={52} h={10} r={5} /><B x={168} y={104} w={34} h={10} r={5} />
    </>
  ),
  chat: () => (
    <>
      <path d="M92 48h130a16 16 0 0 1 16 16v40a16 16 0 0 1-16 16h-96l-24 20v-20h-10a16 16 0 0 1-16-16V64a16 16 0 0 1 16-16z" fill="#fff" fillOpacity=".4" />
      <path d="M190 96h118a16 16 0 0 1 16 16v40a16 16 0 0 1-16 16h-8v22l-26-22h-84a16 16 0 0 1-16-16v-40a16 16 0 0 1 16-16z" fill="#fff" />
      <g fill="#0f172a" fillOpacity=".55"><rect x="194" y="116" width="106" height="8" rx="4" /><rect x="194" y="134" width="70" height="8" rx="4" /></g>
    </>
  ),
  office: () => (
    <>
      <B x={84} y={44} w={96} h={128} r={10} /><g fill="#0f172a" fillOpacity=".45">{span(5).map((i) => <rect key={i} x="100" y={64 + i * 19} width={[40, 64, 64, 52, 60][i]} height="7" rx="3.5" />)}</g>
      <O x={200} y={44} w={120} h={74} />{span(4).map((i) => <B key={i} x={216 + i * 24} y={n1(102 - [18, 30, 24, 44][i])} w={15} h={[18, 30, 24, 44][i]} r={3} />)}
      <B x={200} y={130} w={120} h={42} r={10} o={0.4} />
    </>
  ),
  org: () => (
    <>
      <P d="M200 74V104M104 134V104H296V134M200 104V134" o={0.6} w={3} />
      <circle cx="200" cy="52" r="25" fill="#fff" />{[104, 200, 296].map((x, i) => <g key={x}><B x={x - 34} y={134} w={68} h={50} r={14} o={0.6 + i * 0.15} /><circle cx={x - 11} cy="158" r="4" fill="#0f172a" /><circle cx={x + 11} cy="158" r="4" fill="#0f172a" /></g>)}
    </>
  ),
  fork: () => <><P d="M74 112H170M170 112C214 112 208 56 262 56H306M170 112C214 112 208 168 262 168H306" w={6} o={0.55} /><P d="M74 112H170C214 112 208 56 262 56H300M286 42L304 56L286 70" w={6} /><D p={[170, 112]} r={16} /></>,
  cast: () => <>{[92, 68, 44].map((r, i) => <circle key={r} cx="200" cy="112" r={r} fill="none" stroke="#fff" strokeOpacity={0.3 + i * 0.25} strokeWidth="4" strokeDasharray={i === 1 ? "14 10" : undefined} />)}<D p={[200, 112]} r={20} />{ring(7, 92).map((p, i) => <D key={i} p={p} r={8} o={0.9} />)}</>,
  photo: () => <><O x={94} y={34} w={212} h={156} r={14} /><D p={[256, 78]} r={19} /><path d="M108 176L164 98L204 148L228 122L292 176Z" fill="#fff" fillOpacity=".88" /></>,
  sliders: () => <>{[0.7, 0.35, 0.85, 0.5].map((v, i) => <g key={i}><B x={86} y={52 + i * 38} w={228} h={8} r={4} o={0.3} /><B x={86} y={52 + i * 38} w={n1(228 * v)} h={8} r={4} /><D p={[n1(86 + 228 * v), 56 + i * 38]} r={13} /></g>)}</>,
  balance: () => <><P d="M200 42V184M160 184H240M106 74L294 56" w={6} /><P d="M106 74L80 128M106 74L132 128M294 56L268 110M294 56L320 110" o={0.6} w={3} /><path d="M74 128H138A32 30 0 0 1 74 128ZM262 110H326A32 30 0 0 1 262 110Z" fill="#fff" /></>,
  maze: () => (
    <>
      {span(40).map((i) => <B key={i} x={76 + (i % 8) * 31.5} y={34 + Math.floor(i / 8) * 31.5} w={27} h={27} r={6} o={[2, 10, 12, 13, 21, 24, 28, 30, 38].includes(i) ? 0.55 : 0.14} />)}
      <P d="M89 173H121V110H184V142H216V110H278V47H308" w={5} /><D p={[89, 173]} r={9} /><circle cx="308" cy="47" r="9" fill="none" stroke="#fff" strokeWidth="4" />
    </>
  ),
  graph: (r) => {
    const p = span(15).map((i) => [n1(72 + (i % 5) * 64 + (r() - 0.5) * 34), n1(52 + Math.floor(i / 5) * 60 + (r() - 0.5) * 30)] as [number, number]);
    const hot = [1, 7, 8, 13];
    return (
      <>
        {p.map((a, i) => p.map((b, j) => (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 84 ? <L key={`${i}-${j}`} a={a} b={b} o={0.3} w={2} /> : null)))}
        <P d={`M${hot.map((i) => p[i].join(" ")).join("L")}`} w={5} />
        {p.map((q, i) => <D key={i} p={q} r={hot.includes(i) ? 13 : 7} o={hot.includes(i) ? 1 : 0.6} />)}
      </>
    );
  },
  search: () => (
    <>
      {span(3).map((i) => <B key={i} x={64} y={36 + i * 54} w={72} h={44} r={8} o={0.35 + i * 0.1} />)}
      {span(3).map((i) => <L key={`l${i}`} a={[142, 58 + i * 54]} b={[198, 112]} o={i === 1 ? 1 : 0.35} w={i === 1 ? 4 : 2.5} />)}
      <B x={206} y={70} w={130} h={84} r={14} /><g fill="#0f172a" fillOpacity=".5"><rect x="224" y="90" width="92" height="8" rx="4" /><rect x="224" y="108" width="76" height="8" rx="4" /></g><circle cx="230" cy="134" r="7" fill="#0f172a" fillOpacity=".75" />
    </>
  ),
  pipe: () => <><L a={[70, 112]} b={[330, 112]} o={0.5} w={6} />{span(4).map((i) => <g key={i}><B x={62 + i * 76} y={80} w={50} h={64} r={12} o={0.45 + i * 0.18} /></g>)}{span(3).map((i) => <P key={i} d={`M${119 + i * 76} 104l10 8-10 8`} w={4} />)}</>,
  cause: () => <>{([[96, 112], [200, 54], [200, 170], [304, 112]] as [number, number][]).map((p, i) => <D key={i} p={p} r={i === 3 ? 26 : 20} o={i === 2 ? 0.5 : 1} />)}<P d="M114 100L174 66M166 58L178 64L172 76M222 62L278 94M270 100L282 97L279 85" w={4} /><P d="M220 160L276 130" o={0.5} w={3} /><P d="M232 136L258 158" w={4} /></>,
  forecast: () => <><path d="M228 106C262 88 292 70 326 40V126C292 124 262 118 228 110Z" fill="#fff" fillOpacity=".28" /><P d="M70 158L98 134L124 146L152 112L178 124L204 96L228 108" w={5} /><P d="M228 108C262 102 294 96 326 80" w={5} o={0.95} /><L a={[228, 34]} b={[228, 188]} o={0.5} /><D p={[228, 108]} r={9} /></>,
  hearts: () => <>{span(6).map((i) => { const x = 94 + (i % 3) * 76, y = 34 + Math.floor(i / 3) * 82, on = [1, 3].includes(i); return <g key={i}><B x={x} y={y} w={64} h={70} r={12} o={on ? 1 : 0.3} />{on && <path d={`M${x + 32} ${y + 50}l-16-16a10 10 0 0 1 16-12 10 10 0 0 1 16 12z`} fill="#e11d48" />}</g>; })}</>,
  cube: () => (
    <>
      {[[128, 1], [272, 0]].map(([x, solid]) => <g key={x} stroke="#fff" strokeWidth="3" strokeLinejoin="round" fill="#fff" strokeDasharray={solid ? undefined : "6 6"}>{[[`M${x} 52l52 28-52 28-52-28z`, 1], [`M${x - 52} 80l52 28v62l-52-28z`, 0.6], [`M${x + 52} 80l-52 28v62l52-28z`, 0.35]].map(([d, o]) => <path key={d as string} d={d as string} fillOpacity={solid ? (o as number) : 0.06} />)}</g>)}
    </>
  ),
  checks: () => <><O x={108} y={26} w={184} h={172} r={14} />{span(4).map((i) => <g key={i}>{i === 2 ? <P d={`M130 ${52 + i * 38}l14 14m0-14l-14 14`} w={4.5} /> : <P d={`M128 ${58 + i * 38}l7 8 13-15`} w={4.5} />}<B x={164} y={54 + i * 38} w={[100, 76, 92, 64][i]} h={10} r={5} o={i === 2 ? 1 : 0.5} /></g>)}</>,
  shield: () => <><circle cx="200" cy="112" r="94" fill="#fff" fillOpacity=".1" /><path d="M200 30L270 56V108C270 154 238 182 200 196C162 182 130 154 130 108V56Z" fill="#fff" /><path d="M168 112l22 24 42-48" fill="none" stroke="#0f172a" strokeOpacity=".75" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /></>,
  fast: () => <>{span(5).map((i) => <g key={i}><B x={86} y={46 + i * 30} w={[70, 96, 120, 168, 228][i]} h={19} r={9.5} o={[0.3, 0.4, 0.5, 0.7, 1][i]} /></g>)}</>,
  coins: () => <>{span(3).map((c) => span([3, 5, 7][c]).map((i) => <ellipse key={`${c}${i}`} cx={128 + c * 72} cy={180 - i * 17} rx="32" ry="12" fill="#fff" fillOpacity={0.55 + (i % 2) * 0.4} stroke="#0f172a" strokeOpacity=".3" strokeWidth="2" />))}</>,
};

const pictures: Record<string, string> = {
  mind: "mind", app: "phone", gemma: "phonechat", senses: "wave", small: "cut", slm: "target", lab: "lock",
  harness: "loop", agent: "agent", multi: "team", scale: "swarm", playbook: "tiles", context: "funnel", improve: "rise", memory: "layers",
  cc101: "terminal", vibe: "browser", decode: "lens", ship: "checks",
  claude101: "chat", copilot101: "office", emp: "org", leaders: "fork", product: "rise", think: "balance", voice: "wave", market: "cast", studio: "photo",
  ml: "fit", dl: "net", llm: "tokens", reason: "steps", frontier: "experts", image: "diffusion", papers: "papers", gpu: "chip",
  custom: "sliders", surgery: "cut", align: "balance", rl: "maze",
  graphrag: "graph", gnn: "graph", rag: "search", data: "pipe", causal: "cause", forecast: "forecast", recs: "hearts", twin: "cube",
  eval: "checks", proto: "shield", mlops: "pipe", serve: "fast", gov: "org", red: "target",
  finetune: "sliders", rlhf: "balance", matrix: "tiles", token: "coins",
};

export default function Cover({ c, className = "" }: { c: Pick<CatalogClass, "id" | "slug" | "track">; className?: string }) {
  const [a, b] = colors[c.track] ?? colors.more;
  let seed = Array.from(c.slug).reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const id = `cv-${c.slug}`;
  return (
    <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <radialGradient id={`${id}g`} cx=".18" cy=".05" r=".9">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}d`} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#fff" fillOpacity=".16" />
        </pattern>
      </defs>
      <rect width="400" height="225" fill={`url(#${id})`} />
      <rect width="400" height="225" fill={`url(#${id}d)`} />
      <rect width="400" height="225" fill={`url(#${id}g)`} />
      {art[pictures[c.id] ?? "tiles"](rand)}
    </svg>
  );
}
