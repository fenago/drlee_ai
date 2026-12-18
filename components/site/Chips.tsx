"use client";

import { motion } from "framer-motion";

export interface Chip {
  id: string;
  name: string;
  count?: number;
}

/** The category pills, with the sliding highlight. One scrolling row on phones. */
export default function Chips({ items, active, onPick, id, label }: { items: Chip[]; active: string; onPick: (id: string) => void; id: string; label: string }) {
  return (
    <div role="group" aria-label={label} className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0">
      {items.map((x) => {
        const on = x.id === active;
        return (
          <button
            key={x.id}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(x.id)}
            className={`relative min-h-[44px] shrink-0 rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              on
                ? "text-white dark:text-slate-900"
                : "border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-slate-800/50 dark:text-white/70 dark:hover:text-white"
            }`}
          >
            {on && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-slate-900 dark:bg-white" transition={{ type: "spring", duration: 0.5 }} />}
            <span className="relative z-10">
              {x.name}
              {x.count !== undefined && <span className="ml-1.5 text-xs opacity-70">{x.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
