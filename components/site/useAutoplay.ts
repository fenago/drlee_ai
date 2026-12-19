import { useEffect, useRef, useState } from "react";

/**
 * Walks through `count` steps by itself while it's on screen, then starts over.
 * Picking a step holds it there for a while. Stays put for people who asked their computer for less motion.
 */
export function useAutoplay<T extends HTMLElement>(count: number, beats: number[], hold = 12000) {
  const box = useRef<T>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(false);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      setStep(beats.length - 1);
    }
    const o = new IntersectionObserver((all) => setSeen(all[all.length - 1].isIntersecting), { threshold: 0.25 });
    o.observe(box.current!);
    return () => o.disconnect();
  }, [beats]);

  useEffect(() => {
    if (!playing || !seen) return;
    const t = setTimeout(() => {
      setPicked(false);
      setStep((step + 1) % count);
    }, picked ? hold : beats[step % beats.length]);
    return () => clearTimeout(t);
  }, [step, playing, seen, picked, count, beats, hold]);

  return {
    box,
    step,
    playing,
    toggle: () => setPlaying(!playing),
    pick: (n: number) => {
      setPicked(true);
      setStep(n);
    },
  };
}
