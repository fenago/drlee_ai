export interface Chip {
  id: string;
  name: string;
  count?: number;
}

/** Filter buttons. One scrolling row on phones. */
export default function Chips({ items, active, onPick, label, tone = "white" }: { tone?: "white" | "paper"; items: Chip[]; active: string; onPick: (id: string) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:px-0">
      {items.map((x) => (
        <button
          key={x.id}
          type="button"
          aria-pressed={x.id === active}
          data-track="filter_catalog"
          data-what={x.name}
          onClick={() => onPick(x.id)}
          className={`min-h-[44px] shrink-0 rounded-xl px-4 py-2 text-[15px] font-semibold transition-colors ${x.id === active ? "bg-ink text-paper" : `${tone === "white" ? "bg-card" : "bg-paper"} text-ink hover:bg-line`}`}
        >
          {x.name} {x.count !== undefined && <span className="font-medium opacity-75">{x.count}</span>}
        </button>
      ))}
    </div>
  );
}
