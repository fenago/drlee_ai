// Finds new papers where symmetry meets AI or basal cognition, and runs each one through the same loop
// as the Lab: which symmetry, what must follow from it, what would prove that wrong, and whether it touches an open lead.
// Rules, not a model: every tag can be traced back to words in the paper's abstract.

export type Lane = "ai" | "basal" | "bridge";
export type Paper = {
  id: string;
  title: string;
  authors: string;
  published: string | null;
  lane: Lane;
  symmetry: string;
  follows: string;
  wrongIf: string;
  lead: string;
  status: "new" | "queued" | "tested" | "replicated" | "lead";
  url?: string;
  summary?: string;
};

// One arXiv search per lane, so no lane crowds out the others.
const AI = '(abs:"conservation law" OR abs:"conservation laws" OR abs:"conserved quantity" OR abs:"conserved quantities" OR abs:Noether OR abs:"parameter symmetry" OR abs:"symmetry breaking") AND (cat:cs.LG OR cat:stat.ML OR cat:cs.AI OR cat:cs.CL)';
const BASAL = 'abs:"basal cognition" OR abs:"minimal cognition" OR abs:"diverse intelligence" OR abs:"cellular cognition"';
const BRIDGE = '(abs:Noether OR abs:"conservation law" OR abs:"conservation laws" OR abs:"conserved quantity" OR abs:"conserved quantities") AND (abs:homeostasis OR abs:allostasis OR abs:"active inference" OR abs:"free energy principle" OR abs:"basal cognition" OR abs:agency OR abs:organism)';
const url = (q: string, n: number) => `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(q)}&sortBy=submittedDate&sortOrder=descending&max_results=${n}`;
export const ARXIV_URLS = [url(AI, 40), url(BASAL, 20), url(BRIDGE, 20)];

/** Keeps papers about how learning systems behave, and drops physics papers that only use a network as a solver. */
export function relevant(p: { title: string; summary: string; categories: string[] }) {
  const s = `${p.title} ${p.summary}`;
  if (/basal cognition|minimal cognition|diverse intelligence|cellular cognition/i.test(s)) return true;
  const learning = /gradient (flow|descent)|training dynamic|learning dynamic|optimi[sz]er|\bAdam\b|\bSGD\b|parameter (space|symmetr)|loss landscape|implicit bias|weights? (norm|matri)/i.test(s);
  const solver = /physics[- ]informed|\bPINNs?\b|PDE solver|neural operator|fluid|hydrodynamic|shock/i.test(s);
  if (learning && !(solver && !/training dynamic|learning dynamic|implicit bias/i.test(s))) return true;
  return /homeosta|allosta|active inference|free energy principle|basal cognition|agency|organism/i.test(s) && /noether|conservation law|conserved quantit/i.test(s) && !/spin|magnet|liquid crystal|nematic|quantum/i.test(s);
}

const text = (s: string) =>
  s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const tag = (xml: string, t: string) => text(xml.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1] ?? "");

/** The entries of an arXiv Atom feed. */
export function parseArxiv(xml: string) {
  return Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)).map(([, e]) => {
    const raw = tag(e, "id");
    const id = raw.replace(/^https?:\/\/arxiv\.org\/abs\//, "").replace(/v\d+$/, "").toLowerCase();
    const names = Array.from(e.matchAll(/<name>([\s\S]*?)<\/name>/g)).map((m) => text(m[1]));
    return {
      id,
      title: tag(e, "title").slice(0, 400),
      summary: tag(e, "summary"),
      authors: (names.length > 3 ? `${names.slice(0, 3).join(", ")} and ${names.length - 3} more` : names.join(", ")).slice(0, 400),
      published: tag(e, "published").slice(0, 10) || null,
      categories: Array.from(e.matchAll(/<category term="([^"]+)"/g)).map((m) => m[1]),
    };
  }).filter((p) => /^[0-9a-z./-]{4,40}$/.test(p.id) && p.title.length >= 3);
}

