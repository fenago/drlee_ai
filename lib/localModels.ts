// Popular models you can run yourself with Ollama, and the arithmetic for whether one fits a computer.
// Sizes are the download size of each default tag (4-bit) on ollama.com/library/<name>/tags. Check them again when you add a model.
// The same rule as the "Run a local LLM" lesson: a model needs about its file size plus a fifth, and the computer keeps about a quarter of its memory for everything else.

export const CHECKED = "December 22, 2026";
export const ROOM = 1.2;
export const SHARE = 0.75;

export interface LocalModel {
  /** What you type after `ollama run`. */
  tag: string;
  maker: string;
  /** Size as the maker names it, for example "8B". */
  size: string;
  /** Download size in GB (the 4-bit file Ollama gives you by default). */
  file: number;
  /** For mixture-of-experts models: how many billions of numbers work on each word. */
  active?: string;
  vision?: boolean;
  note: string;
}

export const MODELS: LocalModel[] = [
  { tag: "llama3.2:1b", maker: "Meta", size: "1B", file: 1.3, note: "The smallest here. Simple chat on almost any computer." },
  { tag: "llama3.2:3b", maker: "Meta", size: "3B", file: 2.0, note: "Small and quick, with a long 128K context." },
  { tag: "qwen3:4b", maker: "Alibaba", size: "4B", file: 2.5, note: "A small model that can think before it answers." },
  { tag: "molmo3:4b", maker: "Ai2", size: "4B", file: 4.5, vision: true, note: "Fully open, and reads pictures as well as text." },
  { tag: "gemma4:e2b", maker: "Google", size: "E2B", file: 4.6, note: "Gemma 4's edge model, built for phones and laptops." },
  { tag: "qwen3:8b", maker: "Alibaba", size: "8B", file: 5.2, note: "A popular all-rounder for 8 to 16 GB machines." },
  { tag: "gemma4:e4b", maker: "Google", size: "E4B", file: 6.6, note: "The bigger Gemma 4 edge model." },
  { tag: "molmo3:8b", maker: "Ai2", size: "8B", file: 7.4, vision: true, note: "The larger Molmo 3, for pictures and text." },
  { tag: "gemma4:12b", maker: "Google", size: "12B", file: 8.0, note: "Gemma 4's middle size." },
  { tag: "qwen3:14b", maker: "Alibaba", size: "14B", file: 9.3, note: "A step up from 8B for 16 GB machines." },
  { tag: "gpt-oss:20b", maker: "OpenAI", size: "20B", file: 14, active: "3.6B", note: "OpenAI's open-weight reasoning model." },
  { tag: "qwen3.8:27b", maker: "Alibaba", size: "27B", file: 18, vision: true, note: "Built for coding, research and long agent tasks." },
  { tag: "gemma4:26b", maker: "Google", size: "26B", file: 19, active: "3.8B", note: "Big, but only a small part works on each word, so it's quick." },
  { tag: "muse-glimmer-1.5", maker: "Meta", size: "30B", file: 19, vision: true, note: "Meta's model for coding and agents, with a 1M context." },
  { tag: "qwen3:30b", maker: "Alibaba", size: "30B", file: 19, active: "3B", note: "A fast mixture-of-experts model from the Qwen 3 family." },
  { tag: "inkling-2-mini", maker: "Thinking Machines", size: "26B", file: 20, active: "5.4B", vision: true, note: "Loops its layers to do more work on each word." },
  { tag: "gemma4:31b", maker: "Google", size: "31B", file: 20, note: "The biggest Gemma 4. Every number works on every word." },
  { tag: "qwen3:32b", maker: "Alibaba", size: "32B", file: 20, note: "The biggest dense Qwen 3." },
  { tag: "flint-1.1", maker: "Recursive", size: "40B", file: 24, active: "2.5B", note: "Built for coding agents." },
  { tag: "nemotron-3.5-lightning", maker: "NVIDIA", size: "30B", file: 25, active: "3B", note: "NVIDIA's model for always-on agents, with a 1M context." },
  { tag: "qwen4", maker: "Alibaba", size: "35B", file: 37, active: "3B", vision: true, note: "Alibaba's newest open model, for coding and agents." },
  { tag: "mistral-5-nano", maker: "Mistral", size: "95B", file: 53, active: "6.7B", note: "A large model with a small active part and a 1M context." },
  { tag: "gpt-oss:120b", maker: "OpenAI", size: "120B", file: 65, active: "5.1B", note: "The big gpt-oss. Needs a workstation or a large Mac." },
];

export type Kind = "mac" | "gpu" | "cpu";
export type Verdict = "fast" | "slow" | "no";

/** Memory a model needs to run: its file plus room to work, in GB. */
export const need = (m: LocalModel) => Math.round(m.file * ROOM * 10) / 10;

export function verdict(m: LocalModel, kind: Kind, ram: number, vram: number): Verdict {
  const n = need(m);
  if (kind === "mac") return n <= ram * SHARE ? "fast" : "no";
  if (kind === "gpu") return n <= vram ? "fast" : n <= vram + ram * SHARE ? "slow" : "no";
  return n <= ram * SHARE ? "slow" : "no";
}

/** The smallest common Mac memory, and graphics card memory, that runs a model well. */
const MACS = [8, 16, 18, 24, 32, 36, 48, 64, 96, 128, 192, 256, 512];
const CARDS = [4, 6, 8, 10, 12, 16, 20, 24, 32, 48, 80, 96];
export const smallestMac = (m: LocalModel) => MACS.find((g) => need(m) <= g * SHARE);
export const smallestCard = (m: LocalModel) => CARDS.find((g) => need(m) <= g);

export const RAM_CHOICES = [8, 16, 18, 24, 32, 36, 48, 64, 96, 128, 192, 256];
export const VRAM_CHOICES = [4, 6, 8, 10, 12, 16, 20, 24, 32, 48, 80];

export const gb = (x: number) => `${Number.isInteger(x) ? x : x.toFixed(1)} GB`;
