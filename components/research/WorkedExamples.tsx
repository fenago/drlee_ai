"use client";

import { useState, type ReactNode, useEffect } from "react";
import { A, B, C, ColorKey, Eq, Eta, Ga, Gb } from "./MathBits";
import ExampleVisuals from "./ExampleVisuals";

// Every number below was computed before it was written here; the small-model and Pythia numbers
// come from the same runs as the rest of the Lab.

type Example = {
  id: string;
  title: string;
  paper: { cite: string; url: string; said: string };
  status: [string, "done" | "lead" | "open"];
  why: string;
  terms: [string, string][];
  noether: [string, string, string];
  tests: [string, string]; // the hypothesis in the paper plan, and what this example adds to it
  value: { uses: [string, string][]; future: string; first: string }; // what it could be used for if it holds up, and what must be shown first
  question: string;
  symmetry: ReactNode;
  testing: string;
  body: ReactNode;
  result: ReactNode;
  takeaway: string;
};

const Step = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
  <div className="mt-6">
    <p className="display text-lg">
      <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-ink text-sm text-paper">{n}</span>
      {title}
    </p>
    <div className="mt-2 max-w-[70ch] text-lg">{children}</div>
  </div>
);

/** A section that opens and closes when its heading is pressed. */
const Acc = ({ title, open, accent, children }: { title: string; open?: boolean; accent?: boolean; children: ReactNode }) => (
  <details open={open} className={`group mt-4 min-w-0 rounded-2xl border ${accent ? "border-2 border-accent/50" : "border-line"}`}>
    <summary className={`flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden ${accent ? "text-accent" : ""}`}>
      <span>{title}</span>
      <span aria-hidden className="text-mute transition-transform group-open:rotate-180">▾</span>
    </summary>
    <div className="px-5 pb-5">{children}</div>
  </details>
);

// The hypotheses in the paper plan, in short form, so each example can say which one it tests.
const HYP: Record<string, string> = {
  H1: "the math really works inside a real AI model",
  H2: "Adam blows up rounding noise in parts of a model that can't affect its answers",
  H4: "stakes can be measured",
  H5: "a part that can't change a model's answers can still break it on a real computer",
};

