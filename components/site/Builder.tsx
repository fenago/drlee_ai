"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { classes, enrollLink, getClass, levelLabel } from "@/lib/catalog";
import { closest } from "@/lib/search";
import Cover from "./Cover";
import { ideas } from "@/lib/ideas";
import Scene from "./Scenes";
import Tech from "./Tech";
import { track } from "@/lib/track";

// Five flat backdrops, in turn, so two in a row never match.
const backs: [string, boolean][] = [["#FF5CAD", false], ["#544AE9", true], ["#61D8FE", false], ["#C9C4FF", false], ["#1A184C", true]];
const total = ideas.length;

/** The front door. Say what you want to make, see the finished thing and the class that gets you there. */
export default function Builder() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false);
  const [idea, setIdea] = useState("");
  const [asked, setAsked] = useState("");
  const strip = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);
  useEffect(() => {
    if (!playing || hold || asked || idea) return;
    const t = setTimeout(() => setI((n) => (n + 1) % total), 5500);
    return () => clearTimeout(t);
  }, [i, playing, hold, asked, idea]);

  // Keep the active idea in view. Moves only the row, never the page.
  useEffect(() => {
    const row = strip.current;
    const chip = row?.children[i] as HTMLElement | undefined;
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  }, [i]);

  const ask = () => {
    const words = idea.trim();
    if (!words) return;
    setAsked(words);
    track("idea_asked", { what: closest(words).list[0]?.slug }); // which class it led to, never their words
    requestAnimationFrame(() => front.current?.scrollIntoView({ block: "start" }));
  };
  const s = ideas[i];
  const [bg, dark] = backs[i % backs.length];
  const k = getClass(s.slug)!;
  const show = (n: number) => {
    setI((n + total) % total);
    setPlaying(false);
    setAsked("");
    setIdea("");
  };
  const found = asked ? closest(asked) : null;

  return (
    <div id="build" ref={front} className="scroll-mt-24">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        className="mx-auto max-w-[760px] rounded-[26px] border-2 border-ink bg-card p-3 shadow-[0_10px_0_0_rgb(var(--ink))]"
      >
        <label htmlFor="idea" className="sr-only">
          What do you want to build?
        </label>
        <textarea
          id="idea"
          rows={3}
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              ask();
            }
          }}
          placeholder={s.ask}
          className="block h-[104px] w-full resize-none md:h-[76px] rounded-2xl bg-card px-4 py-3 text-lg leading-snug text-ink placeholder:text-mute focus-visible:!outline-none md:text-xl"
        />
        <div className="flex items-center justify-between gap-3 sm:pl-4">
          <p className="hidden text-[15px] text-mute sm:block">Plain words are fine.</p>
          <button type="submit" className="btn-iris w-full whitespace-nowrap sm:w-auto">
            Show me how <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </form>

      <div ref={strip} role="group" aria-label="Example ideas" className="relative -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-0">
        {ideas.map((x, n) => {
          const on = !asked && n === i;
          return (
            <button
              key={x.slug}
              type="button"
              aria-pressed={on}
              data-track="idea_example"
              data-what={x.slug}
              onClick={() => show(n)}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-[15px] font-semibold transition-colors ${on ? "bg-ink text-paper" : "bg-card text-ink hover:bg-line"}`}
            >
              {x.chip}
            </button>
          );
        })}
      </div>

      <div onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} className="mt-6 scroll-mt-24">
        {found ? (
          <div role="status" className="scene-in rounded-[32px] bg-coal p-6 text-white md:p-10">
            <p className="text-lg text-white/75">You said: &ldquo;{asked}&rdquo;</p>
            <h2 className="display mt-3 text-3xl md:text-5xl">{found.sure ? "Here's where you'd start." : "That's a new one. Start with one of these."}</h2>
            <ul className="on-dark mt-8 grid gap-5 md:grid-cols-3">
              {found.list.map((x) => (
                <li key={x.slug}>
                  <Link href={`/courses/${x.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card text-ink ring-1 ring-white/20">
                    <Cover c={x} className="block aspect-[16/9] w-full" />
                    <span className="flex flex-1 flex-col p-5">
                      <Tech c={x} className="mb-4" topic="text-accent" chip="bg-line" />
                      <span className="text-xl font-bold group-hover:text-accent">{x.name}</span>
                      <span className="mt-2 text-mute">{x.promise}</span>
                      <span className="mt-auto pt-4 text-sm font-semibold">{x.status === "open" ? "Open now" : "Coming soon"} · {levelLabel[x.level]}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="on-dark mt-8 text-white/75">
              Not what you meant?{" "}
              <a href={enrollLink("My idea", `Hi Dr. Lee,\n\nHere's what I want to build: ${asked}\n\nWhich masterclass should I take?`)} className="font-semibold text-aqua underline underline-offset-4">
                Send your idea to Dr. Lee
              </a>{" "}
              or{" "}
              <Link href="/catalog" className="font-semibold text-aqua underline underline-offset-4">
                look through all {classes.length}
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className={`lit relative overflow-hidden rounded-[32px] transition-colors duration-500 ${dark ? "on-dark" : ""}`} style={{ background: bg, color: dark ? "#fff" : "#0D1117" }}>
            {/* Only the idea on screen is built. The rest load as you reach them. */}
            <div key={s.slug} className="scene-in grid min-h-[1385px] min-[380px]:min-h-[1270px] content-start items-center gap-10 p-6 pb-24 md:min-h-[1155px] md:p-12 md:pb-24 lg:min-h-[810px] xl:min-h-[724px] lg:content-center lg:grid-cols-[5fr_6fr]">
              <Tech c={k} className="lg:col-span-2" topic="text-xl md:text-2xl" chip={dark ? "bg-white/15" : "bg-ink/10"} />
              <div>
                <p className="font-semibold">You bring the idea</p>
                <p className="display mt-3 text-[28px] !leading-[1.12] md:text-4xl">&ldquo;{s.ask}&rdquo;</p>
                <p className="mt-8 font-semibold">You leave with it built</p>
                <p className="mt-2 max-w-[46ch] text-lg">{k.promise}</p>
                <Link href={`/courses/${k.slug}`} className={`mt-6 inline-flex min-h-[52px] items-center gap-2 rounded-[14px] px-6 py-3 font-semibold ${dark ? "bg-card text-ink" : "bg-ink text-paper"}`}>
                  {k.name} <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
                </Link>
                {k.status === "soon" && <p className="mt-3 font-medium">Coming soon</p>}
              </div>
              <div className="flex justify-center lg:justify-end">
                <Scene idea={s} />
              </div>
            </div>
            <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between gap-3 md:left-12 md:right-12">
              <p className="text-sm font-medium">
                Example <span className="tabular-nums">{i + 1}</span> of {total}
              </p>
              <div className="flex gap-1.5">
                {(
                  [
                    ["Previous example", ChevronLeft, () => show(i - 1)],
                    [playing ? "Stop changing examples" : "Keep changing examples", playing ? Pause : Play, () => setPlaying(!playing)],
                    ["Next example", ChevronRight, () => show(i + 1)],
                  ] as const
                ).map(([label, Icon, go]) => (
                  <button key={label} type="button" onClick={go} aria-label={label} className={`grid h-11 w-11 place-items-center rounded-xl ${dark ? "bg-white/15" : "bg-ink/10"}`}>
                    <Icon className="h-5 w-5" aria-hidden />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
