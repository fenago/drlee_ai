import { Metadata } from "next";
import Link from "next/link";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import OpenLab from "@/components/research/OpenLab";

const title = "Research: Noether's theorem, AI and basal cognition | DrLee.ai";
const description =
  "Dr. Ernesto Lee's research where three fields meet: Noether's theorem, how AI learns, and basal cognition. Plain-words explanations, a first experiment on real language models, and the questions still open.";

export const metadata: Metadata = { title, description, alternates: { canonical: "/research" }, openGraph: { title, description, url: "/research" } };

// Three fields, and the overlap this research lives in.
function Overlap() {
  const circles = [
    { cx: 150, cy: 150, fill: "#61D8FE", label: "Noether's theorem", sub: "symmetry → what's conserved", lx: 4, ly: 22, anchor: "start" },
    { cx: 250, cy: 150, fill: "#FF5CAD", label: "AI", sub: "how models learn", lx: 396, ly: 22, anchor: "end" },
    { cx: 200, cy: 235, fill: "#7D75F2", label: "Basal cognition", sub: "minds in cells and tissues", lx: 200, ly: 352, anchor: "middle" },
  ];
  return (
    <svg viewBox="0 0 400 380" role="img" aria-label="Three overlapping circles: Noether's theorem, AI and basal cognition. The research sits where all three meet." className="mx-auto w-full max-w-[460px]">
      {circles.map((c) => (
        <circle key={c.label} cx={c.cx} cy={c.cy} r="95" fill={c.fill} fillOpacity="0.2" stroke={c.fill} strokeWidth="2" />
      ))}
      {circles.map((c) => (
        <g key={c.label + "t"} textAnchor={c.anchor}>
          <text x={c.lx} y={c.ly} fill="currentColor" fontSize="15" fontWeight="700">{c.label}</text>
          <text x={c.lx} y={c.ly + 17} fill="currentColor" fillOpacity="0.7" fontSize="12">{c.sub}</text>
        </g>
      ))}
      <circle cx="200" cy="180" r="7" fill="currentColor" />
      <text x="200" y="206" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700">my research</text>
    </svg>
  );
}

const pairs = [
  ["The rules don't care where you are", "Momentum is conserved", "Slide a pool table ten feet over and the balls bounce the same way. So the total push of all the moving balls never changes."],
  ["The rules don't care when it is", "Energy is conserved", "The same experiment works today or next Tuesday. So the total energy never changes, it only moves around."],
  ["The rules don't care which way you face", "Spin is conserved", "Turn the table and nothing changes. So spin is kept, which is why a skater pulling in her arms speeds up."],
];

const plain = [
  ["The idea", "Some changes make no difference, like turning a square a quarter turn. Emmy Noether proved that every change like that comes with something that can never change. AI models have changes like that too, so each one should come with a balance that stays put while the model learns."],
  ["What I do", "I measure those balances in real AI models, from the first step of training to the last. When a balance moves, something other than learning moved it. The balance works like an alarm: it shows what training did that nobody asked for."],
  ["The hypothesis", "Two parts. First: much of what moves those balances isn't learning at all. It's tiny rounding errors in the computer, blown up by the recipe used to train the model. Second, and bigger: a living cell must work to keep itself steady, and AI doesn't. That work is a way to measure what a system has at stake."],
];

const facts = [
  ["Rounding error", "How much the model's answers changed when every query was tripled and every key cut to a third: 0.00000000003, which is only rounding. Tripling only the query changed them by 21.8. The symmetry is real in a real model."],
  ["1 in 3 million", "How closely the math predicted, step by step, how that balance moves during real training with plain gradient descent, in all 24 attention heads of a real Pythia model."],
  ["24 of 24", "Heads where the balance broke by the end of real training with Adam, the optimizer almost everyone uses. At birth it was even. By the end the key side was about 8 times bigger, once its bias is counted."],
  ["1.864", "My number for the most lopsided layer of Pythia 410M. A separate study published in October 2026 reports 1.86. The same answer from two teams means the measurement can be trusted. This number counts the weights alone, where the query side is the larger one."],
];