const EXAMPLES: Example[] = [
  {
    id: "balance",
    value: {"uses": [["A smoke detector for training", "If the rule is exact, the balance can only move by the amount the formula allows. Any extra movement means something is wrong: a bug, a bad setting, or numbers stored too small. The check costs almost nothing, so it could run during every training job."], ["A way to test AI software", "New training code could be checked against the rule the way an accountant checks that the books add up. If the books don't balance, the code has a mistake."], ["A first lesson", "Two numbers are enough to see a deep idea from physics at work inside AI. That makes it something a student can hold in their head."]], "future": "Today people mostly learn how an AI model trains by trying things and watching. A rule like this says in advance what training can and can't change. That is the difference between a craft and a science.", "first": "The rule is proven on paper and confirmed here on a toy. Example 2 is the test in a real model."},
    tests: ["H1", "It sets up the formula on the smallest network there is. Example 2 then checks it in a real AI model."],
    terms: [["Weights", "The numbers inside an AI model. Learning means nudging them a little at a time."], ["Push", "How hard, and in which direction, learning wants to nudge a weight. Researchers call it the gradient."], ["Step size", "How big each nudge is. Written η (the Greek letter eta)."], ["The balance", "The size of one set of weights minus the size of its partner. Noether's theorem says perfect learning never changes it."]],
    noether: ["So the difference between the two weights' squares, a² − b², should never change while the network learns. That difference is the balance.", "It holds. The balance moved only by the tiny amount the formula predicts for real learning, which moves in small jumps.", "This is Noether's theorem at its smallest: one change that makes no difference, one thing kept, all of it checked by hand."],
    why: "Nobody can watch a billion numbers change inside an AI model. An accountant has the same problem with a big company, and solves it with one trick: don't follow every purchase, just check that the books balance. This research uses that trick on AI. Before trusting it on a real model, we test it on the smallest network possible, one with only two numbers, where every step can be checked by hand.",
    status: ["Tested: every number reproduced", "done"],
    title: "The smallest network there is, and the balance it can't lose",
    paper: {
      cite: "Kunin, Sagastuy-Brena, Ganguli and others, Neural Mechanics (2020)",
      url: "https://arxiv.org/abs/2012.04728",
      said: "Symmetries in a network's design give Noether-style conserved quantities while it learns, and finite steps and weight decay break them in ways you can predict.",
    },
    question: "Is there a \"books must balance\" rule for a learning network, and is it exact?",
    symmetry: (
      <>
        Multiply <A /> by any number and divide <B /> by the same number. The network gives the same answer.
      </>
    ),
    testing: "I trained the two-number network for one step by hand. Then I checked two things: did the balance land where the rule says, and did a simple formula predict the tiny change exactly?",
    body: (
      <>
        <Step n={1} title="The network">
          A network with two weights. It takes a number <i>x</i>, multiplies by <A />, then by <B />:
          <Eq say="The prediction is the input times both weights.">
            ŷ = <A /> · <B /> · x
          </Eq>
          We want it to learn that when <i>x</i> = 1 the answer is <i>y</i> = 3. It starts at <A>a = 2</A> and <B>b = 0.5</B>, so it predicts 2 × 0.5 × 1 = <strong>1</strong>. It&apos;s off by 1 − 3 = <strong>−2</strong>. We score the
          mistake as half the error squared: <strong>L = ½ × (−2)² = 2</strong>.
        </Step>
        <Step n={2} title="Find the symmetry">
          Multiply <A /> by 4 and divide <B /> by 4: <A>8</A> × <B>0.125</B> × 1 = <strong>1</strong>. Same prediction, same mistake, same score. The network can&apos;t tell the two settings apart. That blindness is the symmetry.
        </Step>
        <Step n={3} title="Name what must be kept">
          Noether&apos;s theorem says that kind of blindness comes with something conserved. For rescaling, it&apos;s the difference of the squares:
          <Eq say="The balance: how much bigger the first weight is than the second, in squares.">
            <C /> = <A />² − <B />² = <A>2</A>² − <B>0.5</B>² = 4 − 0.25 = <C>3.75</C>
          </Eq>
        </Step>
        <Step n={4} title="Learn one step">
          Learning means nudging each weight against its push, the gradient. The push on each weight is the error times the other weight:
          <Eq say="Each weight's push is the error times the other weight.">
            <Ga /> = (−2) × <B>0.5</B> = <A>−1</A> &nbsp;&nbsp;&nbsp; <Gb /> = (−2) × <A>2</A> = <B>−4</B>
          </Eq>
          Take a step of size <Eta>η = 0.1</Eta>:
          <Eq say="New weight = old weight minus step size times push.">
            <A /> → <A>2</A> − <Eta>0.1</Eta> × (<A>−1</A>) = <A>2.1</A> &nbsp;&nbsp;&nbsp; <B /> → <B>0.5</B> − <Eta>0.1</Eta> × (<B>−4</B>) = <B>0.9</B>
          </Eq>
          The prediction is now 2.1 × 0.9 = 1.89, closer to 3, and the score fell from 2 to 0.616. Learning worked.
        </Step>
        <Step n={5} title="Check the balance, then the exact law">
          New balance: <A>2.1</A>² − <B>0.9</B>² = 4.41 − 0.81 = <C>3.60</C>. It moved by <strong>−0.15</strong>. Why did it move at all? Expand the squares:
          <Eq say="Three pieces: the old balance, a middle piece, and a tiny last piece.">
            (<A /> − <Eta />·<Ga />)² − (<B /> − <Eta />·<Gb />)² = <C /> − 2<Eta />(<A />·<Ga /> − <B />·<Gb />) + <Eta />²(<Ga />² − <Gb />²)
          </Eq>
          The middle piece is where the symmetry shows up: <A>2</A> × (<A>−1</A>) = −2 and <B>0.5</B> × (<B>−4</B>) = −2. They&apos;re equal, so it cancels to exactly zero. That isn&apos;t luck. Because rescaling changes nothing, the two pushes are always balanced
          this way. Only the last piece is left:
          <Eq say="The law: each step moves the balance by the step size squared times the difference of the squared pushes.">
            change in <C /> = <Eta>0.1</Eta>² × ((<A>−1</A>)² − (<B>−4</B>)²) = 0.01 × (1 − 16) = <C>−0.15</C>
          </Eq>
          Predicted −0.15, measured −0.15.
        </Step>
        <Step n={6} title="Make the step smaller">
          The leftover piece has <Eta>η</Eta> squared in it, so smaller steps leak less. Training to the same point with smaller steps, the total change in the balance was:
          <Eq say="Halve the step and the leak roughly halves. With endlessly small steps it would be zero: the perfect conservation law.">
            <Eta>η = 0.1</Eta>: −0.205 &nbsp;&nbsp; <Eta>η = 0.05</Eta>: −0.087 &nbsp;&nbsp; <Eta>η = 0.025</Eta>: −0.040
          </Eq>
          Add weight decay (shrinking both weights by 5% each step) and the law gains one factor: 0.95² × 3.75 − 0.15 = 3.234375. Measured: 3.234375.
        </Step>
      </>
    ),
    result: <>Every number matched the formula exactly. Perfectly smooth learning would keep the books balanced forever. Real learning, which moves in small jumps, lets a little leak out, and you can calculate how much before it happens.</>,
    takeaway: "The rule is exact, to the last decimal. That gives us one number to watch in place of billions. If that number moves more than the formula allows, something other than learning is at work. Every later example uses this same check on bigger and bigger models.",
  },
  {
    id: "attention",
    value: {"uses": [["A health check for any downloaded model", "Anyone can measure the balance in a released model in seconds, with no training data. A badly lopsided balance is a fingerprint of how that model was trained."], ["Choosing a training recipe on purpose", "Plain learning keeps the balance. Adam, the recipe almost everyone uses, doesn't. Engineers already add fixes that even out queries and keys. This would explain why those fixes work and say when they are needed."], ["Rebalancing for free", "Tripling the queries and cutting the keys to a third changes no answer. So a lopsided model can be evened out after training at no cost, which may make it easier to shrink models to run on small devices."]], "future": "ChatGPT, Claude and Gemini are all built from attention. A rule that holds in every attention head is a rule about all of them, including the ones not built yet.", "first": "The formula matched one real model, Pythia 14M. It needs repeating on larger models and other model families."},
    tests: ["H1", "This is the main test: the formula matched a real language model to about 1 part in 3 million."],
    terms: [["Pythia", "A family of AI language models, the same kind of thing as ChatGPT but much smaller. A nonprofit lab called EleutherAI built them for researchers and saved a copy at many points during training, so anyone can see how the inside changed as the model learned. \"Pythia 14M\" has about 14 million inner numbers; \"Pythia 410M\" has about 410 million."], ["Attention", "The part of an AI model that decides how much each word should listen to each other word. It gives every pair of words a score."], ["Attention head", "One attention unit. A model has many. Pythia 14M has 24."], ["Query and key", "Two sets of weights that work as a pair. Each word makes a query (what am I looking for?) and a key (what do I offer?). A word's score for another word is its query multiplied by the other word's key."], ["Adam", "The recipe nearly every AI model uses to decide how big each nudge should be. Plain learning just follows the push. Adam also rescales each push by how big that weight's recent pushes were."], ["The balance", "The size of one set of weights minus the size of its partner. Noether's theorem says perfect learning never changes it."]],
    noether: ["So in every attention head, the size of the query weights minus the size of the key weights should never change during training.", "In a real model the rule is exact under plain learning. Under Adam, the recipe the model was really trained with, it broke in 24 of 24 heads.", "It shows Noether's rule reaches inside real AI, and that the standard training recipe doesn't obey it."],
    why: "Attention is the part of an AI model that decides which words matter to which. ChatGPT, Claude and Gemini are all built from it. This example takes the books-balance rule from Example 1 and asks whether it holds inside a real language model that researchers everywhere download and study, and whether the standard way of training AI respects it.",
    status: ["Tested in Pythia and replicated (1.864 vs 1.86)", "done"],
    title: "The same balance inside every attention head",
    paper: {
      cite: "Marcotte, Gribonval and Peyré, Transformative or Conservative? (2025); Kim, Same Function, Different Trajectory (Oct 2026)",
      url: "https://arxiv.org/abs/2506.06194",
      said: "The first derived the exact conservation laws for an attention layer. The second measured that in real training the query and key sizes drift far apart.",
    },
    question: "Does the balance rule hold inside a real AI model, and does real training keep the books balanced?",
    symmetry: (
      <>
        Multiply the query weights <A>W<sub>q</sub></A> by a number and divide the key weights <B>W<sub>k</sub></B> by the same number. Every attention score stays the same.
      </>
    ),
    testing: "Three checks on a real model. Is the swap truly invisible to the model? Does the formula predict each small change? And after the model's real training, were the books still balanced?",
    body: (
      <>
        <Step n={1} title="What attention does">
          When a model reads &ldquo;the cat sat&rdquo;, each word asks every other word &ldquo;how much should I listen to you?&rdquo; The asking word makes a <A>query</A> from its word vector, the other word makes a <B>key</B>, and the score is how well
          they line up (their dot product, divided by the square root of the length):
          <Eq say="Query times key, scaled. A bigger score means 'listen to this word more'.">
            score = (<A>W<sub>q</sub></A>·x) · (<B>W<sub>k</sub></B>·z) / √2
          </Eq>
        </Step>
        <Step n={2} title="A tiny worked case">
          With two-number vectors, the query comes out as <A>(3, −0.5)</A> and the key as <B>(4, 1)</B>. Score: (3×4 + (−0.5)×1) / 1.414 = 11.5 / 1.414 = <strong>8.13</strong>.
          <br />
          Triple the query weights and cut the key weights to a third: query <A>(9, −1.5)</A>, key <B>(1.33, 0.33)</B>. Score: (12 − 0.5) / 1.414 = <strong>8.13</strong>. Identical.
          <br />
          Triple only the query: score <strong>24.40</strong>. So it&apos;s the pairing that&apos;s invisible, not the size.
        </Step>
        <Step n={3} title="What must be kept">
          It&apos;s Example 1 with matrices in place of single numbers, so the kept balance is the same shape:
          <Eq say="Total size of the query weights squared, minus total size of the key weights squared.">
            <C /> = |<A>W<sub>q</sub></A>|² − |<B>W<sub>k</sub></B>|² = <A>6.25</A> − <B>6.00</B> = <C>0.25</C>
          </Eq>
          The per-step law is the same too: change in <C /> = <Eta>η</Eta>²(|<Ga />|² − |<Gb />|²).
        </Step>
        <Step n={4} title="Test it in a real model">
          I loaded Pythia 14M, a real language model, in 64-bit arithmetic and ran all three checks on all 24 of its attention heads:
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Triple every query, third every key: the output changed by <strong>0.00000000003</strong>, which is rounding error. Triple only the queries: <strong>21.8</strong>. The symmetry is real in the real model.</li>
            <li>Forty real learning steps with plain gradient descent: the formula predicted each head&apos;s change to within about <strong>1 part in 3 million</strong>.</li>
            <li>The real training run (Adam, 143,000 steps): all <strong>24 of 24</strong> heads lost their balance. They started even and ended with the key side about 8 times bigger, once the bias is counted.</li>
          </ul>
        </Step>
        <Step n={5} title="Check against the published paper">
          A separate study (Kim, October 2026) measured how lopsided the query and key weights are in Pythia 410M and reported a score of 1.86 for its most lopsided layer. On that score, 0 means perfectly even and 1.86 means one side is about 6 times the size of the other. I measured <strong>1.864</strong>. Two independent measurements agree, so the pipeline can be trusted. That number counts the weights alone, and on weights alone the query side is the larger one. The key side only comes out ahead when its bias is counted, which is Example 3.
        </Step>
      </>
    ),
    result: <>The rule is exact in a real model. But Adam, the recipe used to train it, broke the balance in all 24 places. Nothing protects the books once Adam is doing the steps.</>,
    takeaway: "The rule holds in a real model, and standard training broke it in every one of the 24 places we looked. Nearly every AI model in the world is trained this way. So inside these models, things are moving that learning never asked for, and now there's a measuring stick for how much.",
  },
  {
    id: "invisible",
    value: {"uses": [["Finding dead weight", "Symmetry says exactly which numbers in a model can't affect its answers. If training noise is what makes them grow, they can be found and removed in any model."], ["A small fix to the tools everyone uses", "If Adam turns rounding noise into growth, the cure is short: stop updating the do-nothing directions, or reset them now and then. That could be a few lines in standard training software."], ["Knowing when small numbers are safe", "Companies train with 16-bit numbers to save money. This would tell them which parts of a model are at risk before they pay for a long training run."]], "future": "Models are being trained for longer and with smaller numbers. Both give rounding noise more time and more room to build up, so this problem should grow, not shrink.", "first": "It is shown in a small model only. The test that settles it is retraining a real model several ways and watching whether the do-nothing numbers grow as predicted."},
    tests: ["H2", "It shows the effect in a small model. A full-size training run has not been done."],
    terms: [["Pythia", "A family of AI language models, the same kind of thing as ChatGPT but much smaller. A nonprofit lab called EleutherAI built them for researchers and saved a copy at many points during training, so anyone can see how the inside changed as the model learned. \"Pythia 14M\" has about 14 million inner numbers; \"Pythia 410M\" has about 410 million."], ["Query and key", "Two sets of weights that work as a pair. Each word makes a query (what am I looking for?) and a key (what do I offer?). A word's score for another word is its query multiplied by the other word's key."], ["Key bias", "A fixed set of numbers added to every key, the same for every word. Part of it adds the same amount to every score in a row. That part is the \"do-nothing numbers\": it can't change which word wins."], ["Softmax", "The step that turns a row of scores into shares that add up to 1. Bigger score, bigger share. Only the gaps between scores matter."], ["Adam", "The recipe nearly every AI model uses to decide how big each nudge should be. Plain learning just follows the push. Adam also rescales each push by how big that weight's recent pushes were."], ["Rounding noise", "A computer keeps only so many digits, so every result is off by a tiny amount. That tiny error is rounding noise."], ["32-bit and 64-bit", "How many digits the computer keeps. 64-bit keeps about 16 digits, 32-bit about 7. Fewer digits means more rounding noise."]],
    noether: ["So learning's push on anything that only slides every score up or down together is exactly zero. The do-nothing numbers should stay where they started, at zero.", "They didn't stay. In Pythia 14M they ended about 50 times larger than the key weights that do the real work.", "A broken Noether rule works as an alarm. Learning can't have moved these numbers, so something else did. The test points at Adam blowing up rounding noise."],
    why: "Example 2 left a mystery. When the books went out of balance, the thing that had grown wasn't doing anything. It was a set of numbers that can't change a single decision the model makes. Picture a company whose biggest expense turns out to be a department with no job. Why would training pour growth into something useless?",
    status: ["Open lead: shown in a small model, not yet in Pythia", "lead"],
    title: "A direction the loss can't see, and why it still moves",
    paper: {
      cite: "Chen, Dong, Di and others, Broken Symmetry in BF16 Attention (Sep 2026)",
      url: "https://arxiv.org/abs/2609.34272",
      said: "In 16-bit arithmetic, rounding breaks an exact symmetry of attention and makes gradients blow up late in training.",
    },
    question: "Why did a part of the model that does nothing grow bigger than the parts that do the work?",
    symmetry: <>Add the same number to every score in a row and nothing changes, like a teacher giving every student 5 bonus points: the ranking stays the same. The do-nothing numbers in the key only ever add the same amount to every score.</>,
    testing: "First, arithmetic: show that learning gives these numbers a push of exactly zero. Then an experiment: train the same small model two ways, with plain learning and with Adam (the recipe real models use), and see which one moves them anyway.",
    body: (
      <>
        <Step n={1} title="Softmax turns scores into shares">
          A word&apos;s scores for three other words, say (2, 1, 0), become shares that add to 1: <strong>(0.665, 0.245, 0.090)</strong>. Add 5 to every score, (7, 6, 5), and the shares are <strong>(0.665, 0.245, 0.090)</strong> again. Only the
          differences between scores matter.
        </Step>
        <Step n={2} title="Where that hides in a transformer">
          The key has a bias <B>b<sub>k</sub></B>, a fixed vector added to every key. Its contribution to a score is <A>query</A> · <B>b<sub>k</sub></B>, which is the same for every word in the row. So, like the +5, it changes nothing. (In Pythia, part of
          the key is rotated by word position, which makes that part visible; the rest is invisible.)
        </Step>
        <Step n={3} title="The push along an invisible direction is zero">
          If the right answer is the first word, the push on the three scores is the shares minus the right answer:
          <Eq say="The pushes add up to exactly zero, so nothing pushes 'all scores up together'.">
            (0.665 − 1, 0.245, 0.090) = (−0.335, 0.245, 0.090) &nbsp;→&nbsp; sum = 0
          </Eq>
          So plain learning never moves the invisible part of the key bias. Its honest push is zero.
        </Step>
        <Step n={4} title="What Adam does with zero">
          A computer doesn&apos;t get exactly zero. It gets rounding noise, say 0.00000001. Plain gradient descent moves a weight by step size times push. Adam divides the push by its own recent size first:
          <Eq say="Plain descent: a tiny push gives a tiny step.">
            plain: <Eta>0.001</Eta> × 0.00000001 = 0.00000000001
          </Eq>
          <Eq say="Adam: noise divided by the size of noise is about 1, so the step is about half the full step size.">
            Adam: <Eta>0.001</Eta> × 0.00000001 / (0.00000001 + 0.00000001) = 0.0005
          </Eq>
          The same noise moves the weight <strong>50 million times</strong> more under Adam. Step after step, the invisible part drifts on noise alone.
        </Step>
        <Step n={5} title="Test it">
          In the small model, starting the invisible bias at zero: after training, plain descent in 32-bit had moved it about <strong>0.00000001</strong>; Adam in 32-bit had moved it about <strong>0.01</strong>, about a million times more. In
          Pythia 14M, that invisible part ended about <strong>50 times</strong> bigger than the key weights.
        </Step>
      </>
    ),
    result: (
      <>
        The mechanism is confirmed in a small model: Adam moves a direction the loss can&apos;t see. Recent papers show this kind of drift in general (Shirodkar 2026; Han and others 2026; Sun and Wang 2026). What hasn&apos;t been shown is that it grew the key bias in a real
        pretrained model, or how much it depends on rounding precision. Pythia trained in noisier 16-bit arithmetic, and that part is not proven yet.
      </>
    ),
    takeaway: "If this is right, part of what sits inside today's AI models isn't knowledge. It's rounding error, piled up by the training recipe. That changes how to read a model: \"it grew, so the model must have learned it\" is not always true. And Example 6 shows this junk isn't harmless. It crashes real models.",
  },
  {
    id: "google",
    value: {"uses": [["Checking a new training method before it is trusted", "Google's method was built to fix one problem. The symmetry idea predicted a side effect nobody had listed, and the test found it. The same check could be run on any new method before it is used to train an expensive model."], ["A fix that keeps the benefit", "Nothing here says Google's method is bad. It says one safety brake is gone. The brake could be put back only on the do-nothing directions, leaving the rest of the method as designed."], ["A real follow-up to a Google DeepMind paper", "This is a specific, testable addition to published work from a leading lab. That is what a research paper is built from."]], "future": "Training methods are redesigned every year. A checklist of symmetries would let researchers predict a side effect instead of finding it after the money is spent.", "first": "The effect is shown in a small model, in 24 of 24 runs. It has not been measured in a full-size model trained with Google's method."},
    tests: ["H2", "It adds a second check from a different angle: remove the brake in Adam and the drift gets worse, as H2 predicts."],
    terms: [["Adam", "The recipe nearly every AI model uses to decide how big each nudge should be. Plain learning just follows the push. Adam also rescales each push by how big that weight's recent pushes were."], ["Epsilon", "A tiny safety number inside Adam, usually 0.00000001. It stops Adam from dividing by zero."], ["Adam-atan2", "Google DeepMind's version of Adam. It removes epsilon."], ["Key bias", "A fixed set of numbers added to every key, the same for every word. Part of it adds the same amount to every score in a row. That part is the \"do-nothing numbers\": it can't change which word wins."], ["Rounding noise", "A computer keeps only so many digits, so every result is off by a tiny amount. That tiny error is rounding noise."], ["32-bit and 64-bit", "How many digits the computer keeps. 64-bit keeps about 16 digits, 32-bit about 7. Fewer digits means more rounding noise."]],
    noether: ["So the do-nothing numbers should stay at zero, whatever recipe trains the model, because learning never pushes them.", "Under Google's recipe they moved about 17 times further than under standard Adam, and about 10 billion times further in the most precise test.", "Noether's rule used as a forecasting tool: it predicted a side effect in another lab's method before anyone ran the test."],
    why: "Google DeepMind proposed an upgrade to Adam, the recipe that trains nearly every AI model. Their upgrade removes a small safety number called epsilon. The idea from Example 3 predicts a side effect they never tested: that safety number was also quietly holding back the noise drift. Take it away and the drift should get much worse. This example makes that prediction about a top lab's method first, and then runs the test.",
    status: ["New prediction, tested: held in all 24 runs", "done"],
    title: "Following up Google: remove Adam's epsilon and the brake comes off",
    paper: {
      cite: "Everett, Xiao, Wortsman and others (Google DeepMind), Scaling Exponents Across Parameterizations and Optimizers (2024)",
      url: "https://arxiv.org/abs/2407.05872",
      said: "Adam's epsilon matters at scale. They propose Adam-atan2, which removes epsilon and makes Adam scale-invariant: the size of the push no longer matters, only its direction.",
    },
    question: "Google removed a safety number from the training recipe. Did it have a second job nobody noticed?",
    symmetry: <>The same one as Example 3. Add the same number to every score in a row and nothing changes, like giving every student 5 bonus points. The do-nothing numbers in the key only ever add the same amount to every score.</>,
    testing: "I wrote the prediction down before running anything: Google's version drifts more than standard Adam, and a bigger safety number drifts less. Then I ran 24 training runs to check.",
    body: (
      <>
        <Step n={1} title="Adam's update, with the brake">
          Adam divides the running push <i>m</i> by the running size of the push, √<i>v</i>, plus epsilon (ε):
          <Eq say="When the push is far bigger than ε, the step is about η. When the push is smaller than ε, ε shrinks the step: ε is a brake.">
            step = <Eta /> × <i>m</i> / (√<i>v</i> + ε)
          </Eq>
        </Step>
        <Step n={2} title="Google's version, with no brake">
          Adam-atan2 swaps the division for the angle function atan2:
          <Eq say="For a steady push of any size, m equals √v, and atan2 of two equal numbers is always π/4, about 0.785.">
            step = <Eta /> × atan2(<i>m</i>, √<i>v</i>)
          </Eq>
          That&apos;s the scale-invariance Google wanted: a push of 0.001 and a push of 0.000000001 get the same step. Along a direction the loss can&apos;t see, the only push is rounding noise, so noise now gets a full-sized step.
        </Step>
        <Step n={3} title="Work it with numbers">
          Say the rounding noise is 0.000000001 (10⁻⁹) and <Eta>η = 0.001</Eta>.
          <Eq say="Adam with its default ε of 10⁻⁸: the brake cuts the step to about a tenth.">
            Adam: <Eta>0.001</Eta> × 10⁻⁹ / (10⁻⁹ + 10⁻⁸) = <Eta>0.001</Eta> × 0.091 = 0.000091
          </Eq>
          <Eq say="Adam-atan2: no brake, so the noise gets about 0.785 of a full step.">
            Adam-atan2: <Eta>0.001</Eta> × atan2(10⁻⁹, 10⁻⁹) = <Eta>0.001</Eta> × 0.785 = 0.000785
          </Eq>
          About <strong>9 times</strong> more drift per step from the same noise. The lower the noise sits below ε, the bigger the gap.
        </Step>
        <Step n={4} title="Test it">
          Small attention model, 32-bit arithmetic, invisible key bias started at zero, 1,500 steps, three random starts each (average shown):
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Plain learning: about <strong>0.00000002</strong>. Essentially never moves.</li>
            <li>Adam with a larger ε (10⁻⁶): about <strong>0.0001</strong>.</li>
            <li>Adam with the default ε (10⁻⁸): about <strong>0.011</strong>.</li>
            <li>Adam-atan2, no ε: about <strong>0.18</strong>, roughly <strong>17 times</strong> more than default Adam.</li>
          </ul>
          All four reached nearly the same training loss (about 2.4 to 2.5), so the extra drift bought nothing. It&apos;s pure movement along a direction the model can&apos;t use.
        </Step>
        <Step n={5} title="Then in 64-bit, where rounding noise is far smaller">
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Adam with the default ε: about <strong>0.00000000002</strong>. The noise is now far below ε, so the brake stops almost all of it.</li>
            <li>Adam-atan2: about <strong>0.19</strong>, the same as in 32-bit. With no brake, even tiny noise gets a full step.</li>
          </ul>
          That&apos;s roughly <strong>10 billion times</strong> more drift. Higher precision protects ordinary Adam from this drift. It doesn&apos;t protect Adam-atan2.
        </Step>
      </>
    ),
    result: <>The prediction held in all 24 runs (four optimizers, two precisions, three random starts). Removing the brake made drift along the invisible direction much bigger, a stronger brake made it smaller, and with no brake, more precision stopped helping.</>,
    takeaway: "The prediction came true in all 24 runs, by a factor of about 10 billion in the most precise test. This is what a theory is for: it said where to look in someone else's work and what would be there. It isn't a flaw in Google's idea, which solved the problem they aimed at. It's a caution their paper doesn't contain, for anyone who adopts it.",
  },
  {
    id: "stakes",
    value: {"uses": [["A number for something people only argue about", "Whether a system has anything to lose is usually a debate. This turns it into a measurement: how much work the system spends to hold steady something that nothing holds steady for it."], ["Telling which AI systems have stakes", "An AI agent that must keep working to hold one of its own values on target has something to lose. Measuring that work would say which systems have stakes, and how large."], ["One ruler for cells, animals and machines", "The same measurement applies to a cell holding its temperature and to a program holding a goal. That gives basal cognition research a way to compare living and artificial systems on one scale."]], "future": "As AI systems run for longer on their own, people will ask whether they care about anything. A measurement is a better starting point for that question than an opinion.", "first": "This is only a simple model so far. The real test is an AI agent that has to work to keep one of its own values on target, with the work measured."},
    tests: ["H4", "It is a first simple model, not yet a test on a real AI system."],
    terms: [["Basal cognition", "The study of how simple living things, even single cells, act to keep themselves on target."]],
    noether: ["So Noether's theorem promises nothing here. No symmetry, nothing kept for free. Whatever stays steady stays steady because the system works at it.", "In the simple model, a cell must spend 8.5 units of heat every second to hold its temperature. Stop, and it loses it within seconds.", "This is the flip side of Noether. What a system keeps without a symmetry's help is what it has at stake."],
    why: "Everything so far is about what AI models fail to keep. This example turns the question around. A rock stays a rock for free. You stay alive only because your body works every second to hold its temperature, its chemistry and its shape. Stop the work and you're gone. Today's AI does no work like that. It has nothing it must fight to keep. That may be the most important thing missing from AI.",
    status: ["Proposed: toy model, next experiment", "open"],
    title: "Kept for free, or kept at a cost: a first model of stakes",
    paper: {
      cite: "Hartl, Pio-Lopez, Fields and Levin, Remapping and navigation of an embedding space via error minimization (Jan 2026)",
      url: "https://arxiv.org/abs/2601.14096",
      said: "Proposes that cognition in living and artificial systems alike works by cutting the error between where a system is and where it needs to be.",
    },
    question: "What's the difference between something that stays the same for free and something that has to fight to stay the same? Can you put a number on it?",
    symmetry: <>None. That&apos;s the point: nothing in the rules holds this quantity steady, so the system has to do it.</>,
    testing: "A simple model, not an experiment yet. Put a number on how hard a cell must work to stay warm in a cold world, and use that number as a first measure of what the cell has at stake.",
    body: (
      <>
        <Step n={1} title="Kept for free">
          A spinning wheel in space keeps its spin forever, because the rules don&apos;t care which way it faces. It spends nothing. If it had a goal, nothing would be at stake.
        </Step>
        <Step n={2} title="Kept at a cost">
          A cell sits in a 20° world and needs to stay at 37°. Heat leaks out at a rate proportional to the gap, with leak rate 0.5 per second. To stay put it must put heat back as fast as it leaks:
          <Eq say="Effort needed = leak rate × how far the target is from the world around it.">
            effort = 0.5 × (37 − 20) = <strong>8.5</strong> units of heat per second
          </Eq>
        </Step>
        <Step n={3} title="Stop paying and see what's lost">
          If the cell stops, the gap halves every ln 2 / 0.5 = <strong>1.39 seconds</strong>: 30.3° after one second, 21.4° after five. What it was holding is gone in seconds.
        </Step>
        <Step n={4} title="The hypothesis">
          Stakes can be measured as the effort a system must keep spending to hold something that no symmetry holds for it. The spinning wheel&apos;s stakes are 0. The cell&apos;s are 8.5 per second. Today&apos;s AI models have no quantity like
          the cell&apos;s, so their stakes are 0. The research question is what happens to an agent&apos;s behaviour when we give it one.
        </Step>
      </>
    ),
    result: <>This one is a toy model, not a finding. It turns &ldquo;stakes&rdquo; from a metaphor into a number that experiments can test.</>,
    takeaway: "If stakes are a number, then \"does this AI have anything to lose?\" stops being a debate and becomes an experiment. Build an AI agent that must work to keep something, measure the work, and see whether it starts acting like it cares. That's the experiment this whole line of research is heading toward.",
  },
  {
    id: "precision",
    value: {"uses": [["Fixing models that are already released", "No retraining and no cost: delete the do-nothing numbers and a model that printed garbage in 16-bit works again. 16-bit numbers take half the memory of 32-bit ones."], ["Cheaper AI on phones and small devices", "Small devices need small numbers. A model that breaks in a small format can't run there. This is a way to make some of them run."], ["A check before a model ships", "A lab could scan a model for do-nothing numbers that have grown large, and remove them before release, the way software is scanned for known bugs."]], "future": "AI is moving onto smaller and cheaper chips. \"Invisible to the math\" will break more models as numbers shrink. Symmetry gives a list of exactly where to look.", "first": "It worked on four released models, on an ordinary computer chip with one software library. It needs repeating on a graphics chip and on other model families."},
    tests: ["H5", "It is the only test of H5 so far: four released models, on a CPU."],
    terms: [["Pythia", "A family of AI language models, the same kind of thing as ChatGPT but much smaller. A nonprofit lab called EleutherAI built them for researchers and saved a copy at many points during training, so anyone can see how the inside changed as the model learned. \"Pythia 14M\" has about 14 million inner numbers; \"Pythia 410M\" has about 410 million."], ["Attention", "The part of an AI model that decides how much each word should listen to each other word. It gives every pair of words a score."], ["Query and key", "Two sets of weights that work as a pair. Each word makes a query (what am I looking for?) and a key (what do I offer?). A word's score for another word is its query multiplied by the other word's key."], ["Key bias", "A fixed set of numbers added to every key, the same for every word. Part of it adds the same amount to every score in a row. That part is the \"do-nothing numbers\": it can't change which word wins."], ["Softmax", "The step that turns a row of scores into shares that add up to 1. Bigger score, bigger share. Only the gaps between scores matter."], ["16-bit, fp16 and bf16", "Small, cheap number formats that halve a model's memory. fp16 keeps about 3 to 4 digits and can't hold anything above 65,504. bf16 holds huge numbers but keeps only 2 to 3 digits."], ["High precision", "Running the model with 32-bit or 64-bit numbers, which keep 7 to 16 digits. Slower and bigger, but accurate."], ["Loss", "The model's error score on a piece of text. Lower is better. A loss that comes out as \"not a number\" means the model has broken."]],
    noether: ["So learning never pushes the do-nothing numbers, and the extra they add to every score should stay at zero. (This is the rule from Example 3.)", "It didn't stay at zero. In Pythia 14M the extra grew to 82,110 on every score. Small 16-bit numbers can't hold that, so the model crashes.", "Two payoffs from one symmetry. The broken rule explains the crash. And because sliding every score together never changes an answer, sliding them back to zero is a free and safe fix. That is exactly what deleting the numbers does."],
    why: "To make AI cheaper and faster, almost everyone runs models using small 16-bit numbers instead of big, precise ones. It cuts the memory in half. Example 3 found a set of numbers inside real models that do no work at all. This example shows those do-nothing numbers have grown so large that the small format can't hold them, and the model stops working. Then it shows the fix, which costs nothing: delete them.",
    status: ["New, tested on released models: 2 predictions held, 1 held partly, 1 not yet run", "done"],
    title: "Attention Is All You Need: numbers that do nothing, and crash real AI models",
    paper: {
      cite: "Vaswani, Shazeer, Parmar and others (Google), Attention Is All You Need (2017)",
      url: "https://arxiv.org/abs/1706.03762",
      said: "The paper that started modern AI. It introduced the transformer, the design behind today's AI, and its attention formula: multiply queries by keys, scale, and turn the scores into shares with softmax. Every major language model today is built on it.",
    },
    question: "Can a part of the model that does nothing still break the model?",
    symmetry: <>Add the same number to every score in a row and nothing changes, like a teacher giving every student 5 bonus points: the ranking stays the same. Inside the model, a set of numbers in the key does exactly that and nothing else.</>,
    testing: "I took four real, publicly released AI models and set the do-nothing numbers to zero. Before running, I wrote down what should happen. With big, precise numbers, nothing changes at all, which proves they do nothing. With small 16-bit numbers, models that were broken start working.",
    body: (
      <>
        <Step n={1} title="The formula from the paper">
          Attention in one line:
          <Eq say="Multiply queries by keys to get scores, shrink them by a fixed amount, turn each row of scores into shares that add to 1, and use the shares to mix the values.">
            Attention = softmax( <A>Q</A> · <B>K</B> / √d ) · V
          </Eq>
          Softmax only cares about the <strong>gaps</strong> between scores. Scores of (2, 1, 0) and scores of (80,002, 80,001, 80,000) give exactly the same shares: (0.665, 0.245, 0.090).
        </Step>
        <Step n={2} title="On paper, a big offset is free. On a computer, it isn't">
          To save memory and time, AI models usually run with 16-bit numbers. Those come in two kinds, and each has a weakness:
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li><strong>fp16</strong> can&apos;t hold anything bigger than 65,504. Go past that and the number becomes &ldquo;infinity&rdquo;, and the model&apos;s output turns into garbage.</li>
            <li><strong>bf16</strong> can hold huge numbers but keeps only about 3 digits. To it, 80,002, 80,001 and 80,000 are all the same number.</li>
          </ul>
          <Eq say="The gaps were the whole message. Rounding erased them, so every word now gets an equal share.">
            bf16 sees (80,000, 80,000, 80,000) → shares (0.333, 0.333, 0.333)
          </Eq>
          So an offset that means nothing in exact math can erase the part that means everything.
        </Step>
        <Step n={3} title="How big is the offset in real models?">
          I measured the biggest attention score inside four finished Pythia models, then measured again after setting the do-nothing numbers to zero. (They are the invisible part of the key bias from Example 3.)
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Pythia 14M: <strong>82,110</strong> → 131</li>
            <li>Pythia 70M: <strong>185,800</strong> → 2,757</li>
            <li>Pythia 160M: <strong>138,749</strong> → 893</li>
            <li>Pythia 410M: <strong>42,602</strong> → 659</li>
          </ul>
          Almost all of each score is offset. It comes from the part that grew during training with no learning signal (Example 3).
        </Step>
        <Step n={4} title="Delete it and see what happens">
          Same models, same text, scored by loss (lower is better). &ldquo;Reference&rdquo; is the untouched model in high precision.
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li><strong>High precision:</strong> deleting it changed the loss by 0 in three models and by 0.0000002 in the fourth. It really is invisible.</li>
            <li><strong>fp16:</strong> all four untouched models broke completely (the output was &ldquo;not a number&rdquo;). After deleting, all four worked. Pythia 14M and 410M landed within 0.0001 of the reference.</li>
            <li><strong>bf16, Pythia 14M:</strong> loss 4.87 untouched, 4.42 after deleting, against a reference of 4.41. The error fell 89 times. The model&apos;s top guess matched the reference 60% of the time before and 94% after.</li>
            <li><strong>bf16, Pythia 410M:</strong> 3.17 untouched, 3.08 after, reference 3.08. The error fell 71 times.</li>
            <li><strong>bf16, Pythia 70M and 160M:</strong> only a little better (1.3 and 1.7 times). These two still carry a large offset from somewhere else, so deleting the bias isn&apos;t the whole fix for them.</li>
          </ul>
        </Step>
        <Step n={5} title="Score the predictions">
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li><strong>Held:</strong> in high precision, deleting changes nothing.</li>
            <li><strong>Held:</strong> in fp16, at least one model is broken untouched and works after. It was all four.</li>
            <li><strong>Held partly:</strong> in 16-bit, deleting cuts the error at least 10 times. True for fp16 everywhere and for bf16 in two models, false for bf16 in the other two.</li>
            <li><strong>Not yet run:</strong> Pythia 1B should gain little, because its invisible bias stayed small. It needs a bigger computer than this Lab used.</li>
          </ul>
        </Step>
      </>
    ),
    result: (
      <>
        Numbers that provably can&apos;t change the model&apos;s answers still broke it on a real computer. Deleting them fixed or helped every model tested, at no cost. Others have shown that a shared offset in the keys hurts
        low-precision attention (Cheng and others 2025; two December 2026 papers on compressed key caches), and that the key bias is redundant (Namazifar and others 2023). What looks new here is the link: in these models much of the offset
        sits in one deletable part, and training grew it with no learning signal at all. This ran on short text, on a CPU, with one library, so it needs repeating on a GPU and on more models before it&apos;s a finding.
      </>
    ),
    takeaway: "All four models produced pure garbage in fp16, a common money-saving format. After deleting numbers that do nothing, all four worked. No retraining, no cost, no change to what the model knows. \"Invisible to the math\" turned out not to mean \"harmless to the machine\". And the symmetry idea didn't only say these numbers were useless. It said exactly which ones were safe to delete.",
  },
];

