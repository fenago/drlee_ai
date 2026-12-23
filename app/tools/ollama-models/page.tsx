import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import FitChecker from "@/components/tools/FitChecker";
import { CHECKED, MODELS, gb, need, smallestCard, smallestMac } from "@/lib/localModels";

// A free tool aimed at the searches "ollama models" and "best local llm": pick your computer, see which models fit.
const title = "Which Ollama models will run on your computer? A free memory checker | DrLee.ai";
const description = "Pick your Mac or PC and its memory, and see which local LLMs run well, which run slowly, and which won't fit: Gemma 4, Qwen 4, gpt-oss, Llama and more. Free, nothing to install.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/ollama-models" },
  openGraph: { title, description, url: "/tools/ollama-models", images: [{ url: "/learn-pages/run-an-llm-locally/share.png", width: 1200, height: 630 }] },
};

const FAQ: [string, string][] = [
  ["How much memory do I need to run an LLM?",
    "About the model's download size plus a fifth for the work it does while it answers. A 5 GB model needs about 6 GB free. Your computer also needs some memory for everything else, so keep about a quarter of it spare. Long chats and long documents need more on top."],
  ["Can I run an LLM without a graphics card?",
    "Yes. Ollama runs models on the processor and normal memory when there is no graphics card. It works, but answers come out more slowly, often a few words a second. Small models and mixture-of-experts models, which use only a small part of themselves for each word, are the most usable this way."],
  ["Why is a Mac good for local AI?",
    "On Apple silicon Macs, the processor and graphics share one pool of memory, so a Mac with 32 GB can give most of it to a model. A PC graphics card usually has 8 to 24 GB of its own, and anything bigger has to spill into slower memory."],
  ["Gemma 4 26B only uses 3.8B numbers per word. Why does it need 19 GB?",
    "It is a mixture-of-experts model: each word only goes through a small part of it, which makes it fast, but every part has to sit in memory, ready to be picked. So it needs memory for all 26 billion numbers and runs at the speed of a much smaller model."],
  ["Are these numbers exact?",
    `No. They are estimates from each model's download size on Ollama, checked on ${CHECKED}, using the default 4-bit files. The real figure depends on how long your chats are and what else is running. If a model is close to the line, try the next size down.`],
];

export default function OllamaModelsPage() {
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", name: "Which Ollama models will run on your computer?", url: "https://drlee.ai/tools/ollama-models", applicationCategory: "UtilityApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description },
      { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[900px] px-5">
            <p className="font-semibold uppercase tracking-wide text-[#f28c28]">Free tool</p>
            <h1 className="display mt-3 text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)]">Which Ollama models will run on your computer?</h1>
            <p className="mt-5 max-w-[52ch] text-xl text-white/85">Pick your computer and its memory. See which of {MODELS.length} popular local models run well, which run slowly, and which won&apos;t fit, with the command to start each one.</p>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 py-12">
          <FitChecker />
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <h2 className="display text-3xl">Every model, and the smallest computer that runs it well</h2>
          <p className="mt-3 text-mute">Download sizes are the default 4-bit files on Ollama, checked on {CHECKED}. Memory needed is an estimate: the file plus a fifth.</p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-card">
            <table className="w-full min-w-[640px] text-left">
              <thead className="text-sm text-mute">
                <tr className="border-b border-line">
                  <th className="p-3">Model</th><th className="p-3">Maker</th><th className="p-3">Download</th><th className="p-3">Memory needed</th><th className="p-3">Mac</th><th className="p-3">Graphics card</th>
                </tr>
              </thead>
              <tbody>
                {MODELS.map((m) => {
                  const mac = smallestMac(m), card = smallestCard(m);
                  return (
                    <tr key={m.tag} className="border-b border-line last:border-0">
                      <td className="p-3 font-mono text-sm">{m.tag}</td>
                      <td className="p-3">{m.maker}</td>
                      <td className="p-3 tabular-nums">{gb(m.file)}</td>
                      <td className="p-3 tabular-nums">{gb(need(m))}</td>
                      <td className="p-3 tabular-nums">{mac ? `${mac} GB` : "Bigger than any Mac"}</td>
                      <td className="p-3 tabular-nums">{card ? `${card} GB` : "More than one card"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="display text-2xl">Why the sum works</h2>
            <p className="mt-3 text-lg">A model is billions of numbers. Each number takes about half a byte in the 4-bit files Ollama gives you, so billions of numbers × half a byte gives gigabytes. The free lesson walks through it with live visuals, then starts your first private chat.</p>
            <Link href="/learn/run-an-llm-locally" className="btn-iris mt-5">Take the free lesson: run a local LLM</Link>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-16">
          <h2 className="display text-3xl">Questions people ask</h2>
          <div className="mt-6 grid gap-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="rounded-2xl border border-line bg-card p-5">
                <summary className="cursor-pointer text-lg font-semibold">{q}</summary>
                <p className="mt-3 text-lg">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
