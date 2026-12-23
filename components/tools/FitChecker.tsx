"use client";

// Pick your computer, see which Ollama models run well, run slowly, or won't fit. The choice lives in the address, so a link shares it.
import { useEffect, useMemo, useState } from "react";
import { MODELS, RAM_CHOICES, VRAM_CHOICES, SHARE, gb, need, verdict, type Kind, type LocalModel, type Verdict } from "@/lib/localModels";

const KINDS: [Kind, string, string][] = [
  ["mac", "Mac", "Apple silicon (M1 or later)"],
  ["gpu", "PC with a graphics card", "NVIDIA or AMD"],
  ["cpu", "PC or laptop, no graphics card", "Runs on the processor"],
];

const GROUPS: [Verdict, string, string][] = [
  ["fast", "Runs well", "Fits in the fast memory with room to spare."],
  ["slow", "Runs, but slowly", "It fits, but part or all of it runs from slower memory, so answers come out a few words a second."],
  ["no", "Too big for this computer", "It needs more memory than this computer has to spare."],
];

function Choice({ label, value, options, onChange, unit = "GB" }: { label: string; value: number; options: number[]; onChange: (v: number) => void; unit?: string }) {
  return (
    <label className="grid gap-2">
      <span className="font-semibold">{label}</span>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className="min-h-[52px] rounded-xl border border-line bg-card px-4 text-lg">
        {options.map((o) => (
          <option key={o} value={o}>{o} {unit}</option>
        ))}
      </select>
    </label>
  );
}

function Row({ m, kind, ram, vram, v }: { m: LocalModel; kind: Kind; ram: number; vram: number; v: Verdict }) {
  const [copied, setCopied] = useState(false);
  const cmd = `ollama run ${m.tag}`;
  // A fast model on a PC is measured against the graphics card alone; a slow one against the card and normal memory together.
  const onCard = kind === "gpu" && v === "fast";
  const room = kind === "gpu" ? (onCard ? vram : vram + ram * SHARE) : ram * SHARE;
  const where = kind !== "gpu" ? "this computer can give it" : onCard ? "on the graphics card" : "across the card and normal memory";
  const pct = Math.min(100, (need(m) / Math.max(room, 0.1)) * 100);
  const color = v === "fast" ? "bg-[#17703f]" : v === "slow" ? "bg-[#c26a12]" : "bg-[#b3261e]";
  return (
    <li className="grid gap-3 rounded-2xl border border-line bg-card p-4 sm:grid-cols-[1fr_auto] sm:items-center">
      <div>
        <p className="text-lg font-semibold">
          {m.tag} <span className="font-normal text-mute">· {m.maker}, {m.size}{m.active ? `, ${m.active} work on each word` : ""}{m.vision ? ", reads pictures" : ""}</span>
        </p>
        <p className="mt-1 text-mute">{m.note}</p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1 text-sm text-mute">Needs about {gb(need(m))} of the {gb(Math.round(room * 10) / 10)} {where} · {gb(m.file)} download</p>
      </div>
      {v !== "no" && (
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(cmd).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}
          className="btn-line min-h-[46px] font-mono text-sm"
          aria-label={`Copy the command: ${cmd}`}
        >
          {copied ? "Copied" : cmd}
        </button>
      )}
    </li>
  );
}

export default function FitChecker() {
  const [kind, setKind] = useState<Kind>("mac");
  const [ram, setRam] = useState(16);
  const [vram, setVram] = useState(8);
  const [shared, setShared] = useState(false);

  // Start from a shared link if there is one, otherwise guess Mac or PC from the browser.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const k = q.get("computer") as Kind | null;
    if (k && KINDS.some(([x]) => x === k)) setKind(k);
    else if (!/Mac/.test(navigator.userAgent)) setKind("gpu");
    const r = Number(q.get("ram")), g = Number(q.get("vram"));
    if (RAM_CHOICES.includes(r)) setRam(r);
    if (VRAM_CHOICES.includes(g)) setVram(g);
  }, []);
  useEffect(() => {
    const q = new URLSearchParams({ computer: kind, ram: String(ram), ...(kind === "gpu" ? { vram: String(vram) } : {}) });
    history.replaceState(null, "", `${location.pathname}?${q}`);
  }, [kind, ram, vram]);

  const sorted = useMemo(() => {
    const out: Record<Verdict, LocalModel[]> = { fast: [], slow: [], no: [] };
    for (const m of MODELS) out[verdict(m, kind, ram, vram)].push(m);
    out.fast.reverse(); // biggest that fits first
    out.slow.reverse();
    return out;
  }, [kind, ram, vram]);

  const best = sorted.fast[0] ?? sorted.slow[0];
  const what = kind === "mac" ? `a Mac with ${ram} GB` : kind === "gpu" ? `a PC with ${/^8/.test(String(vram)) ? "an" : "a"} ${vram} GB graphics card and ${ram} GB of memory` : `a PC with ${ram} GB of memory and no graphics card`;

  return (
    <div className="grid gap-8">
      <fieldset className="grid gap-3">
        <legend className="mb-3 text-xl font-semibold">What kind of computer is it?</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {KINDS.map(([k, name, hint]) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}
              className={`rounded-2xl border p-4 text-left transition-colors ${kind === k ? "border-[#544AE9] bg-[#544AE9] text-white" : "border-line bg-card hover:border-ink"}`}>
              <span className="block text-lg font-semibold">{name}</span>
              <span className={`block text-sm ${kind === k ? "text-white/85" : "text-mute"}`}>{hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label={kind === "mac" ? "Memory (Apple menu → About This Mac)" : "Memory (RAM)"} value={ram} options={RAM_CHOICES} onChange={setRam} />
        {kind === "gpu" && <Choice label="Graphics card memory (VRAM)" value={vram} options={VRAM_CHOICES} onChange={setVram} />}
      </div>

      <div className="rounded-3xl border border-line bg-card p-6" aria-live="polite">
        {best ? (
          <p className="text-xl">
            On {what}, the biggest model that {sorted.fast[0] ? "runs well" : "runs at all"} is <strong>{best.tag}</strong>, which needs about {gb(need(best))}.
          </p>
        ) : (
          <p className="text-xl">None of these models fit on {what}. The smallest, {MODELS[0].tag}, needs about {gb(need(MODELS[0]))}.</p>
        )}
        <button type="button" className="btn-line mt-4 min-h-[46px]"
          onClick={() => navigator.clipboard?.writeText(location.href).then(() => { setShared(true); setTimeout(() => setShared(false), 1500); })}>
          {shared ? "Link copied" : "Copy a link to this answer"}
        </button>
      </div>

      {GROUPS.map(([v, title, hint]) =>
        sorted[v].length ? (
          <details key={v} open={v !== "no"} className="group">
            <summary className="cursor-pointer list-none">
              <h3 className="display inline text-2xl">{title} ({sorted[v].length})</h3>
              <p className="mt-1 text-mute">{hint}</p>
            </summary>
            <ul className="mt-4 grid gap-3">
              {sorted[v].map((m) => <Row key={m.tag} m={m} kind={kind} ram={ram} vram={vram} v={v} />)}
            </ul>
          </details>
        ) : null,
      )}
    </div>
  );
}
