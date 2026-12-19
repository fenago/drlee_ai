import { Pause, Play } from "lucide-react";

/** The big answer, with room saved for the longest one so nothing jumps, and a button to stop the show. */
export default function Answer({ all, at, playing, onToggle, small = false }: { small?: boolean; all: string[]; at: number; playing: boolean; onToggle: () => void }) {
  const text = `col-start-1 row-start-1 font-semibold leading-snug text-white ${small ? "text-xl md:text-2xl" : "text-[26px] md:text-[30px]"}`;
  return (
    <>
      <div className={`${small ? "mt-2" : "mt-6"} grid`}>
        {all.map((a) => (
          <p key={a} aria-hidden className={`invisible ${text}`}>
            {a}
          </p>
        ))}
        <p key={`now-${at}`} aria-live={playing ? "off" : "polite"} className={`scene-in ${text}`}>
          {all[at]}
        </p>
      </div>
      <div className={`${small ? "mt-2" : "mt-4"} flex items-center justify-between gap-4`}>
        <p className="text-sm text-white/60">Example answers</p>
        <button type="button" onClick={onToggle} className="flex min-h-[44px] items-center gap-2 rounded-xl bg-white/10 px-4 text-[15px] font-semibold text-white hover:bg-white/20">
          {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          {playing ? "Pause" : "Play"}
        </button>
      </div>
    </>
  );
}
