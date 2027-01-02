"use client";

import { useEffect, type ReactNode } from "react";

// Five further research ideas, each starting from a different symmetry, with a literature check on each.
// Checked on 1 January 2027. A paper marked "summary only" was read from its abstract, not in full.

type Src = { cite: string; url: string; said: string; summaryOnly?: true };
type Idea = {
  n: number;
  name: string;
  verdict: string;
  level: 0 | 1 | 2; // 0 = others already did it, 1 = partly open, 2 = open as far as this search found
  plain: string;
  symmetry: string;
  constant: string;
  known: Src[];
  open: string;
  test: string;
  use: string;
};

const IDEAS: Idea[] = [
  {
    n: 1,
    name: "A fingerprint of how a model was trained",
    verdict: "Open, as far as this search found",
    level: 2,
    plain: "Every way of training an AI model breaks a different set of balance rules, by a different amount. Read that pattern backwards and the model's own numbers tell you how it was trained.",
    symmetry: "All of them at once: query and key rescaling, the softmax shift, rotations. Each one comes with its own quantity that should stay constant.",
    constant: "Under plain learning, every one of those quantities holds. Adam breaks some. Small number formats break others. So the list of what broke, and by how much, is different for each training recipe.",
    known: [
      { cite: "Eilertsen and others (2020)", url: "https://doi.org/10.3233/FAIA200209", said: "A second AI model, trained on 16,000 example networks, can guess facts about how a network was trained from its weights alone.", summaryOnly: true },
      { cite: "Habani, Refael and Lindenbaum (2026)", url: "https://arxiv.org/abs/2610.18294", said: "Different training methods leave different traces of the training data in the finished model.", summaryOnly: true },
      { cite: "Tran and others (2026)", url: "https://arxiv.org/abs/2606.17816", said: "For today's model designs, the error in each balance rule grows with the step size in a predictable way. Their tests use plain learning. The part I read never tests Adam, and never uses the error to tell training recipes apart." },
    ],
    open: "Nobody in this search builds the fingerprint from the broken rules themselves. The existing way needs thousands of example models to learn from. This way should need none, because the math says in advance which recipe breaks which rule. That is the claim to test.",
    test: "Train one small model six ways: plain learning and Adam, each in 32-bit, fp16 and bf16. Measure every balance rule in each. Then see if the recipe can be named blind from the numbers. Pythia is a ready-made check, because its 1B model used a different number format from the rest.",
    use: "Auditing: check a claim about how a model was trained without seeing the training. Spotting a copied or quietly retrained model. It would also answer H3 in my paper plan.",
  },
  {
    n: 2,
    name: "What a living system ignores shows what it protects",
    verdict: "Partly open: two known halves nobody has joined",
    level: 1,
    plain: "Bacteria respond the same way whether a food signal goes from 1 to 2 or from 2 to 4. They ignore the amount and respond to the ratio. That is a symmetry. The idea: whatever a system ignores points to the thing it is working to keep steady, and the work it spends is the measure of what is at stake.",
    symmetry: "Multiply every input by the same number and the response doesn't change.",
    constant: "The system's inner activity returns to the same level after every change. Unlike a law of physics, this is not free. The cell pays to hold it.",
    known: [
      { cite: "Shoval and others (2010)", url: "https://doi.org/10.1073/pnas.1002352107", said: "Proved that responding only to ratios is exactly what makes a search independent of how strong the signal is. They did not look at what it costs." },
      { cite: "Lan and others (2012)", url: "https://doi.org/10.1038/nphys2276", said: "Showed that holding the steady state takes a constant supply of energy, and that more energy buys faster or more exact recovery. Tested in living E. coli: starved cells recovered about three times more slowly. They did not connect it to symmetry." },
    ],
    open: "The two papers don't mention each other's half. Nobody in this search uses the pair as one method: find what a system ignores, then measure what it pays to hold the matching quantity. And nobody has tried it on an AI agent.",
    test: "Build a simple model of the bacterial sensor and confirm both published results in it. Then give an AI agent a value it must keep on target, find what it learns to ignore, and measure the work it spends.",
    use: "A way to measure stakes in cells and in AI with one ruler. This is the strongest route into basal cognition, and it supports H4 in my paper plan. Note that Lan and others already measured the cost side in bacteria, so H4 must credit them.",
  },
  {
    n: 3,
    name: "Why single neurons become readable",
    verdict: "Partly open: the cause is known, the prediction is not",
    level: 1,
    plain: "In theory, no single number inside an AI model should mean anything on its own, because the model's inner workspace can be rotated without changing any answer. In real models some single numbers do stand out. The idea: the rotation quantity that Adam breaks should predict where.",
    symmetry: "Rotate the model's inner workspace, rotate everything that reads from it and writes to it, and no answer changes.",
    constant: "A rotation quantity, the same kind of thing as the spin of a wheel. Plain learning keeps it. Adam adjusts one number at a time, so it does not.",
    known: [
      { cite: "Elhage, Lasenby and Olah, Anthropic (2023)", url: "https://transformer-circuits.pub/2023/privileged-basis/index.html", said: "Found the stand-out numbers, ruled out two other causes, and named Adam as the likely cause without proving it. They did not predict which numbers stand out." },
      { cite: "Singh (2026)", url: "https://arxiv.org/abs/2608.05136", said: "Showed Adam gives a different result after a rotation that the model itself can't see. Two copies that should stay identical split at the first step. Plain learning keeps them together." },
      { cite: "Silverstein, Kunin and Shyam (2026)", url: "https://arxiv.org/abs/2601.22257", said: "Worked out the rotation quantities in attention using Noether's theorem, and used them to fix a different training method." },
      { cite: "Zhang, Maes and others (2025)", url: "https://arxiv.org/abs/2410.19964", said: "Adam trains worse when the model's numbers are randomly rotated, so it depends on how the numbers are laid out.", summaryOnly: true },
    ],
    open: "That Adam is the cause, and that rotation symmetry gives a constant quantity, are both published. Not found in this search: using how much that quantity moved to predict which numbers become readable, and where in the model.",
    test: "Train a small model twice, once with plain learning and once with Adam. Track the rotation quantity in every attention head. Check whether the heads where it moved most are the heads with stand-out numbers.",
    use: "People who study the inside of AI models rely on readable numbers. Knowing where they will appear, and why, would tell them where to look.",
  },
  {
    n: 4,
    name: "The balance rule in fine-tuning adapters",
    verdict: "Mostly done by others: one narrow angle left",
    level: 0,
    plain: "Most people customize an AI model by training a small add-on called a LoRA adapter. It is two small tables of numbers multiplied together. Stretch one and shrink the other to match, and nothing changes. So there should be a balance rule, as in Worked example 1.",
    symmetry: "Stretch one table and shrink the other by the same amount. The adapter does exactly the same job.",
    constant: "The size balance between the two tables.",
    known: [
      { cite: "Castin, Nadjahi, Ablin and Peyré (2026)", url: "https://arxiv.org/abs/2605.31484", said: "Proved that balanced adapters are the best-behaved ones and built a method that rebalances after every step. It beats the standard method by small margins, not in every test." },
      { cite: "Li, Sha, Yang and Shi (2026)", url: "https://arxiv.org/abs/2610.12728", said: "Wrote down the exact constant quantity for adapters and called it a Noether charge. They say plainly that Adam is not covered." },
      { cite: "Singh (2026)", url: "https://arxiv.org/abs/2608.05136", said: "Showed Adam breaks the adapter's symmetry from the first step." },
      { cite: "Yen and others, Google (2025)", url: "https://arxiv.org/abs/2410.20625", said: "Built a training method for adapters that gives the same result however the two tables are scaled.", summaryOnly: true },
    ],
    open: "The main idea is taken. What the papers I read in full do not cover: whether the do-nothing directions of an adapter grow under Adam in 16-bit numbers, the way Pythia's key bias did in Worked examples 3 and 6.",
    test: "Train one small adapter with Adam in 32-bit and in 16-bit. Measure how far its do-nothing directions moved in each.",
    use: "If they do grow, the free fix from Worked example 6 would apply to the adapters people ship every day. Treat this as an extension of H5, not a paper of its own.",
  },
  {
    n: 5,
    name: "Lining up two models before merging them",
    verdict: "Already done by others",
    level: 0,
    plain: "Two models can compute the same thing while their inner numbers are arranged differently. Averaging them as they are gives a broken model. The idea was to use the constant quantities to line them up first.",
    symmetry: "The same stretches and rotations as in the other ideas.",
    constant: "The balance and rotation quantities say where along each symmetry a model sits.",
    known: [
      { cite: "Zhang, Zheng, Chen and Li (2025)", url: "https://arxiv.org/abs/2502.00264", said: "Line up two models using the rotation symmetry of attention, with an exact formula, then also match the query and key sizes. Merging improved in most of their tests." },
      { cite: "da Silva, Adnan, Dangel and Oore (2026)", url: "https://arxiv.org/abs/2604.27155", said: "Treat all models that compute the same thing as one point and average there. It covers adapters too, and gave a small gain over the best earlier method." },
    ],
    open: "Only a small variation is left: neither paper uses the balanced position as the fixed place to line models up. That is a shortcut to test inside someone else's method, not a new idea.",
    test: "Not worth running first. If idea 4 is tested, rebalancing two adapters and averaging them is a cheap extra check.",
    use: "Low. I would drop this one.",
  },
];

