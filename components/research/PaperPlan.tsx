import type { ReactNode } from "react";
import { A, B, C, Eq, Eta } from "./MathBits";

// The foundation of a paper: what it claims, what it tests, how the work got here, and what it builds on.
// Kept plain enough for a first-year college student. Numbers match the Lab's runs.

const H = ({ children }: { children: ReactNode }) => <h2 className="display mt-12 text-2xl md:text-3xl">{children}</h2>;
const P = ({ children }: { children: ReactNode }) => <p className="mt-3 max-w-[70ch] text-lg">{children}</p>;

const genesis: [string, string][] = [
  ["Start with a question", "Noether's theorem has predicted new physics for a century. Can the same lens predict what else must be true when something new shows up in AI? We chose AI first because anyone can run the experiments on an ordinary computer."],
  ["Pick a symmetry every transformer has", "Scaling the query up and the key down by the same amount leaves every attention score unchanged. It's in every attention head of every transformer, so a law built on it applies everywhere."],
  ["Work out the law", "Noether says the balance |query|² − |key|² is kept by ideal learning. Working the algebra for real learning gave the exact leak per step (η² times the difference of the squared pushes), how weight decay drains it, and that Adam obeys no such law."],
  ["Test it where you control everything", "A small attention model trained on Shakespeare. The per-step law matched to rounding error, smaller steps leaked less, and weight decay drained the balance exactly on schedule."],
  ["Test it in a real model", "Pythia, a family of language models trained in public with saved snapshots. The symmetry holds there to rounding error, and the per-step law held in all 24 heads to about 1 part in 3 million."],
  ["See what real training did", "Under Adam, every head of Pythia 14M lost its balance. It started even and ended with the key side about 8 times bigger, counting its bias."],
  ["Check the literature, and replicate", "A paper from October 2026 had already measured this drift in Pythia. I reproduced its headline number, 1.864 against its 1.86 (weights only, where the query side is the larger). That shows the measurements are right and marks which part is already known."],
  ["Write predictions before looking", "Five predictions were written down before the data they were tested on was downloaded or run. Two held, one held partly and two failed. The failures showed that the direction of the drift isn't a law."],
  ["Follow the surprise", "The key side grew mainly through a part of its bias that attention can't use. Its true push is zero, so learning can't explain the growth. Testing Adam in a small model, it moved that direction about a million times more than plain learning did."],
  ["Check the literature again", "A June 2026 paper shows Adam drifts along directions the model can't see, in general. Not yet shown: that this is what grew the key bias in real pretrained models, or that the size of the drift depends on rounding precision. That narrower question became the open lead."],
  ["Step back to the bigger question", "Physics keeps some quantities for free. Living things pay to keep theirs. That contrast became the stakes hypothesis, which links this work to basal cognition."],
];

// Which worked examples are the evidence for each hypothesis.
const examplesFor: Record<string, number[]> = { H1: [1, 2], H2: [3, 4], H3: [], H4: [5], H5: [6] };

const hypotheses: [string, string, string, string][] = [
  ["H1", "The math really works inside a real AI model: the balance moves exactly as much as the formula says, and no more.", "Supported", "It does. In the Pythia 14M language model, the formula matched the measurement to about 1 part in 3 million in all 24 places tested."],
  ["H2", "Adam blows up rounding noise in parts of the model that can't affect its answers, and that is what made one part of Pythia grow so large.", "Partly supported", "Shown in a small model: that part moved about a million times more under Adam than under plain learning, and far less when the computer kept more digits. Not yet shown in a full-size training run."],
  ["H3", "Something in how a model is trained decides whether its balance breaks.", "Open", "The balance broke in four sizes of Pythia and stayed close to even in Pythia 1B and GPT-2. One known difference: Pythia 1B stored its numbers in a different format (bf16) from the smaller ones (fp16)."],
  ["H4", "Stakes can be measured: they are the work a system must keep doing to hold something steady that nothing holds steady for it.", "Proposed", "A simple model only so far (Worked example 5). In biology the cost is already measured: bacteria spend energy to hold their steady state (Lan and others, 2012). The real test is an AI agent that has to work to keep one of its own values on target."],
  ["H5", "A part of a model that can't change its answers in exact math can still break it on a real computer, and deleting it is a free fix.", "Partly supported", "In four released Pythia models, deleting the invisible part of the key bias changed nothing in high precision, turned fp16 from broken to working in all four, and cut the bf16 error about 70 to 90 times in two of them (Worked example 6). Not yet repeated on a GPU or on other model families."],
];

