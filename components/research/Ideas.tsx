"use client";

import { useEffect, type ReactNode } from "react";

// Five further research ideas, each starting from a different symmetry, with a literature check on each.
// Checked on 1 and 2 January 2027. A paper marked "summary only" was read from its abstract, not in full.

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
    name: "A crash test for the next generation of AI designs",
    verdict: "Open, as far as this search found",
    level: 2,
    plain: "Worked example 6 found numbers inside released AI models that do nothing, grew anyway, and crashed the models in 16-bit. That was found after the fact. The idea: for any new AI design, work out its symmetries first, list every do-nothing direction, and predict where it will break in small number formats before anyone spends money training it.",
    symmetry: "Whatever the new design has. Transformers have the query and key stretch and the softmax shift. Newer designs that may replace them, such as state-space models, have their own, and nobody has listed them.",
    constant: "Each do-nothing direction should never move. Under Adam and small number formats it can grow from rounding noise until the numbers overflow.",
    known: [
      { cite: "Cheng and others (2025)", url: "https://arxiv.org/abs/2503.01873", said: "A large shared offset in attention breaks low-precision arithmetic. They fix it inside the attention calculation. This is the failure in Worked example 6, found by engineering, not predicted from symmetry.", summaryOnly: true },
      { cite: "Halloran, Gulati and Roysdon (2025)", url: "https://arxiv.org/abs/2406.00209", said: "Compared a state-space model (Mamba) with Pythia in 16-bit formats and found both drift from their full-precision answers. Their analysis is about stability over time. It does not look at symmetries, do-nothing directions or constant quantities." },
      { cite: "Tran and others (2026)", url: "https://arxiv.org/abs/2606.17816", said: "Worked out the balance rules for today's attention and feedforward designs. Number formats are not part of it." },
    ],
    open: "I found no paper that lists the symmetries of a post-transformer design and uses them to predict low-precision failures ahead of training. The pieces exist separately: the symmetry math for transformers, and reports of precision trouble in newer designs.",
    test: "Take one small state-space model. Work out its do-nothing directions by hand. Train it with Adam in 32-bit and 16-bit and measure whether those directions grow as predicted. If they do, run the same scan on a second design.",
    use: "A design check a lab can run in an afternoon, before a training run that costs millions. It is the forward-looking version of H5: predicting the failure, not explaining it afterwards.",
  },
  {
    n: 3,
    name: "Do AI models obey the same law as bacteria when they correct themselves?",
    verdict: "Open, as far as this search found",
    level: 2,
    plain: "Biology has a measured law: holding a steady state costs energy, and more energy buys a faster or more exact recovery. AI models also recover when pushed off course. Nobody has measured what that recovery costs, or checked whether the same law holds. If it does, the cost is a measure of what the model has at stake.",
    symmetry: "What the system ignores. Bacteria ignore the size of a signal and respond only to ratios, which tells you what they are working to hold steady.",
    constant: "The inner state returns to the same level after each push. Unlike a law of physics, this is not free. The system pays to hold it.",
    known: [
      { cite: "Lan and others (2012)", url: "https://doi.org/10.1038/nphys2276", said: "The law itself. Holding the steady state takes a constant supply of energy, and more energy buys faster or more exact recovery. Tested in living E. coli: starved cells recovered about three times more slowly but just as exactly." },
      { cite: "Shoval and others (2010)", url: "https://doi.org/10.1073/pnas.1002352107", said: "Proved that responding only to ratios is exactly what makes a search independent of signal strength. They did not look at cost." },
      { cite: "McKenzie and others (2026)", url: "https://arxiv.org/abs/2602.06941", said: "Pushed AI models off topic from the inside and found the largest one sometimes catches itself and recovers, in about 4 of every 100 tries. They did not measure what the recovery costs, and do not relate its speed to its accuracy." },
      { cite: "Finlayson and others (2026)", url: "https://arxiv.org/abs/2610.04183", said: "Showed that a model's inner states are pulled back toward normal regions after being disturbed, in four models of about 8 billion parameters each. They call the work exploratory and did not measure a cost." },
    ],
    open: "The biology papers don't mention AI. The AI papers don't mention the biology law, and neither measures cost. Nobody in this search has tested whether AI self-correction follows the energy, speed and accuracy trade-off. Part of the research is deciding what counts as energy in an AI model.",
    test: "Take a small open model. Push its inner state off course by a known amount. Measure how many layers it takes to come back and how exactly it returns. Then limit the computation it can use and see whether recovery gets slower, less exact, or both, as the law predicts.",
    use: "One ruler for stakes in cells and in AI, which is the link to basal cognition and to H4. For AI safety, it would show which behaviors a model actively defends and which it only happens to have.",
  },
  {
    n: 4,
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
    n: 5,
    name: "Big bet: what does Adam conserve?",
    verdict: "Open, and the riskiest",
    level: 2,
    plain: "Plain learning keeps the balance. Adam, which trains nearly every AI model, does not. But Adam may keep a different quantity that nobody has written down. Finding it would be Noether's theorem for the method everyone uses. Proving that no such quantity exists would also be a result people cite.",
    symmetry: "The same ones as everywhere in this Lab: stretch one part, shrink its partner, and no answer changes.",
    constant: "Unknown. That is the question. In a simple case I worked by hand, a different kind of balance does hold under a stripped-down Adam. It fails in the full attention case as I set it up.",
    known: [
      { cite: "Marcotte, Gribonval and Peyré (2024)", url: "https://arxiv.org/abs/2405.12888", said: "Worked out every conservation law for training with momentum and with some other training rules. Their method needs a rule that does not depend on the data, which leaves Adam out. With momentum, many of the laws disappear.", summaryOnly: true },
      { cite: "Singh (2026)", url: "https://arxiv.org/abs/2608.05136", said: "Showed the usual balance holds only when every number is scaled by the same amount. Adam scales each number differently, so the balance drifts, at a rate he bounds. He does not look for a replacement quantity." },
      { cite: "Li, Sha, Yang and Shi (2026)", url: "https://arxiv.org/abs/2610.12728", said: "State plainly that their constant quantity does not cover Adam." },
    ],
    open: "Nobody in this search gives an exact constant quantity for Adam, or a proof that none exists. The strongest group on these laws works right next to the question, so they could answer it first.",
    test: "Cheap to start. Train tiny models with Adam and search by computer for any combination of the numbers that stays fixed. If one appears, try to prove it. If none appears across many searches, that is evidence for the no-law result.",
    use: "One exact statement that every later paper on AI training would cite. It is pure mathematics, so it needs no large computer, but it may take a mathematician as a co-author.",
  },
  {
    n: 6,
    name: "Big bet: numerical anomalies, a general law",
    verdict: "Partly open: single cases are published, the general law is not",
    level: 1,
    plain: "Every symmetry in an AI model's math is a place where the computer's finite numbers can break it. The bet is that this is one phenomenon with one law, not a collection of separate bugs, and that the law predicts where any design will fail. Worked example 6 is the founding observation: released models that crash this way, and a free fix.",
    symmetry: "All of them. Each symmetry gives a direction the math cannot see but the computer's arithmetic can.",
    constant: "Each such direction should stay put. Rounding, overflow and Adam together can make it grow.",
    known: [
      { cite: "Liu, Cao, Li and Zhou (2026)", url: "https://arxiv.org/abs/2605.06152", said: "Proved one case. When rounding sets one gradient to exactly zero, a rule that should always hold breaks, and a shared average grows without limit under Adam. They trained their own models, tested no released ones, and give no general rule. They do not connect it to symmetry." },
      { cite: "Cheng and others (2025)", url: "https://arxiv.org/abs/2503.01873", said: "A second case: a large shared offset in attention breaks low-precision arithmetic.", summaryOnly: true },
    ],
    open: "Each paper treats its case alone. I found none that says these are the same thing, ties them to the list of a model's symmetries, or predicts the next case before it is seen. That unifying law is the open part. Others are close, so speed matters.",
    test: "Show that the Liu case and Worked example 6 are the same mechanism on two different symmetries. Then use the rule to predict a third case nobody has reported, and go and find it.",
    use: "It would turn a list of bugs into a field with a name and a law. Idea 2, the crash test, is the tool this law would power.",
  },
  {
    n: 7,
    name: "Big bet: the paid invariance principle",
    verdict: "Partly open: the idea is in print, the measurement is not",
    level: 1,
    plain: "Everything a system keeps constant is either free, because a symmetry guarantees it, or paid, because the system spends work to hold it. The paid ones are what it has at stake. The bet is to turn that sentence into a number that can be measured in a cell and in an AI model.",
    symmetry: "The dividing line itself. If a symmetry explains why something stays constant, it is free. If no symmetry does, something is paying.",
    constant: "Whatever the system holds steady. The measurement is how much work the holding takes.",
    known: [
      { cite: "Ruffini and Castaldo (2026, not peer reviewed)", url: "https://www.preprints.org/manuscript/202607.0418", said: "Already make the free and paid distinction in other words, and argue that holding an identity has an energy cost. Their only test is in a simple grid game. No stakes number, and nothing measured in bacteria or AI. I read the first third of this long paper." },
      { cite: "Kolchinsky and Wolpert (2018)", url: "https://doi.org/10.1098/rsfs.2018.0041", said: "Define agency through the information a system needs to keep itself in existence, using the physics of energy and disorder.", summaryOnly: true },
      { cite: "Lan and others (2012)", url: "https://doi.org/10.1038/nphys2276", said: "Measured the cost in one living system: E. coli spends energy to hold its steady state." },
      { cite: "Gopalakrishnan (2026)", url: "https://arxiv.org/abs/2610.38925", said: "A physics result: a lower limit on the energy needed to hold certain steady states, which depends on whether a conservation law protects them." },
    ],
    open: "The principle as a sentence is not new, and I should be plain about that. What I did not find: a stakes number defined the same way for a cell and an AI model, or any measurement of it in AI. The ownable part is the measurement, not the slogan.",
    test: "Idea 3 is the first experiment: measure what recovery costs an AI model and check it against the bacterial law.",
    use: "A ruler for what any system has at stake. This is the long-term flagship for the basal cognition work, and it carries H4.",
  },
  {
    n: 8,
    name: "Fresh area: does AI break the economy's oldest conservation law?",
    verdict: "Open: nobody has applied this math to AI",
    level: 2,
    plain: "For most of the 1900s, workers took home about the same share of a country's income every year. Mathematicians later showed that this steady share is a conserved quantity, the kind Noether's theorem describes. It holds only while the economy grows in one particular way. AI changes the way it grows, because work itself can now be manufactured as computing power. The question is whether the law breaks, and what is conserved in its place.",
    symmetry: "An economy where capital, labor and output all grow at steady rates looks the same from one year to the next. That sameness is the symmetry.",
    constant: "The share of income paid to workers, known as Bowley's law.",
    known: [
      { cite: "Smirnov and Wang (2024)", url: "https://arxiv.org/abs/2308.02609", said: "Show the wage share is an invariant of a symmetry group, and that the law stops holding when growth has a ceiling.", summaryOnly: true },
      { cite: "Finkle and Smirnov (2026)", url: "https://arxiv.org/abs/2609.01661", said: "Tie the law to steady exponential growth and link its failure to the data after 1980. I read an automatic summary of the full text. It does not mention AI or automation.", summaryOnly: true },
      { cite: "Sato (1981) and Sato and Ramachandran (2014)", url: "https://doi.org/10.1007/978-4-431-54430-2_8", said: "The founding work: Noether-style conservation laws for income and wealth in growth models.", summaryOnly: true },
    ],
    open: "Three searches found no paper that applies this symmetry math to AI, automation or computing power. Economists do study AI and wages, with other tools. The symmetry route is empty.",
    test: "Write the growth model with a third input, computing power that can be built. Work out which symmetry survives and what it conserves. Then check the prediction against the wage-share data from 1980 to now.",
    use: "A law that says what stays fixed in an AI economy, and an early sign of when the old rule is about to fail. It is the math under The Cognition Economy.",
  },
  {
    n: 9,
    name: "Fresh area: a conservation law for the order you teach things",
    verdict: "Open: tested on surveys and AI models, never on teaching",
    level: 2,
    plain: "Ask people two questions and the order changes their answers. Yet one exact combination of the answers does not change with the order, and that was predicted before it was measured. Teaching has order effects too: lesson A then B is not the same as B then A. Nobody has asked whether something is conserved there as well.",
    symmetry: "Swapping the order of two steps.",
    constant: "In surveys: the share of people who give two different answers (yes then no, or no then yes) is the same in both orders. The open question is what plays that role for two lessons.",
    known: [
      { cite: "Wang and Busemeyer (2013), as described by Yearsley", url: "https://my.vanderbilt.edu/jamesyearsley/quantum-cognition/the-quantum-question-equality/", said: "The equality was predicted from a model and then seen in experiments on question order.", summaryOnly: true },
      { cite: "Auditing Question-Order Effects in Large Language Models (2026)", url: "https://arxiv.org/abs/2607.17219", said: "Runs the same test on AI language models and works out which mechanisms pass it.", summaryOnly: true },
      { cite: "Ritter and others (2007), In Order to Learn", url: "https://academic.oup.com/book/10528", said: "A whole book on how lesson order changes learning. It measures which order is better, not whether anything is conserved.", summaryOnly: true },
    ],
    open: "Three searches found no test of an order-invariant quantity in teaching. The risk is plain: the equality may simply fail for learning, because a lesson is not a survey question. A clean failure is still a result worth publishing.",
    test: "Pick two short lessons. Give half a class A then B and the other half B then A, chosen at random. Test both topics at the end and check whether the share who master exactly one of the two is the same in both groups.",
    use: "If it holds, a rule for course design: which lesson pairs can be swapped freely and which cannot. The data would come from my own classrooms.",
  },
  {
    n: 10,
    name: "Fresh area: a Kleiber's law for AI",
    verdict: "Open, and the thinnest of the three",
    level: 2,
    plain: "An elephant is far bigger than a mouse but burns much less energy for each pound of body. Across animals, energy use grows with size by one fixed power. That is Kleiber's law. The question is whether AI models obey a law like it: as models grow, does the energy for each unit of ability follow one fixed power?",
    symmetry: "Scale. If a system works the same way at every size, its numbers must follow a power law.",
    constant: "The exponent: the one number that links size to energy.",
    known: [
      { cite: "Statistical Laws in Complex Systems (2024)", url: "https://arxiv.org/abs/2407.19874", said: "Reviews Kleiber's law and the evidence that no single exponent fits every group of animals.", summaryOnly: true },
      { cite: "Allometric scaling of brain activity explained by avalanche criticality (2025)", url: "https://arxiv.org/abs/2512.10834", said: "Derives the same kind of law for brain activity across mammals.", summaryOnly: true },
    ],
    open: "Two searches found this law studied for animals and brains, and not for AI models. The risk: it could turn out to be a curve through points with no deep cause behind it. I would do this one third.",
    test: "Collect public figures for model size, energy per answer and benchmark score. Fit the exponent. Check whether one exponent holds across model families.",
    use: "A way to forecast the energy bill of the next generation of models, and a direct link between AI and the biology in the basal cognition work.",
  },
];

