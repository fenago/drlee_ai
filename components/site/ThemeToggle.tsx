"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type Mode = "light" | "dark" | "system";
const modes: [Mode, string, typeof Sun][] = [
  ["light", "Light", Sun],
  ["system", "Match my device", Monitor],
  ["dark", "Dark", Moon],
];

// app/layout.tsx puts this on the page before the first paint, so there's no flash.
const apply = (m: Mode) => (window as unknown as { setMode: (m: Mode) => void }).setMode(m);

export default function ThemeToggle() {
  const [mode, setMode] = useState<Mode | null>(null);
  useEffect(() => {
    const read = () => setMode((document.documentElement.dataset.mode as Mode) ?? "dark");
    read();
    window.addEventListener("modechange", read);
    return () => window.removeEventListener("modechange", read);
  }, []);
  return (
    <div role="group" aria-label="Theme" className="flex rounded-xl bg-line/60 p-1">
      {modes.map(([m, label, Icon]) => (
        <button key={m} type="button" aria-label={label} title={label} aria-pressed={mode === m} data-track="theme_change" data-what={m} onClick={() => apply(m)} className={`grid h-9 w-10 place-items-center rounded-lg ${mode === m ? "bg-ink text-paper" : "text-mute hover:text-ink"}`}>
          <Icon className="h-[18px] w-[18px]" aria-hidden />
        </button>
      ))}
    </div>
  );
}