export default function WorkedExamples() {
  const [open, setOpen] = useState(EXAMPLES[0].id);
  useEffect(() => {
    // A link such as "#examples-3" from the paper plan opens Example 3.
    const read = () => {
      const n = Number(window.location.hash.split("-")[1]);
      if (EXAMPLES[n - 1]) setOpen(EXAMPLES[n - 1].id);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return (
    <>
      <p className="max-w-[66ch] text-lg">
        Six worked examples. Each one stands on its own: it starts with the story, explains every word and name it uses, shows where Noether&apos;s theorem comes in, then walks through the work step by step and ends with why it
        matters. Examples 1 to 3 build the idea from a two-number network up to a real AI model. Example 4 tests a prediction about Google DeepMind&apos;s research. Example 5 is the bridge to basal cognition. Example 6 shows the idea
        fixing real, released AI models.
      </p>
      <div className="mt-4"><ColorKey /></div>
      <div className="mt-6 flex flex-wrap gap-2">
        {EXAMPLES.map((e, i) => (
          <button key={e.id} type="button" onClick={() => setOpen(e.id)} aria-pressed={open === e.id} className={`min-h-[44px] rounded-full px-4 text-base font-semibold ${open === e.id ? "bg-ink text-paper" : "border border-line"}`}>
            Example {i + 1}
          </button>
        ))}
      </div>
      {EXAMPLES.filter((e) => e.id === open).map((e) => (
        <article key={e.id} className="mt-6 rounded-3xl border border-line bg-card p-5 md:p-8">
          <p className={`font-semibold ${e.status[1] === "done" ? "text-accent" : e.status[1] === "lead" ? "text-rosa" : "text-mute"}`}>Status: {e.status[0]}</p>
          <h2 className="display mt-1 text-2xl md:text-3xl">{e.title}</h2>
          <p className="mt-3 max-w-[66ch] text-lg">
            <strong>Which hypothesis this tests.</strong>{" "}
            <a href="#paper" className="font-semibold text-accent underline underline-offset-4">{e.tests[0]} in my paper plan</a>: {HYP[e.tests[0]]}. {e.tests[1]}
          </p>
          <Acc title="Start here" open>
            <p className="text-lg">{e.why}</p>
          </Acc>
          <Acc title="Where Noether's theorem comes in" open accent>
            <p className="text-lg">Noether&apos;s theorem says: if a change makes no difference, then something can never change. Here is that idea in this example.</p>
            <ol className="mt-3 space-y-3 text-lg">
              <li><strong>1. The change that makes no difference.</strong> {e.symmetry}</li>
              <li><strong>2. What should never change.</strong> {e.noether[0]}</li>
              <li><strong>3. What I found.</strong> {e.noether[1]}</li>
              <li><strong>4. What that tells us.</strong> {e.noether[2]}</li>
            </ol>
          </Acc>
          <Acc title="See it: pictures you can move" open>
            <ExampleVisuals id={e.id} />
          </Acc>
          <Acc title="Words and names in this example">
            <dl className="space-y-2 text-lg">
              {e.terms.map(([t, d]) => (
                <div key={t}>
                  <dt className="inline font-semibold">{t}. </dt>
                  <dd className="inline">{d}</dd>
                </div>
              ))}
            </dl>
          </Acc>
          <Acc title="The paper, the question and what I did" open>
            <dl className="grid gap-x-6 gap-y-3 text-lg md:grid-cols-[10em_minmax(0,1fr)]">
              <dt className="font-semibold text-mute">Built on</dt>
              <dd>
                <a href={e.paper.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline underline-offset-4">{e.paper.cite}</a>
                <span className="block">{e.paper.said}</span>
              </dd>
              <dt className="font-semibold text-mute">The question</dt>
              <dd>{e.question}</dd>
              <dt className="font-semibold text-mute">What I did</dt>
              <dd>{e.testing}</dd>
            </dl>
          </Acc>
          <Acc title="The work, step by step" open>
            {e.body}
          </Acc>
          <Acc title="What happened, and why it matters" open>
            <p className="text-lg"><strong>What happened.</strong> {e.result}</p>
            <p className="mt-3 text-lg"><strong>Why it matters.</strong> {e.takeaway}</p>
          </Acc>
          <Acc title="If this is proven right: what it could be used for" open accent>
            <p className="text-lg">These are not results. They are what becomes possible if <a href="#paper" className="font-semibold text-accent underline underline-offset-4">{e.tests[0]} in my paper plan</a> holds up.</p>
            <ol className="mt-3 space-y-3 text-lg">
              {e.value.uses.map(([t, d], i) => (
                <li key={t}><strong>{i + 1}. {t}.</strong> {d}</li>
              ))}
            </ol>
            <p className="mt-4 text-lg"><strong>How this touches the future.</strong> {e.value.future}</p>
            <p className="mt-3 text-lg"><strong>What has to be proven first.</strong> {e.value.first}</p>
          </Acc>
        </article>
      ))}
    </>
  );
}