// Ideas that were already published when checked (1 and 2 January 2027). Read from summaries only.
const DROPPED: [string, string, string][] = [
  ["The balance rule in fine-tuning adapters", "Castin and others (2026)", "https://arxiv.org/abs/2605.31484"],
  ["Lining up two models before merging them", "Zhang and others (2025)", "https://arxiv.org/abs/2502.00264"],
  ["Hiding a 16-bit failure inside a model that looks fine in 32-bit", "Towards Quantization-Adversarial Reparameterizations (NeurIPS 2025)", "https://neurips.cc/virtual/2025/loc/san-diego/128600"],
  ["Proving which model a copy came from", "Zeng and others (2024)", "https://arxiv.org/abs/2312.04828"],
  ["Checking which ways of reading a model give a different answer after a do-nothing change", "Same Function, Different Gradients (2026)", "https://arxiv.org/abs/2611.02052"],
  ["Warning early when an AI agent drifts from its goal", "Goal-Drift Probes (ICML 2026)", "https://icml.cc/virtual/2026/67962"],
  ["Measuring when a team of AI agents acts as one", "Riedl (2026)", "https://arxiv.org/abs/2510.05174"],
  ["Reading conservation laws out of a trained network", "Mototake (2020)", "https://arxiv.org/abs/2001.00111"],
  ["Checking whether exam questions behave differently for people and chatbots", "Assessment Design in the AI Era (2026)", "https://arxiv.org/abs/2603.23682"],
  ["Conservation laws that come from the training data", "arXiv 2606.10913 (2026)", "https://arxiv.org/abs/2606.10913"],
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
        Everything else in this Lab grew from one idea: the balance between queries and keys. These are ten more. Four are focused projects, three are bigger bets, and the last three are fresh areas outside AI theory that I searched before writing down. Before keeping any of them I checked what other researchers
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
        <p className="mt-4 max-w-[66ch] text-lg"><strong>What to notice.</strong> More filled boxes means more room left for new work. Ideas 1 to 4 are focused projects. Ideas 5 to 7 are bigger bets: each aims at a law or a measurement that other people would build on, and each carries more risk. Ideas 8 to 10 are fresh areas outside AI theory, in economics, teaching and energy. I would start with 8, then 9, then 10.</p>
      </div>
      <p className="mt-4 max-w-[66ch] text-base text-mute">
        Checked on 1 and 2 January 2027. This was a search of the published papers, not a full review, so &quot;open&quot; means I found nobody who has done it, not that nobody has. Papers marked &quot;summary only&quot; I read from
        their summary, not in full. None of these ideas has been tested yet.
      </p>
      <details className="group mt-4 max-w-[66ch] rounded-2xl border border-line">
        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden"><span>Ideas I checked and dropped</span><span aria-hidden className="text-mute transition-transform group-open:rotate-180">▾</span></summary>
        <div className="px-5 pb-5 text-lg">
          <p>Each of these looked new until I searched. Someone has already published it, so it is not worth chasing. I read these from their summaries only.</p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            {DROPPED.map(([idea, cite, url]) => (
              <li key={idea}>{idea}: <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline underline-offset-4">{cite}</a></li>
            ))}
          </ul>
        </div>
      </details>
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