const questions = [
  ["Which direction does AI training really push, and why?", "The balance broke badly in Pythia 14M to 410M and barely moved in Pythia 1B and GPT-2. One recipe difference is on record: Pythia 1B was trained in a different 16-bit number format (bf16) from its smaller siblings (fp16). Whether that is the cause hasn't been tested."],
  ["Does noise, not learning, move parts of today's AI?", "Part of the key bias can't change a single attention score, so learning never pushes it. Yet it grew 50 times larger than the key weights in Pythia. My small tests point at Adam magnifying rounding noise. The next step is to prove it in the real models."],
  ["What would it take to give an AI something at stake?", "Physics conserves things for free. Life has to spend energy to keep things steady. If an agent had a quantity it must spend effort to hold, and the math could measure that effort, would that be the start of stakes? That's the bridge to basal cognition, and it's the question I care most about."],
];

export default function ResearchPage() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="on-dark bg-[#0B0E17] pb-16 pt-[110px] text-white lg:pt-[128px]">
          <div className="wrap grid items-center gap-10 lg:grid-cols-[7fr_5fr]">
            <div>
              <p className="font-semibold text-aqua">Research</p>
              <h1 className="display mt-3 text-[clamp(2.3rem,1.5rem+2.8vw,3.8rem)]">What must stay the same when a mind learns?</h1>
              <p className="mt-5 max-w-[58ch] text-xl text-white/85">
                My research sits where three fields meet. Noether&apos;s theorem is the physics rule that says: if a change makes no difference, something else can never change. The second field is how AI models learn. The third is basal
                cognition, the study of how even single cells work toward goals. Together they ask one question: when a system learns, what does it keep, what does it lose, and what does it have at stake?
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <OpenLab className="btn-iris" />
                <a href="#noether" className="btn-line !text-white [box-shadow:inset_0_0_0_1.5px_rgba(255,255,255,.5)]">
                  Start with Noether&apos;s theorem
                </a>
              </div>
            </div>
            <div className="text-white">
              <Overlap />
            </div>
          </div>
        </section>

        <section className="wrap py-16 md:py-20">
          <h2 className="display text-3xl md:text-5xl">The research in plain words</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {plain.map(([a, b]) => (
              <div key={a} className="rounded-3xl border border-line bg-card p-6">
                <p className="display text-2xl">{a}</p>
                <p className="mt-3 text-lg">{b}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="noether" className="wrap scroll-mt-24 py-16 md:py-20">
          <h2 className="display text-3xl md:text-5xl">Noether&apos;s theorem in one sentence</h2>
          <p className="mt-5 max-w-[62ch] text-xl">
            <strong>If you can change something and the rules stay the same, then something else can never change.</strong> Emmy Noether worked it out in 1915 and published it in 1918. It sounds small. It turned out to be one of the most
            useful ideas in all of science, because it works in both directions: find a symmetry and you know what&apos;s conserved; find something conserved and you know a symmetry is hiding.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {pairs.map(([a, b, c]) => (
              <div key={b} className="rounded-3xl border border-line bg-card p-6">
                <p className="text-lg text-mute">{a}</p>
                <p className="mt-1 text-lg font-bold text-accent" aria-hidden>↓</p>
                <p className="display text-2xl">{b}</p>
                <p className="mt-3 text-lg">{c}</p>
              </div>
            ))}
          </div>
          <h3 className="display mt-14 text-2xl md:text-3xl">Why it&apos;s a discovery engine</h3>
          <p className="mt-4 max-w-[62ch] text-lg">
            Noether gives scientists a treasure map. When a count comes up short, something is hiding. In 1930, energy seemed to vanish in a kind of radioactive decay. Wolfgang Pauli trusted the conservation law over
            the measurement and predicted an unseen particle, the neutrino. It was found 26 years later. Symmetry thinking of the same kind predicted a missing particle in 1962 and led to quarks.
          </p>
          <p className="mt-4 max-w-[62ch] text-lg">
            The rule is the same every time: <strong>name the symmetry, work out what must be conserved, predict what else must be true, and look for the gap.</strong> My work applies that loop to AI and to living
            systems.
          </p>
        </section>

        <section className="border-y border-line bg-card">
          <div className="wrap py-16 md:py-20">
            <h2 className="display text-3xl md:text-5xl">Why AI is a good place to use it</h2>
            <div className="mt-8 grid gap-10 lg:grid-cols-2">
              <div className="text-lg">
                <p className="max-w-[58ch]">
                  Training an AI model is motion. Millions of numbers, the weights, move a little at every step, pushed downhill by the error the model makes. That motion follows rules, and those rules have symmetries,
                  so Noether applies.
                </p>
                <p className="mt-4 max-w-[58ch]">
                  Here is one. Inside every attention head, the model scores how much each word should look at each other word by multiplying a <strong>query</strong> by a <strong>key</strong>. Make the query 3 times
                  bigger and the key 3 times smaller, and every score stays exactly the same. The model says exactly the same thing.
                </p>
                <p className="mt-4 max-w-[58ch]">
                  That&apos;s a symmetry. Noether says it comes with something conserved: <strong>the size of the query minus the size of the key.</strong> If training follows the smooth, ideal path, that balance can
                  never move. If it does move, something other than learning is moving it.
                </p>
              </div>
              <figure className="rounded-3xl border border-line bg-paper p-6">
                <svg viewBox="0 0 420 200" role="img" aria-label="Query times 3 and key divided by 3 give the same score" className="w-full">
                  <g fontSize="15" fill="currentColor" textAnchor="middle">
                    <rect x="20" y="30" width="90" height="40" rx="10" fill="#61D8FE" fillOpacity=".25" stroke="#61D8FE" />
                    <text x="65" y="56">query</text>
                    <text x="135" y="56">×</text>
                    <rect x="160" y="30" width="90" height="40" rx="10" fill="#FF5CAD" fillOpacity=".25" stroke="#FF5CAD" />
                    <text x="205" y="56">key</text>
                    <text x="280" y="56">=</text>
                    <text x="350" y="56" fontWeight="700">score</text>
                    <rect x="5" y="120" width="120" height="48" rx="10" fill="#61D8FE" fillOpacity=".25" stroke="#61D8FE" />
                    <text x="65" y="150">query × 3</text>
                    <text x="135" y="150">×</text>
                    <rect x="170" y="128" width="70" height="32" rx="8" fill="#FF5CAD" fillOpacity=".25" stroke="#FF5CAD" />
                    <text x="205" y="150">key ÷ 3</text>
                    <text x="280" y="150">=</text>
                    <text x="350" y="150" fontWeight="700">same score</text>
                  </g>
                </svg>
                <figcaption className="mt-3 text-base text-mute">The model can&apos;t tell these two apart. Noether says that blindness comes with a balance that should never move.</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="wrap py-16 md:py-20">
          <h2 className="display text-3xl md:text-5xl">The first experiment: I checked it on real models</h2>
          <p className="mt-5 max-w-[62ch] text-lg">
            EleutherAI trained a family of language models called Pythia in the open and saved snapshots from the first step to the last. I downloaded them and measured that balance in every attention head, then
            tested the math in a controlled model of my own. Here is what came out, with what each number means.
          </p>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {facts.map(([n, t]) => (
              <div key={n} className="border-t border-line pt-5">
                <p className="display text-4xl text-accent md:text-5xl">{n}</p>
                <p className="mt-3 max-w-[52ch] text-lg">{t}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 max-w-[62ch] text-lg">
            I also wrote down five predictions before looking at the data they were tested on. Two held, one held partly and two failed. Four more came from the math itself and all held. The failures taught as much
            as the passes, and the full scoreboard is in the Lab.
          </p>
        </section>

        <section className="on-dark bg-plum text-white">
          <div className="wrap py-16 md:py-20">
            <h2 className="display text-3xl md:text-5xl">The part that&apos;s missing</h2>
            <p className="mt-5 max-w-[62ch] text-xl text-white/85">Two things are missing. One is a gap in the result. The other is a gap in AI itself, and it&apos;s the reason this research exists.</p>
            <div className="mt-10 grid gap-10 lg:grid-cols-2">
              <div>
                <h3 className="display text-2xl text-aqua">1. Something moved that learning can&apos;t move</h3>
                <p className="mt-4 text-lg text-white/85">
                  When the balance broke in Pythia, I expected the key weights to be the cause. They weren&apos;t. Almost all of the growth was in the key&apos;s <strong>bias</strong>, in a part of it that attention
                  can&apos;t use at all. Adding any amount there changes no score, so the honest learning signal along that direction is exactly zero. Learning should never move it. Yet in Pythia 14M it grew about 50
                  times larger than the key weights.
                </p>
                <p className="mt-4 text-lg text-white/85">
                  My best explanation: Adam, the optimizer, divides each update by how big that number&apos;s recent signals were. When the true signal is zero, all that&apos;s left is rounding noise, and Adam scales
                  that noise up to a full step. In a small test, starting that bias at zero, Adam moved it about a million times more than plain gradient descent did.
                </p>
                <p className="mt-4 text-lg text-white/85">
                  <strong>What&apos;s still missing:</strong> proof that this is what happened inside Pythia, and why Pythia 1B didn&apos;t do it. Its one documented difference is the 16-bit number format it trained in. A June 2026 paper shows that Adam drifts along
                  directions a model can't see, in general. Not yet shown: that this is what grew the key bias in real pretrained models, or that its size depends on rounding precision. That makes it a lead, not yet a discovery.
                </p>
              </div>
              <div>
                <h3 className="display text-2xl text-rosa">2. AI has nothing at stake</h3>
                <p className="mt-4 text-lg text-white/85">
                  In physics, symmetry hands you a conserved quantity <strong>for free</strong>. Nothing has to work to keep energy constant. Living things are different. A cell has to spend energy every second to keep
                  its chemistry, its voltage and its shape where they belong. If it stops spending, it stops being alive. Basal cognition, the study of goal-seeking below the level of the brain, shows that even single
                  cells and tissues act to defend targets like these.
                </p>
                <p className="mt-4 text-lg text-white/85">
                  Today&apos;s AI has no quantity it must pay to keep. It can&apos;t lose anything. I think that&apos;s what&apos;s missing in AI: <strong>stakes</strong>, meaning what a system has to lose.
                </p>
                <p className="mt-4 text-lg text-white/85">
                  Noether gives a way to make that precise. Find what a system holds steady. If symmetry holds it for free, nothing is at stake. If the system has to spend effort to hold it, the effort it spends is a
                  measure of its stakes. That&apos;s my hypothesis, not a result yet, and it&apos;s what the next experiments test: agents built with a basal architecture that have something they must work to keep.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="wrap py-16 md:py-20">
          <h2 className="display text-3xl md:text-5xl">The open questions</h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {questions.map(([q, a]) => (
              <div key={q} className="rounded-3xl border border-line bg-card p-6">
                <p className="display text-xl">{q}</p>
                <p className="mt-3 text-lg">{a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-line bg-card">
          <div className="wrap grid items-center gap-8 py-16 lg:grid-cols-[7fr_5fr]">
            <div>
              <h2 className="display text-3xl md:text-4xl">Open the Lab</h2>
              <p className="mt-4 max-w-[58ch] text-lg">
                Signed-in members can run the experiment themselves in the browser, read every prediction card, see the scoreboard, and use the Radar, which goes out to arXiv, finds new papers in these three fields, and
                runs each one through the same loop: which symmetry, what must follow, what would prove it wrong, and whether it touches an open question.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <OpenLab className="btn-ink" />
              <Link href="/catalog" className="btn-line">
                See the masterclasses
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