const next: [string, string][] = [
  ["Retrain Pythia 14M three ways", "Same data and seed in 32-bit, fp16, bf16, and fp16 with a larger Adam epsilon. If H2 is right, the invisible key bias grows least in 32-bit and with the larger epsilon. Comparing fp16 with bf16 tests the one documented difference between Pythia 1B and the rest. This fits on one cloud GPU."],
  ["Remove the key bias", "Train with the invisible part of the key bias deleted. If it only ever carried noise, the loss curve should not change."],
  ["Explain Pythia 1B", "Its one documented difference is the number format: bf16 where the others used fp16. Test that first, then compare the rest of the recipe line by line."],
  ["Build the first agent with stakes", "A small agent that must spend effort to keep an internal value near a setpoint while doing a task, compared with the same agent whose value is held for free. Measure what changes in what it learns and how it acts."],
];

export default function PaperPlan() {
  return (
    <div className="max-w-[860px]">
      <p className="text-base text-mute">Working draft: the foundation for a paper. Every number here comes from the runs in this Lab.</p>
      <h2 className="display mt-3 text-3xl md:text-4xl">Broken balances: Noether&apos;s theorem as a tool for finding what AI training does when nothing is watching</h2>

      <H>The main idea</H>
      <P>
        Some changes make no difference. Turn a square a quarter turn and it looks the same. Scientists call a change like that a <strong>symmetry</strong>. Over a hundred years ago, Emmy Noether proved that every symmetry comes with
        something that can never change, like a bank balance nobody can touch.
      </P>
      <P>
        An AI model has symmetries too: changes to its inner numbers that leave its answers exactly the same. So each one should come with a balance that stays put while the model learns. This research measures those balances in real AI
        models. <strong>When a balance moves, something other than learning moved it.</strong> That makes the balance a kind of alarm. Pointed at a real language model, the alarm went off: part of the model had grown huge, and learning
        can&apos;t explain why.
      </P>
      <P>
        The same idea reaches past AI. Physics keeps some things steady for free. A living cell has to work every second to keep itself steady, and if it stops, it dies. The paper proposes that this work is a way to measure{" "}
        <strong>stakes</strong>: what a system has to lose. Today&apos;s AI has nothing to lose, and that may be what it&apos;s missing.
      </P>

      <H>Words you need</H>
      <ul className="mt-3 max-w-[70ch] list-disc space-y-2 pl-6 text-lg">
        <li><strong>Weights.</strong> The millions of numbers inside an AI model. Learning means nudging them a little at a time.</li>
        <li><strong>Query and key.</strong> Two sets of weights that work as a pair. Together they decide how much each word pays attention to each other word.</li>
        <li><strong>The balance.</strong> The size of the query weights minus the size of the key weights. Noether&apos;s theorem says perfect learning never changes it.</li>
        <li><strong>Adam.</strong> The recipe almost every AI model uses to decide how big each nudge is. It is fast, but it doesn&apos;t respect the balance.</li>
        <li><strong>Pythia.</strong> A family of AI language models, the same kind of thing as ChatGPT but much smaller. A nonprofit lab called EleutherAI built them for researchers and saved a copy at many points during training, so anyone can see how the inside changed as the model learned. &ldquo;Pythia 14M&rdquo; has about 14 million weights.</li>
        <li><strong>GPT-2.</strong> An early language model from OpenAI (2019), small enough to study on an ordinary computer.</li>
        <li><strong>Rounding noise.</strong> Computers keep only so many digits, so every answer is off by a tiny amount. Usually that doesn&apos;t matter. Sometimes it adds up.</li>
      </ul>

      <H>What is being tested</H>
      <div className="mt-4 space-y-3">
        {hypotheses.map(([id, claim, status, evidence]) => (
          <div key={id} className="grid gap-2 rounded-2xl border border-line bg-card p-4 md:grid-cols-[3em_minmax(0,1fr)_9em]">
            <span className="display text-xl">{id}</span>
            <div>
              <p className="text-lg font-semibold">{claim}</p>
              <p className="mt-1 text-base">{evidence}</p>
              <p className="mt-2 text-base">
                <strong>Where to see it: </strong>
                {examplesFor[id].length === 0 ? (
                  <>no worked example yet. The measurements are in the <a href="#lab" className="font-semibold text-accent underline underline-offset-4">Lab view</a>, under &quot;The same measurement in real language models&quot;.</>
                ) : (
                  examplesFor[id].map((n, i) => (
                    <span key={n}>{i > 0 ? " and " : ""}<a href={`#examples-${n}`} className="font-semibold text-accent underline underline-offset-4">Worked example {n}</a></span>
                  ))
                )}
              </p>
            </div>
            <span className={`text-base font-semibold md:text-right ${status === "Supported" ? "text-accent" : status === "Open" || status === "Proposed" ? "text-mute" : "text-rosa"}`}>{status}</span>
          </div>
        ))}
      </div>

      <H>The symmetries</H>
      <P>Three ideas carry the work. The first two are changes the model can&apos;t notice, and each comes with something perfect learning keeps. The third is the opposite case.</P>
      <ul className="mt-3 max-w-[70ch] list-disc space-y-3 pl-6 text-lg">
        <li>
          <strong>Rescaling.</strong> Multiply the query weights by any number and divide the key weights by it. The model&apos;s answers don&apos;t change. What&apos;s kept, the balance: <C /> = |<A>W<sub>q</sub></A>|² − |<B>W<sub>k</sub></B>|².
        </li>
        <li>
          <strong>Shift.</strong> Add the same number to every attention score in a row, like giving every student 5 bonus points: the ranking doesn&apos;t change. So any part of the model that only moves all the scores together can&apos;t affect the answer, and learning never pushes it. One such part is hidden in the key, and it&apos;s the part that grew.
        </li>
        <li>
          <strong>Kept at a cost (the opposite case).</strong> Something no symmetry protects, so the system has to work to hold it, the way your body works to stay at 98.6°F. This is where basal cognition comes in: the study of how even single cells act to keep themselves on target.
        </li>
      </ul>
      <P>The formula behind the first idea, for one plain learning step of size <Eta />. A &ldquo;push&rdquo; is how hard learning is nudging that set of weights:</P>
      <Eq say="The step size is squared, so small steps move the balance only a tiny bit. With endlessly small steps it would not move at all.">
        change in <C /> = <Eta>η</Eta>² × ( |push on <A>query</A>|² − |push on <B>key</B>|² )
      </Eq>

      <H>How we got here</H>
      <P>The paper&apos;s method is the path the work took, in this order.</P>
      <ol className="mt-4 space-y-4">
        {genesis.map(([t, d], i) => (
          <li key={t} className="grid grid-cols-[2.5em_minmax(0,1fr)] gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-base font-semibold text-paper">{i + 1}</span>
            <div>
              <p className="display text-lg">{t}</p>
              <p className="mt-1 text-lg">{d}</p>
            </div>
          </li>
        ))}
      </ol>

      <H>Building on Google&apos;s research</H>
      <P>Two Google DeepMind papers studied the exact part of the transformer this work measures, from the engineering side. This research adds the symmetry lens to their findings and makes predictions they did not.</P>
      <div className="mt-4 space-y-4">
        <div className="rounded-2xl border border-line bg-card p-5">
          <a href="https://arxiv.org/abs/2309.14322" target="_blank" rel="noopener noreferrer" className="display text-lg text-accent underline underline-offset-4">Wortsman, Liu, Xiao and others (Google DeepMind), Small-scale proxies for large-scale Transformer training instabilities (2023)</a>
          <p className="mt-2 text-lg"><strong>What they found.</strong> Large models fail when attention scores blow up, and the blow-up comes from the query and key weights growing in size, not from them lining up better. Normalizing the queries and keys (qk-layernorm) fixes it. They also found that gradients shrink toward Adam&apos;s epsilon as models grow, which makes updates too small.</p>
          <p className="mt-2 text-lg"><strong>What this research adds.</strong> The Noether lens says the query-minus-key balance is exactly what Adam leaves unprotected, so it predicts which weights are free to grow and by how much per step. It also explains their fix: qk-layernorm swaps one symmetry for two, so each side&apos;s size is kept on its own under ideal learning. That part is a known result applied here (normalization makes a weight&apos;s scale invisible, as shown by van Laarhoven 2017 and Zhang and others 2026), not a new finding. What is still open is measuring how much logit growth moves into the layer-norm gains instead.</p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-5">
          <a href="https://arxiv.org/abs/2407.05872" target="_blank" rel="noopener noreferrer" className="display text-lg text-accent underline underline-offset-4">Everett, Xiao, Wortsman and others (Google DeepMind), Scaling Exponents Across Parameterizations and Optimizers (2024)</a>
          <p className="mt-2 text-lg"><strong>What they found.</strong> Adam&apos;s epsilon, the tiny number added to avoid dividing by zero, matters at scale. They proposed Adam-atan2, which removes epsilon and makes Adam scale-invariant.</p>
          <p className="mt-2 text-lg" id="atan2-result"><strong>What this research adds.</strong> Along a direction the loss can&apos;t see, epsilon is the only thing that limits how far noise moves the weights. Remove it and the limit is gone. So the lens predicts that Adam-atan2 drifts along invisible directions at least as much as Adam, probably more. Worked example 4 tests it. The prediction held: in 64-bit arithmetic, Adam-atan2 drifted about 10 billion times more than Adam.</p>
        </div>
      </div>

      <H>What comes next</H>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {next.map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-line bg-card p-5">
            <p className="display text-lg">{t}</p>
            <p className="mt-2 text-lg">{d}</p>
          </div>
        ))}
      </div>

      <H>Limits to be honest about</H>
      <ul className="mt-3 max-w-[70ch] list-disc space-y-2 pl-6 text-lg">
        <li>The controlled experiments use small models and few random seeds.</li>
        <li>That rounding noise grew Pythia&apos;s key bias is a hypothesis: Pythia&apos;s own training run hasn&apos;t been repeated.</li>
        <li>The stakes model is a toy, not a result.</li>
        <li>A full literature check (January 2027) found the mechanism already published: Adam drifts along symmetry directions (Shirodkar 2026), epsilon is the brake on tiny one-sided gradients (Han and others 2026), and adaptive optimizers amplify rounding residuals along null directions (Sun and Wang 2026). None tests Adam-atan2, which is what this work adds.</li>
        <li>A second check (1 January 2027) found two more papers to credit. Singh (2026) shows Adam gives different results after a rotation of the queries and keys that the model can&apos;t see, in small models. This work studies a different change (stretching, not rotating), in released models, and adds the key bias and number formats. Lan and others (2012) measured the energy bacteria spend to hold a steady state, so the cost side of H4 is established in biology. What H4 adds is treating that cost as a measure of stakes and testing it in AI.</li>
      </ul>
    </div>
  );
}