const tone = ["text-mute", "text-rosa", "text-accent"] as const;
const label = ["Taken", "Partly open", "Open"] as const;

/** Three boxes that fill up the more open an idea is, so the ranking reads at a glance. */
function Meter({ level }: { level: 0 | 1 | 2 }) {
  return (
    <span aria-hidden className="flex flex-none gap-1">
      {[0, 1, 2].map((i) => (
        <span key={i} className={`h-3 w-6 rounded-sm border border-line ${i <= level ? (level === 2 ? "bg-accent" : level === 1 ? "bg-rosa" : "bg-mute") : ""}`} />
      ))}
    </span>
  );
}

const Row = ({ k, children }: { k: string; children: ReactNode }) => (
  <>
    <dt className="font-semibold text-mute">{k}</dt>
    <dd className="min-w-0">{children}</dd>
  </>
);

export default function Ideas() {
  useEffect(() => {
    // A link such as "#ideas-4" opens that idea, even if it starts closed.
    const read = () => {
      const el = document.getElementById(window.location.hash.slice(1));
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        el.scrollIntoView();
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return (
    <>
      <p className="max-w-[66ch] text-lg">
        Everything else in this Lab grew from one idea: the balance between queries and keys. These are five more, each starting from a different change that makes no difference. Before keeping any of them I checked what other researchers
        have already published, because an idea that is already done is not worth a paper.
      </p>
      <div className="mt-6 rounded-2xl border-2 border-accent/50 p-5">
        <p className="text-lg font-semibold text-accent">Where each idea stands</p>
        <ul className="mt-3 space-y-3 text-lg">
          {IDEAS.map((d) => (
            <li key={d.n} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Meter level={d.level} />
              <a href={`#ideas-${d.n}`} className="font-semibold underline underline-offset-4">{d.n}. {d.name}</a>
              <span className={`font-semibold ${tone[d.level]}`}>{label[d.level]}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-[66ch] text-lg"><strong>What to notice.</strong> More filled boxes means more room left for new work. Ideas 1 and 2 are the ones to pursue. Ideas 4 and 5 are mostly done by others.</p>
      </div>
      <p className="mt-4 max-w-[66ch] text-base text-mute">
        Checked on 1 January 2027. This was a search of the published papers, not a full review, so &quot;open&quot; means I found nobody who has done it, not that nobody has. Papers marked &quot;summary only&quot; I read from
        their summary, not in full. None of these ideas has been tested yet.
      </p>
      {IDEAS.map((d) => (
        <details key={d.n} id={`ideas-${d.n}`} open={d.level > 0} className="group mt-6 min-w-0 scroll-mt-40 rounded-3xl border border-line bg-card">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-start justify-between gap-3 p-5 md:px-8 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">
              <span className={`block text-base font-semibold ${tone[d.level]}`}>Status: {d.verdict}</span>
              <span className="display mt-1 block text-2xl md:text-3xl">{d.n}. {d.name}</span>
            </span>
            <span aria-hidden className="mt-2 text-mute transition-transform group-open:rotate-180">▾</span>
          </summary>
          <div className="px-5 pb-6 md:px-8">
            <p className="text-lg">{d.plain}</p>
            <dl className="mt-5 grid gap-x-6 gap-y-3 text-lg md:grid-cols-[13em_minmax(0,1fr)]">
              <Row k="The change that makes no difference">{d.symmetry}</Row>
              <Row k="What should stay constant">{d.constant}</Row>
              <Row k="What others have already shown">
                <ul className="space-y-3">
                  {d.known.map((s) => (
                    <li key={s.cite}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline underline-offset-4">{s.cite}</a>
                      {s.summaryOnly ? <span className="text-mute"> (summary only)</span> : null}
                      <span className="block">{s.said}</span>
                    </li>
                  ))}
                </ul>
              </Row>
              <Row k="What is still open">{d.open}</Row>
              <Row k="A first test">{d.test}</Row>
              <Row k="What it could be used for">{d.use}</Row>
            </dl>
          </div>
        </details>
      ))}
    </>
  );
}
