"use client";

import { useState, type ReactNode } from "react";
import { A, B, C, ColorKey, Eq, Eta, Ga, Gb } from "./MathBits";

// Every number below was computed before it was written here; the small-model and Pythia numbers
// come from the same runs as the rest of the Lab.

type Example = {
  id: string;
  title: string;
  paper: { cite: string; url: string; said: string };
  status: [string, "done" | "lead" | "open"];
  why: string;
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

const EXAMPLES: Example[] = [
  {
    id: "balance",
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
          Kim&apos;s paper reports the most lopsided layer of Pythia 410M at a log-ratio of 1.86. I measured <strong>1.864</strong>. Two independent measurements agree, so the pipeline can be trusted. That number counts the weights alone, and on weights alone the query side is the larger one. The key side only comes out ahead when its bias is counted, which is Example 3.
        </Step>
      </>
    ),
    result: <>The rule is exact in a real model. But Adam, the recipe used to train it, broke the balance in all 24 places. Nothing protects the books once Adam is doing the steps.</>,
    takeaway: "The rule holds in a real model, and standard training broke it in every one of the 24 places we looked. Nearly every AI model in the world is trained this way. So inside these models, things are moving that learning never asked for, and now there's a measuring stick for how much.",
  },
  {
    id: "invisible",
    why: "Example 2 left a mystery. When the books went out of balance, the thing that had grown wasn't doing anything. It was a set of numbers that can't change a single decision the model makes. Picture a company whose biggest expense turns out to be a department with no job. Why would training pour growth into something useless?",
    status: ["Open lead: shown in a small model, not yet in Pythia", "lead"],
    title: "A direction the loss can't see, and why it still moves",
    paper: {
      cite: "Chen, Dong, Di and others, Broken Symmetry in BF16 Attention (Sep 2026)",
      url: "https://arxiv.org/abs/2609.34272",
      said: "In 16-bit arithmetic, rounding breaks an exact symmetry of attention and makes gradients blow up late in training.",
    },
    question: "Why did a part of the model that does nothing grow bigger than the parts that do the work?",
    symmetry: <>Add the same number to every score in a row. The attention weights (softmax) don&apos;t change at all.</>,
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
    why: "Google DeepMind proposed an upgrade to Adam, the recipe that trains nearly every AI model. Their upgrade removes a small safety number called epsilon. The idea from Example 3 predicts a side effect they never tested: that safety number was also quietly holding back the noise drift. Take it away and the drift should get much worse. This example makes that prediction about a top lab's method first, and then runs the test.",
    status: ["New prediction, tested: held in all 24 runs", "done"],
    title: "Following up Google: remove Adam's epsilon and the brake comes off",
    paper: {
      cite: "Everett, Xiao, Wortsman and others (Google DeepMind), Scaling Exponents Across Parameterizations and Optimizers (2024)",
      url: "https://arxiv.org/abs/2407.05872",
      said: "Adam's epsilon matters at scale. They propose Adam-atan2, which removes epsilon and makes Adam scale-invariant: the size of the push no longer matters, only its direction.",
    },
    question: "Google removed a safety number from the training recipe. Did it have a second job nobody noticed?",
    symmetry: <>The shift symmetry from Example 3: the invisible part of the key bias adds the same amount to every score, so its true push is zero.</>,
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
    why: "To make AI cheaper and faster, almost everyone runs models using small 16-bit numbers instead of big, precise ones. It cuts the memory in half. Example 3 found a set of numbers inside real models that do no work at all. This example shows those do-nothing numbers have grown so large that the small format can't hold them, and the model stops working. Then it shows the fix, which costs nothing: delete them.",
    status: ["New, tested on released models: 2 predictions held, 1 held partly, 1 not yet run", "done"],
    title: "Attention Is All You Need: numbers that do nothing, and crash real AI models",
    paper: {
      cite: "Vaswani, Shazeer, Parmar and others (Google), Attention Is All You Need (2017)",
      url: "https://arxiv.org/abs/1706.03762",
      said: "The paper that started modern AI. It introduced the transformer and its attention formula: multiply queries by keys, scale, and turn the scores into shares with softmax. Every major language model today is built on it.",
    },
    question: "Can a part of the model that does nothing still break the model?",
    symmetry: <>The shift symmetry again: add the same number to every score in a row and the shares don&apos;t change.</>,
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
  return (
    <>
      <p className="max-w-[66ch] text-lg">
        Six worked examples, each built on a published paper, with every step of the maths shown and explained. The first three use the same idea at growing scale: a tiny network, a real attention head, then a direction the model can&apos;t
        see. The fourth follows up Google DeepMind&apos;s research with a new prediction and tests it. The fifth is the bridge to basal cognition. The sixth goes back to the paper that started modern AI and tests a new prediction on released models. Each one shows the paper, the question, the symmetry, what&apos;s being tested, the maths and the result.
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
          <div className="mt-5 rounded-2xl bg-paper p-5">
            <p className="text-base font-semibold text-mute">Start here</p>
            <p className="mt-1 text-lg">{e.why}</p>
          </div>
          <dl className="mt-5 grid gap-x-6 gap-y-3 text-lg md:grid-cols-[10em_minmax(0,1fr)]">
            <dt className="font-semibold text-mute">Built on</dt>
            <dd>
              <a href={e.paper.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline underline-offset-4">{e.paper.cite}</a>
              <span className="block">{e.paper.said}</span>
            </dd>
            <dt className="font-semibold text-mute">The question</dt>
            <dd>{e.question}</dd>
            <dt className="font-semibold text-mute">The change that makes no difference</dt>
            <dd>{e.symmetry}</dd>
            <dt className="font-semibold text-mute">What I did</dt>
            <dd>{e.testing}</dd>
          </dl>
          <p className="mt-8 text-base font-semibold text-mute">The work, step by step</p>
          <div className="mt-1 border-t border-line pt-2">{e.body}</div>
          <div className="mt-8 rounded-2xl bg-paper p-5">
            <p className="text-lg"><strong>What happened.</strong> {e.result}</p>
            <p className="mt-3 text-lg"><strong>Why it matters.</strong> {e.takeaway}</p>
          </div>
        </article>
      ))}
    </>
  );
}
