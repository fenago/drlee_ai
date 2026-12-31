// The free business audit tool (/tools/business-audit). Plain rules, no AI and no server: what people type stays in their browser.

/** How we know a number. The same three labels go on every line of the finished page. */
export const SOURCES = { counted: "Counted", told: "Someone told us", guess: "A guess" } as const;
export type Source = keyof typeof SOURCES;
/** Can someone write down the steps? That decides if AI should do the work, help with it, or stay out of it. */
export const RULES = { same: "Yes, the same every time", mostly: "Mostly, with some exceptions", judgment: "No, it takes judgment" } as const;
export type Rules = keyof typeof RULES;
export const HURT = { 1: "It's a nuisance", 2: "It costs us", 3: "It's a real problem" } as const;
export type Hurt = keyof typeof HURT;

export interface Task { id: string; label: string; /** what gets counted, after "How many" */ unit: string; fix: string; check: string }
export const TASKS: Task[] = [
  { id: "calls", label: "Calls nobody answers", unit: "missed calls", fix: "An AI receptionist answers when nobody can, takes the details or books the visit, and passes anything urgent to a person.", check: "Count missed calls from the phone company's log, and how many got a call back." },
  { id: "leads", label: "New inquiries that wait", unit: "new inquiries", fix: "A first reply is drafted as soon as an inquiry comes in, with times to talk. A person sends it until you trust it.", check: "Take the last ten inquiries and write down how long each one waited." },
  { id: "quotes", label: "Quotes nobody follows up", unit: "quotes with no follow-up", fix: "A short follow-up is drafted a few days after each quote, ready to approve.", check: "List last month's quotes and mark the ones that never got a second message." },
  { id: "typing", label: "Typing the same thing twice", unit: "records typed twice", fix: "The information moves from one system to the other on its own. AI reads the messy ones, and a person checks those.", check: "Count one day's entries and time five of them." },
  { id: "paperwork", label: "Invoices, bills and forms", unit: "documents", fix: "AI reads each document and fills in the fields. A person checks it before it's saved.", check: "Time ten documents from start to finish, including fixing mistakes." },
  { id: "schedule", label: "Booking and scheduling", unit: "bookings and changes", fix: "Customers pick an open time themselves, and reminders go out on their own. This one may not need AI at all.", check: "Count the calls and messages it takes to book one visit." },
  { id: "questions", label: "The same questions, over and over", unit: "repeat questions", fix: "An assistant finds the answer in your own documents and shows where it came from.", check: "Have the team keep a tally for a week and write down the top ten questions." },
  { id: "chasing", label: "Chasing people for documents", unit: "reminders", fix: "A list tracks what's missing for each person and drafts the reminder.", check: "Pick ten open files and count the reminders each one took." },
  { id: "reports", label: "Putting reports together", unit: "reports", fix: "The numbers are pulled together on a schedule, and AI drafts the summary. A person reads it before it goes out.", check: "Time the next report, and ask who reads it. If nobody does, stop making it." },
  { id: "complaints", label: "Complaints and hard conversations", unit: "difficult cases", fix: "AI can gather the history and draft a summary. A person has the conversation.", check: "Read the last ten and look for a cause you can fix." },
];
export const taskById = (id: string) => TASKS.find((t) => t.id === id);

export interface Answer { id: string; /** set when they wrote in their own */ label?: string; count: number; minutes: number; source: Source; rules: Rules; hurt: Hurt }
export interface Audit { business: string; rate: number; answers: Answer[] }

export const hours = (a: Answer) => (a.count * a.minutes) / 60;
export const sayHours = (h: number) => {
  if (h < 1) { const m = Math.round(h * 60); return `${m} minute${m === 1 ? "" : "s"}`; }
  const n = h < 10 ? Math.round(h * 10) / 10 : Math.round(h);
  return `${n.toLocaleString("en-US")} hour${n === 1 ? "" : "s"}`;
};
/** A year of this work at today's pace, over 50 working weeks. Two figures only, because the inputs aren't exact. */
export const yearly = (h: number, rate: number) => {
  const v = h * rate * 50;
  const step = v > 0 ? 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1) : 1;
  return Math.round(v / step) * step;
};
export const labelOf = (a: Answer) => a.label?.trim() || taskById(a.id)?.label || "Something else";

/** Rank by how much it hurts, then how clear the steps are, then hours. Work that takes judgment is never on the main list. */
export function rank(answers: Answer[]) {
  const ease: Record<Rules, number> = { same: 3, mostly: 2, judgment: 0 };
  const full = answers.filter((a) => a.count > 0 && a.minutes > 0);
  const fix = full.filter((a) => a.rules !== "judgment").sort((a, b) => b.hurt * ease[b.rules] - a.hurt * ease[a.rules] || hours(b) - hours(a));
  return { fix: fix.slice(0, 3), later: fix.slice(3), people: full.filter((a) => a.rules === "judgment"), unfinished: answers.length - full.length };
}

export const fixFor = (a: Answer) =>
  taskById(a.id)?.fix ?? (a.rules === "same" ? "The steps don't change, so this may only need a simple automation. Try that before AI." : "AI does the usual cases, and the exceptions go to a person.");
export const checkFor = (a: Answer) => taskById(a.id)?.check ?? "Count it for one week, and time five of them.";
export const proof = (a: Answer) => `${a.count.toLocaleString("en-US")} a week, about ${a.minutes} minute${a.minutes === 1 ? "" : "s"} each. That's ${sayHours(hours(a))} a week.`;

/** Example answers for a made-up business. */
export const SAMPLE: Audit = {
  business: "Example: a 12-person plumbing company", rate: 30,
  answers: [
    { id: "calls", count: 18, minutes: 6, source: "counted", rules: "mostly", hurt: 3 },
    { id: "quotes", count: 12, minutes: 10, source: "counted", rules: "same", hurt: 3 },
    { id: "typing", count: 60, minutes: 4, source: "told", rules: "same", hurt: 2 },
    { id: "reports", count: 1, minutes: 90, source: "guess", rules: "same", hurt: 1 },
    { id: "complaints", count: 3, minutes: 30, source: "told", rules: "judgment", hurt: 2 },
  ],
};

/** The finished page as plain text, to paste into an email or hand to Claude. */
export function asText(x: Audit) {
  const { fix, later, people } = rank(x.answers);
  const one = (a: Answer, i: number) => [
    `${i + 1}. ${labelOf(a)}${i === 0 ? " (start here)" : ""}`,
    `   ${proof(a)} [${SOURCES[a.source]}]`,
    ...(x.rate ? [`   About $${yearly(hours(a), x.rate).toLocaleString("en-US")} a year in time, at $${x.rate} an hour.`] : []),
    `   What could help: ${fixFor(a)}`,
    `   Check first: ${checkFor(a)}`,
  ].join("\n");
  return [
    `Business audit${x.business ? `: ${x.business}` : ""}`,
    ...fix.map(one),
    later.length ? `Later: ${later.map(labelOf).join("; ")}` : "",
    people.length ? `Leave with a person: ${people.map(labelOf).join("; ")}` : "",
    "These figures show the size of the work, done or not. They don't promise savings.",
    "Made with the free audit tool at https://drlee.ai/tools/business-audit",
  ].filter(Boolean).join("\n\n");
}