// Each symmetry, the words that point to it, what Noether-style reasoning says must follow, and what would prove that wrong.
const RULES: { name: string; re: RegExp; follows: string; wrongIf: string; aiOnly?: true }[] = [
  { name: "Query/key rescaling", aiOnly: true, re: /\b(query|key)[- ](key|query)|\bQ[-–]K\b|attention (logit|weight)s? .{0,40}scal|reparameteri[sz]/i,
    follows: "The query-minus-key balance is conserved under gradient flow, drifts by exactly η²(|g_q|² − |g_k|²) per plain step, and is free to drift under Adam.",
    wrongIf: "The balance moves under plain gradient descent by more than the per-step formula allows." },
  { name: "Layer rescaling", aiOnly: true, re: /rescal|scale symmetr|homogeneous|balanced(ness)?|layer[- ]wise balance|\bReLU\b/i,
    follows: "Neighbouring layers keep the difference of their squared sizes fixed under gradient flow; finite steps and adaptive optimizers break it.",
    wrongIf: "The layer-size difference drifts under small-step gradient descent." },
  { name: "Rotation", re: /rotation(al)? (symmetr|invarian|equivarian)|orthogonal (group|transform)|SO\(\d\)|\bO\(n\)/i,
    follows: "A rotation symmetry gives an angular-momentum-like conserved matrix; an optimizer that works coordinate by coordinate (Adam) breaks it.",
    wrongIf: "The conserved matrix drifts under plain gradient descent." },
  { name: "Softmax shift", aiOnly: true, re: /softmax|logit shift|shift[- ]invarian|translation invarian/i,
    follows: "Adding the same number to every logit changes nothing, so the gradient along that direction is exactly zero. Anything that moves there is noise or the optimizer, not learning.",
    wrongIf: "The invisible direction moves under plain gradient descent in high precision." },
  { name: "Permutation", aiOnly: true, re: /permutation|neuron swap|re-?basin|relabel/i,
    follows: "Swapping neurons leaves the function unchanged, so trained networks sit on copies of the same solution; aligning the copies should connect them.",
    wrongIf: "Aligned copies still differ in loss by more than noise." },
  { name: "Time translation", re: /energy (conserv|function)|hamiltonian|lagrangian|time[- ]translation|lyapunov|dissipat/i,
    follows: "Rules that don't change over time conserve an energy; friction, noise or learning-rate schedules turn that into a loss that only falls.",
    wrongIf: "The energy-like quantity rises without an outside push." },
  { name: "Setpoint (kept, not free)", re: /homeosta|allosta|set ?point|morphogen|target (shape|morphology)|active inference|free energy principle/i,
    follows: "A living system keeps this quantity steady by spending work, unlike a physical conservation law that comes free from symmetry. The work spent is a measure of what is at stake.",
    wrongIf: "The quantity stays steady with no energy or effort spent to hold it." },
  { name: "Scale invariance", re: /scale[- ]invarian|scale[- ]free|renormali[sz]|power[- ]law/i,
    follows: "If the rules look the same at every scale, the same pattern should show up at every size, with exponents that don't depend on the details.",
    wrongIf: "The exponent changes with the size of the system." },
];

// What our own results leave open. A paper that touches one of these gets flagged, so we check it before claiming anything new.
const LEADS: { re: RegExp; note: string }[] = [
  { re: /key bias|bias (of|in) (the )?keys?|attention bias/i, note: "Touches our lead on the key bias: read before claiming the finding is new." },
  { re: /(adam|adaptive optimi[sz]er).{0,80}(noise|round|precision|epsilon)|(round(ing|-off)|fp16|bf16|low precision).{0,80}(adam|adaptive)/i, note: "Touches our lead that Adam magnifies rounding noise: read before claiming the finding is new." },
  { re: /(noise|round(ing|-off)).{0,80}symmetr|symmetr.{0,80}(noise[- ]only|orbit wander|wander)/i, note: "Studies noise moving a model along a symmetry, close to our open lead: read before claiming it's new." },
  { re: /pythia/i, note: "Uses Pythia checkpoints, the same models as our first experiment: compare numbers." },
  { re: /stake|something to lose|self[- ]preservation|viabilit|precarious/i, note: "Touches the stakes question in our basal cognition work." },
];

const laneOf = (s: string, cats: string[]): Lane => {
  const basal = /basal cognition|minimal cognition|diverse intelligence|cellular cognition|morphogen|homeosta|allosta|active inference/i.test(s);
  const sym = /noether|conserv|symmetr/i.test(s);
  if (basal && sym) return "bridge";
  if (basal || cats.some((c) => c.startsWith("q-bio"))) return "basal";
  return "ai";
};

/** Runs one paper through the loop. */
export function triage(p: ReturnType<typeof parseArxiv>[number]): Paper {
  const s = `${p.title} ${p.summary}`;
  const lane = laneOf(s, p.categories);
  const rule = RULES.find((r) => (!r.aiOnly || lane === "ai") && r.re.test(s));
  const lead = LEADS.filter((l) => l.re.test(s)).map((l) => l.note).join(" ").slice(0, 400);
  return {
    id: p.id,
    title: p.title,
    authors: p.authors,
    published: p.published,
    lane,
    symmetry: rule?.name ?? (lane === "basal" ? "None named yet" : "Not stated"),
    follows: rule?.follows ?? (lane === "basal"
      ? "No symmetry named. Question to ask: what does this system work to keep constant, and what does it spend to keep it?"
      : "No symmetry named in the abstract. Read the paper for one before testing."),
    wrongIf: rule?.wrongIf ?? "Nothing testable yet.",
    lead,
    status: lead ? "lead" : rule ? "queued" : "new",
    url: `https://arxiv.org/abs/${p.id}`,
    summary: p.summary.slice(0, 600),
  };
}
