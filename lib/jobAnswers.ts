// Answer pages for "Will AI replace <job>?", one for each of the 15 jobs scored in Dr. Lee's paper.
// Served at /will-ai-replace/<job>. The points and scores come from lib/jobScore.ts, so they can't drift from the tool.
//
// Rules for adding a page:
// - Put the plain answer first, with no numbers in it. A reader who has never heard of the paper must get it on a phone.
// - If a number appears later, the same sentence says what it means. No "points", tiers or 0.67.
// - The score is a ceiling, not a forecast. Never write that a job will or won't disappear.
// - Every number needs a source in `sources`. Read the source again before changing `checked`.
// - Write about this job only. If a sentence would fit any other job on the list, cut it.

export type JobAnswer = {
  /** The job's slug in lib/jobScore.ts. */
  job: string;
  /** Plural, as it reads in "Will AI replace ___?" */
  people: string;
  /** One line for the list of jobs. */
  hook: string;
  description: string;
  answer: string;
  /** Why this job gets these points, for each piece it has points in. */
  pieces: Partial<Record<"K" | "I" | "P" | "A" | "C" | "T" | "R", string>>;
  reach: string[];
  person: string[];
  evidence: { title: string; text: string[] };
  moves: [title: string, text: string][];
  questions: [string, string][];
  course: { slug: string; why: string };
  near: string[];
  sources: [string, string][];
  published: string;
  checked: string;
};

const day = { published: "2026-12-23", checked: "2026-12-23" };
const BLS = "https://www.bls.gov/ooh/";
const bls = (name: string, path: string): [string, string] => [`U.S. Bureau of Labor Statistics: ${name}`, BLS + path];
const doctors = bls("physicians and surgeons", "healthcare/physicians-and-surgeons.htm");
const developers = bls("software developers", "computer-and-information-technology/software-developers.htm");
const teachers = bls("postsecondary teachers", "education-training-and-library/postsecondary-teachers.htm");
const jama: [string, string] = ["Goh and others, JAMA Network Open, 2024", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11519755/"];
const stanford: [string, string] = ["Brynjolfsson, Chandar and Chen, Stanford, revised August 2026", "https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/"];
const indeed: [string, string] = ["Indeed Hiring Lab, July 2025", "https://hiringlab.indeed.com/2025/07/30/experience-requirements-have-tightened-amid-the-tech-hiring-freeze/"];
const copilot: [string, string] = ["Peng and others, GitHub Copilot experiment, 2023", "https://arxiv.org/abs/2302.06590"];
const metr: [string, string] = ["METR, July 2025", "https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/"];
const metrUpdate: [string, string] = ["METR update, February 2026", "https://metr.org/blog/2026-02-24-uplift-update/"];

export const jobAnswers: JobAnswer[] = [
  {
    job: "family-doctor",
    people: "family doctors",
    hook: "AI can suggest what's wrong. You still examine, decide and follow through.",
    description: "AI is good at working out what symptoms could mean. It can't examine a patient or take responsibility. What changes for family doctors, and what to do now.",
    answer: "Unlikely, but your day will change. AI is already good at working out what a set of symptoms could mean. It can't examine a patient, take responsibility for the treatment, or be the person who has known them for ten years.",
    pieces: {
      K: "Knowing medicine that patients don't: drug interactions, guidelines, what's common and what's dangerous.",
      I: "Turning a history, some symptoms and a page of lab results into a diagnosis and a plan.",
      P: "Ordering the tests, writing the prescription and choosing the specialist.",
      C: "The degree, the state license and the board certification that let a doctor practice and bill.",
      T: "The physical exam, the injection, the small procedure in the office.",
      R: "Years with the same patients, and answering for what happens to them.",
    },
    reach: ["Listing what a set of symptoms could be, including the rare things", "Drafting the visit note, the referral letter and the reply to a patient's message", "Summing up a thick chart before the patient walks in"],
    person: ["Feeling the lump, hearing the chest, noticing what the patient isn't saying", "Deciding with a patient who has three conditions and one set of priorities", "Taking responsibility when the answer isn't clear"],
    evidence: {
      title: "The best test so far had a surprise in it",
      text: [
        "In a trial published in 2024, 50 doctors worked through written cases. Half could use an AI chatbot. It barely helped: they scored 76%, against 74% for the doctors without it, a gap too small to count. The AI working alone did clearly better than the doctors without it, by 16 percentage points.",
        "So the AI was good at the case on paper, and the doctors hadn't yet learned how to use it. These were written cases, though, with the facts already gathered. In a real visit, gathering them is much of the work.",
        "Demand is still growing. The Bureau of Labor Statistics expects 3% more family medicine jobs by 2035.",
      ],
    },
    moves: [
      ["Ask for a second list, not an answer", "Write down your own diagnosis first. Then ask the AI what you might be missing and what would rule it out. You keep the call and catch the gap."],
      ["Win back the note", "Let AI draft the paperwork and spend those minutes on the patient. Use a tool your practice has approved for patient records."],
      ["Do more of what needs a body", "Exams, small procedures and knowing patients for years are what AI reaches least. A practice built on quick question-and-answer visits is the exposed one."],
    ],
    questions: [
      ["Is a family doctor more exposed than a surgeon?", "Yes, somewhat. More of a surgeon's pay is for skilled work by hand, and AI reaches little of that."],
      ["Should I still go to medical school?", "This page can't tell you that. It covers what AI could do, not how many doctors will be hired. If you do go, get good at the exam, the conversation and checking an AI's work."],
      ["Can I use a chatbot in place of my doctor?", "Use it to get ready for a visit: what to ask, what to mention. It can't examine you, it doesn't know what you left out, and nobody answers for it if it's wrong."],
    ],
    course: { slug: "answers-with-receipts", why: "You build an assistant that answers from documents you choose and shows the page each answer came from. That's the habit medicine needs from AI." },
    near: ["nurse-practitioner", "surgeon"],
    sources: [jama, doctors],
    ...day,
  },
  {
    job: "surgeon",
    people: "surgeons",
    hook: "AI can read the scan. Your hands still do the operation.",
    description: "A robot has done part of an operation on its own, in a lab. See what AI can already take off a surgeon's desk, and what still needs a surgeon's hands.",
    answer: "Not on today's evidence. AI can read the scan and write up the notes. Operating on a living person, where every body is different and things go wrong, is still your work.",
    pieces: {
      K: "Anatomy, disease and the evidence on which operation works for whom.",
      I: "Reading the scan and deciding whether to operate at all.",
      P: "Running the pathway: work-up, theater, recovery and follow-up.",
      C: "Board certification and hospital privileges, without which nobody lets you near a scalpel.",
      T: "The operation itself, on a body that never looks quite like the textbook.",
      R: "A patient's trust before they go under, and answering for the outcome afterwards.",
    },
    reach: ["Marking up scans and planning an approach before the operation", "Drafting the operation note and the discharge letter", "Pulling together the evidence for operating against waiting"],
    person: ["Handling the bleed that wasn't on the scan", "Deciding to stop, or to change the plan halfway", "Telling the family"],
    evidence: {
      title: "What the robot did, and didn't do",
      text: [
        "In July 2025, a Johns Hopkins team reported a robot that learned from videos of surgeons. It carried out one phase of a gallbladder removal on eight pig gallbladders it had never seen, with no human doing the work.",
        "The researchers were clear about the limits. They said much more work is needed before live animals and then people, where bodies vary and tissue is inflamed. The robots in most hospitals today are different. A surgeon moves every arm.",
        "The Bureau of Labor Statistics expects 4% more surgeons by 2035, about the same as the average job.",
      ],
    },
    moves: [
      ["Hand over the desk, keep the table", "A good part of your pay is for knowing and working things out, and AI can help with most of that. Let it draft notes, letters and summaries, so your time goes to operating and to patients."],
      ["Get in the room when tools are chosen", "Somebody at your hospital will decide which AI plans operations and flags risks. It should be someone who knows what a bad plan looks like."],
      ["Treat the consult as part of the craft", "When a patient arrives with an AI's opinion, explaining why you'd do something else is the part they remember."],
    ],
    questions: [
      ["Isn't robotic surgery already AI?", "Mostly not. In the usual system the surgeon controls the instruments from a console. The robot steadies and scales the movements. It doesn't decide them."],
      ["Which surgeons are most exposed?", "The ones paid mainly for opinions and second reads. A surgeon who operates all week is less exposed."],
      ["If hands are safe, why isn't the number lower?", "Because operating is only part of what a surgeon is paid for. Knowing medicine and deciding what to do are a bigger part, and AI is good at those."],
    ],
    course: { slug: "ai-for-decision-makers", why: "Two days to a 90-day AI plan and a first working agent. It suits a surgeon who has to judge what the hospital is about to buy." },
    near: ["family-doctor", "nurse-practitioner"],
    sources: [["Johns Hopkins University, July 2025", "https://hub.jhu.edu/2025/07/09/robot-performs-first-realistic-surgery-without-human-help/"], ["The study, Science Robotics, 2025", "https://www.science.org/doi/10.1126/scirobotics.adt5254"], doctors],
    ...day,
  },
  {
    job: "nurse-practitioner",
    people: "nurse practitioners",
    hook: "A fast-growing job where AI takes on more of the paperwork.",
    description: "Nurse practitioner jobs are growing fast, and AI is changing how the work gets done. See what it can take on, what still needs you, and what to do next.",
    answer: "It doesn't look that way. This is one of the fastest-growing jobs around, because more people need care. But AI will change how you do it, starting with paperwork and working out what's wrong.",
    pieces: {
      K: "Clinical knowledge across a wide range of everyday conditions.",
      I: "Assessing, diagnosing and choosing the treatment.",
      P: "Prescriptions, referrals and keeping long-term patients on track.",
      C: "National certification and state practice authority. It's a bigger share here than for any other medical job in the paper.",
      T: "Exams, vaccinations, wound care and small procedures.",
      R: "Being the person a patient actually sees each time.",
    },
    reach: ["Working through the likely causes of a common complaint", "Drafting care plans and plain-language instructions to take home", "Flagging which long-term patients are overdue or drifting"],
    person: ["Spotting that a patient isn't taking the medicine, and why", "The hands-on exam", "Signing for the plan under your own license"],
    evidence: {
      title: "AI can help with a lot of it, and it's still growing",
      text: [
        "How can both be true? One is about how the work gets done. The other is about how many people need care. The Bureau of Labor Statistics expects 41% more nurse practitioner jobs by 2035, against 3% for all jobs.",
        "It points to an aging population, more long-term illness, and states letting advanced practice nurses do more. That's about 137,800 more nurse practitioners.",
      ],
    },
    moves: [
      ["Keep the same patients for years", "Knowing someone over time is what AI can do least. The more of your week that is, the safer you are."],
      ["Let AI write the handout", "Ask for the instructions at a sixth-grade reading level, in the patient's language. Then check every line. It takes a minute and patients use them."],
      ["Know your state's rules before a tool tests them", "A good part of what you're paid for is your license to practice. Know who signs, who supervises and who is responsible when software suggests the treatment."],
    ],
    questions: [
      ["Will AI let clinics hire fewer nurse practitioners?", "It could let each one see more patients. The projection still shows strong growth, because the demand for care is growing too. Nobody can promise how that balances in your clinic."],
      ["Does this cover registered nurses?", "No. A registered nurse does more hands-on care, so AI reaches less of the job. The tool has a separate answer for it, which is an estimate and not from the paper."],
      ["Is it a safe career to train for?", "Nobody can promise that. The outlook for jobs is strong. The tasks inside the job will change, so learn to use AI and to catch its mistakes while you train."],
    ],
    course: { slug: "put-claude-on-the-payroll", why: "An intro that starts with handing off real desk work and learning when to trust it. No coding needed." },
    near: ["family-doctor", "surgeon"],
    sources: [bls("nurse practitioners", "healthcare/nurse-anesthetists-nurse-midwives-and-nurse-practitioners.htm")],
    ...day,
  },
  {
    job: "software-developer",
    people: "software developers",
    hook: "AI writes a lot of the code. You decide what to build and fix what breaks.",
    description: "AI writes a lot of code now. Deciding what to build and fixing it when it breaks still take a person. Who is under pressure, and what to learn next.",
    answer: "Not the whole job. AI already writes a lot of the code. Working out what to build, checking that it's right, and fixing it when it breaks still take a person. The first job is getting harder to land, though.",
    pieces: {
      K: "Languages, frameworks and how this particular system fits together.",
      I: "Turning what someone wants into code that does it.",
      P: "Reviews, releases, sprints and approvals. It turned out bigger than experts guessed.",
      A: "Permission to touch the systems that matter.",
      C: "The degree. It counts for less here than in medicine or law.",
      T: "Debugging and performance work, where you have to get in there and find out.",
      R: "Being trusted by the team, and owning the outage.",
    },
    reach: ["Writing the first version of a well-described feature", "Tests, boilerplate, and moving code from one framework to another", "Explaining code nobody remembers writing"],
    person: ["Finding out what the customer actually needs", "Choosing between two designs that will both hurt later", "Being on call"],
    evidence: {
      title: "What the research says so far",
      text: [
        "I checked this job two ways. Expert judgment said AI could reach 62 out of 100. Then I had an AI model sort 78 real tasks from a U.S. Department of Labor database, and that gave 61. They agree on the total, though not on every part of the mix.",
        "The research on speed is mixed. In a 2023 experiment, developers with GitHub Copilot finished a set task 55.8% faster. In early 2025, 16 experienced developers working on their own projects took 19% longer with AI. The same group, METR, said in 2026 that developers are probably faster with today's tools, but that its newer data was too weak to say by how much.",
        "Meanwhile the Bureau of Labor Statistics expects about 174,700 more developer jobs by 2035.",
      ],
    },
    moves: [
      ["Write the spec before the prompt", "A page that says what the software must do, and how you'll know it works, is worth more than a clever prompt. It's also the skill that survives a change of tools."],
      ["Become the one who checks", "AI makes more code. Someone has to say whether it's right. Get good at tests, review and reading code you didn't write."],
      ["Talk to a user this week", "The nearer you are to the problem, the less of your job is work AI can do alone."],
    ],
    questions: [
      ["Which level is most at risk?", "Junior and mid-level, by expert judgment. Senior and principal engineers are less exposed. But when I tried to measure the levels from federal task data, the order came out the other way round, so I'm less sure about the levels than about the job as a whole."],
      ["Is computer science still worth studying?", "The projected growth says there will be work. The hiring data says the first job is harder to get. Study it if you like building, and leave with things you've shipped, not only grades."],
      ["Hasn't programming been declared dead before?", "Many times: with high-level languages, with visual tools, with no-code. Each time the work grew. That's a reason for caution about big predictions, not proof about this one."],
    ],
    course: { slug: "the-10x-developer", why: "You go from a first sentence to a live app with Claude Code, including the testing and review that keep you in charge." },
    near: ["junior-software-engineer", "mid-level-software-engineer", "senior-software-engineer", "principal-engineer"],
    sources: [developers, copilot, metr, metrUpdate],
    ...day,
  },
  {
    job: "junior-software-engineer",
    people: "junior software engineers",
    hook: "The hardest part now is landing the first job.",
    description: "The small coding tasks juniors used to start on are what AI does best. See what the hiring data shows, and how to get your first job anyway.",
    answer: "Some of the work, yes. The small, clear tasks that used to be your first job are what AI does best, so getting hired is harder than it was. Junior engineers who can show working software and catch AI's mistakes have the best case to make.",
    pieces: {
      K: "Not much yet. You've just started, and the paper counts it that way.",
      I: "Turning a ticket into working code. It's most of the job, and it's what AI does best.",
      C: "A recent degree or bootcamp certificate, which gets you the interview.",
      T: "Hands-on debugging and getting things to actually run.",
      R: "Very little so far. Nobody has worked with you for years.",
    },
    reach: ["The small, well-described ticket that used to be your first month", "Reading the documentation and trying the example", "Writing the first round of tests"],
    person: ["Noticing that the ticket asks for the wrong thing", "Learning this company's system well enough to be useful at 2 a.m.", "Asking the question everyone else was too embarrassed to ask"],
    evidence: {
      title: "What the hiring numbers show",
      text: [
        "Stanford researchers follow payroll records for millions of U.S. workers. In their August 2026 update, workers aged 22 to 25 in the jobs most exposed to AI stood 19% below where they'd be had they kept pace with people their age in less exposed jobs. Experienced workers showed no such gap. The researchers say it comes mainly from less hiring, not more layoffs.",
        "Job ads tell a similar story. Indeed found the share of tech postings asking for at least five years of experience rose from 37% in mid-2022 to 42% in mid-2025.",
        "AI isn't the only suspect. Interest rates and a hiring boom that ended also hit tech in those years, and the paper says so too.",
      ],
    },
    moves: [
      ["Ship something strangers use", "A live app with ten real users proves what a class project can't: that you can find a problem, fix it and keep it running."],
      ["Show how you check AI's work", "Everyone applying can generate code. Bring one example where the AI was wrong, how you caught it, and the test you wrote so it can't happen again."],
      ["Aim for the job next to the code", "Support engineering, testing, internal tools and small companies put you close to users early. That's work AI can't do alone."],
    ],
    questions: [
      ["Should I still learn to code?", "Yes, if you want to build things. You can't check work you don't understand. Spend less time memorizing syntax and more on reading code, testing it and deciding what to build."],
      ["Are companies still hiring juniors?", "Yes, but it's harder. The overall outlook for developers is growth, and the pressure sits on the first rung. Expect to be asked what you've built."],
      ["Isn't it a bad idea to stop hiring beginners?", "Many senior engineers think so, because every senior was once a junior. That argument may win in time. It doesn't help you this month, so build the proof."],
    ],
    course: { slug: "ship-ready-ai-development", why: "You write a one-page spec, turn it into tests, and have coding agents build exactly that. It's the work above the ticket." },
    near: ["mid-level-software-engineer", "software-developer"],
    sources: [stanford, indeed, developers],
    ...day,
  },
  {
    job: "mid-level-software-engineer",
    people: "mid-level software engineers",
    hook: "The squeeze is here, and there's a way up.",
    description: "You turn designs into good code, and now AI does too. See why mid-level engineers feel the squeeze, and how to move toward the work AI can't do.",
    answer: "The job may last, but this is where the pressure is. You've learned to turn a design into good code, and so has AI. What it hasn't learned is why your system works the way it does, and what to do next. That's what to build on.",
    pieces: {
      K: "You know the stack well, and some of the odd corners of the codebase.",
      I: "Turning someone else's design into a working feature. It's the biggest part of the job.",
      P: "Some say over reviews and releases, but not much.",
      C: "The degree still counts a little.",
      T: "Real debugging skill, the same share as a junior.",
      R: "A few people trust you. Not yet the whole team.",
    },
    reach: ["Building the feature once the design is agreed", "Refactoring, migrations and upgrades with clear rules", "A first pass at reviewing someone else's change"],
    person: ["Knowing which old decision will bite this new feature", "Pushing back on a deadline, with reasons", "Bringing a junior up to speed"],
    evidence: {
      title: "Why the middle gets squeezed",
      text: [
        "My paper predicts that the two ends of the ladder hold on or adjust, and the middle takes the squeeze. New people come in at a new price, seniors use AI to do more, and the engineer who only turns designs into code gets compared with a tool that does the same.",
        "It's a prediction, and it isn't settled. When I tried to measure it from federal task data, senior engineers came out slightly more exposed than mid-level ones. That data lists tasks and not who spends time on them, which may be why.",
        "Job ads lean its way. On Indeed, the share of tech postings open to people with two to four years of experience fell from 46% to 40% between mid-2022 and mid-2025.",
      ],
    },
    moves: [
      ["Own one system from end to end", "Pick a service, learn its history, and become the person who answers for it. That's knowledge and trust AI doesn't have."],
      ["Write down one decision a month", "One page: the options, what you chose and what would change your mind. It's what senior engineers are paid for, and you can start without the title."],
      ["Run the agents", "Give well-specified work to coding agents and spend your time on the spec and the review. You'll learn a lead's job on a small scale."],
    ],
    questions: [
      ["What separates mid-level from senior here?", "What the pay is for. About half of a mid-level engineer's extra pay is for turning designs into code. For a senior it's about a quarter. The rest is knowing the system, hard debugging, running reviews and being trusted."],
      ["Should I move into management?", "Only if you want to. The principal engineer is the least exposed on the ladder, and that's usually not a management job. What helps is responsibility, and you can take that on as an engineer."],
      ["Does this mean I'll be laid off?", "No. It shows how much of the work AI could do at most. What happens depends on your company, your system and what you take on next."],
    ],
    course: { slug: "decode-any-codebase", why: "You learn to map software you didn't write and change it without breaking it. That's what senior engineers get paid for." },
    near: ["senior-software-engineer", "junior-software-engineer", "software-developer"],
    sources: [indeed],
    ...day,
  },
  {
    job: "senior-software-engineer",
    people: "senior software engineers",
    hook: "Your judgment matters more than your typing.",
    description: "Writing code is only part of a senior engineer's job. See which parts AI can take on, what a study of experienced developers found, and what to do next.",
    answer: "Not on today's evidence. Writing code is only part of what you're paid for. The rest is judgment, finding the hard bugs, and being the person people ask. AI may even make a good senior more useful.",
    pieces: {
      K: "Deep knowledge of this codebase and how it got this way.",
      I: "Still writing code, but it's a quarter of the value and no longer half.",
      P: "Setting the review bar and deciding what's ready to ship.",
      T: "System design, performance, and finding the bug that happens once a week.",
      R: "Mentoring, and working across teams who believe you.",
    },
    reach: ["The prototype you'd have built to test an idea", "Reading a large unfamiliar codebase and giving you a map", "The long, dull migration, with you checking"],
    person: ["Knowing the outage isn't where the alert says it is", "Deciding what not to build", "Telling a vice president the date won't hold"],
    evidence: {
      title: "When experienced developers used AI, it wasn't simple",
      text: [
        "In early 2025, the research group METR gave 16 experienced developers 246 real tasks from projects they knew well. With AI, they took 19% longer. One reading is that the deeper you know a system, the less an outside helper adds.",
        "That was early 2025. In February 2026, METR said experienced developers are likely sped up by newer tools, but that its new data was only weak evidence, partly because many developers no longer wanted to take part if it meant working without AI.",
        "On jobs, the same Stanford payroll study that found a gap for young workers in exposed jobs found no comparable gap for experienced ones.",
      ],
    },
    moves: [
      ["Measure your own speed", "Time ten tasks with AI and ten without. Where it helps, use it. Where it costs you, stop. Your own numbers beat any headline."],
      ["Write the standard, not the review", "You can't read everything the agents produce. Turn your taste into tests, rules and examples that run on every change."],
      ["Keep teaching", "Trust is something AI can't earn for you. Pairing with a junior builds it, and it's the only way your team gets its next senior."],
    ],
    questions: [
      ["Will one senior with AI replace a team?", "One senior can do more than before. A system still needs people who understand it, share the on-call and disagree with each other. Expect smaller teams in some places, not a team of one everywhere."],
      ["How sure is this?", "Not completely. Expert judgment says seniors are much less exposed than mid-level engineers. Federal task lists put them slightly above. Those lists say what tasks exist, not who spends their week on them, so the question is still open."],
      ["What would make me less safe?", "Drifting back to writing code from other people's designs. AI does more of that work every year."],
    ],
    course: { slug: "evaluation-stack", why: "You build the tests and the scorecard that show whether AI output is good enough. That's a senior's judgment, written down so it runs without you." },
    near: ["principal-engineer", "mid-level-software-engineer", "software-developer"],
    sources: [metr, metrUpdate, stanford],
    ...day,
  },
  {
    job: "principal-engineer",
    people: "principal engineers",
    hook: "The safest job on the software ladder.",
    description: "Principal engineers are paid for decisions people trust, and AI can't earn that trust. See what it can take on, and where the job can still slip.",
    answer: "It's the safest job on the software ladder. You're paid mostly for decisions people trust and for answering when they go wrong. AI can draft the design. It can't get twelve teams to follow it.",
    pieces: {
      K: "Knowing how the big systems work and how they fail.",
      I: "Some design work of your own, but it's a small part now.",
      P: "Steering how work moves across many teams.",
      T: "Going deep when something is truly broken.",
      R: "People follow your call, and you answer for it. The biggest piece by far.",
    },
    reach: ["Drafting the design document from your notes", "Comparing three architectures on paper", "Summing up what twelve teams wrote this week"],
    person: ["Getting two teams that don't trust each other to agree on an interface", "Betting a year of work on a direction", "Standing up after the failure and saying what changes"],
    evidence: {
      title: "This one is the least certain",
      text: [
        "Experts and data disagree here. Expert judgment says principals are the safest engineers, with AI reaching 41 out of 100. Sorting federal task descriptions said 65, the most exposed and not the least.",
        "The paper's explanation is that the task list has an entry for designing system architecture, but no entry for being believed. Principals get matched to the design tasks, which look like work AI can do. The trust that makes the design happen isn't on the list. That's reasonable, and it still needs better data to settle.",
        "The practical reading is simple. If your value is the documents you write, you're more exposed than this page suggests. If it's what people do because you said so, you're safer.",
      ],
    },
    moves: [
      ["Decide where agents may act alone", "Someone has to say which systems an AI agent can change, who approves it and how it's undone. That's a principal's decision, and few companies have made it."],
      ["Spend your trust on purpose", "Pick the one cross-team problem nobody owns, and own it. It adds to the piece AI reaches least."],
      ["Stay close enough to smell smoke", "Part of your value is going deep yourself. Debug something real every month, or your judgment goes stale."],
    ],
    questions: [
      ["Can AI do software architecture?", "It can propose sensible designs, and compare them well. It can't know which team will actually maintain the thing, or carry the blame if it's wrong."],
      ["Does AI help principals more than juniors?", "The paper predicts so: it calls AI a multiplier for senior and principal engineers. It's a prediction, with some early support from the hiring data for younger workers."],
      ["How do I know if I'm one of the safe ones?", "Look at last week's calendar, not your job description. If most of it was writing documents and code, you're more exposed. If most of it was getting people to agree, you're less."],
    ],
    course: { slug: "agentic-systems", why: "You build an agent with tools, memory, planning and brakes, with no framework in the way. After that you can set the rules for everyone else's." },
    near: ["senior-software-engineer", "software-developer"],
    sources: [stanford],
    ...day,
  },
  {
    job: "general-contractor",
    people: "general contractors",
    hook: "AI can bid the job. It can't pour the slab.",
    description: "AI won't pour the slab, but it can estimate, schedule and read plans. See where a contractor's margin is under pressure, and what to do about it.",
    answer: "AI won't pour the slab. But a lot of what you get paid for happens at the desk: reading plans, pricing risk and lining up trades. AI is good at much of that, so the pressure is on your margin, not on the building.",
    pieces: {
      K: "Local prices, codes and which supplier is late again.",
      I: "Estimating, scheduling, reading drawings and pricing the unknowns. It's more than half of what you're paid extra for.",
      P: "Running permits, inspections, draws and change orders.",
      T: "Knowing what good work looks like, and fixing what isn't.",
      R: "Being trusted by owners and subs. I counted this low, and you may well disagree.",
    },
    reach: ["Taking quantities off a set of drawings", "Finding the gaps between the plans, the specs and a sub's bid", "Drafting the schedule, the daily report and the change order"],
    person: ["Walking the site and seeing the problem before it's covered up", "Getting the electrician to come Thursday", "Standing behind the work after the check clears"],
    evidence: {
      title: "Your margin is the thing to watch",
      text: [
        "I checked this job two ways, by expert judgment and by having an AI model sort 25 federal task descriptions for construction managers. Both times the contractor came out more exposed than the architect or the owner's representative.",
        "I also ran a computer simulation. With everyone using AI, the average contractor went from keeping about $13 of every $100 billed to keeping $4, and 73% of the simulated contractors dropped below the margin they needed to stay in business. It's a model with built-in assumptions, not a forecast of your company. The reason is worth knowing, though: in the model, contractors had no paid-for trust to fall back on.",
        "Demand is a separate question, and it looks good. The Bureau of Labor Statistics expects 9% more construction managers by 2035, and says general contractors should see work from energy retrofits.",
      ],
    },
    moves: [
      ["Bid more, and bid cleaner", "Let AI do the first takeoff and the scope check. Then walk the numbers yourself. If your estimating is faster, you can choose jobs and not just chase them."],
      ["Sell the thing owners fear most", "Late, over budget, leaking. Put your response times, warranty and who picks up the phone into the proposal, and price them."],
      ["Keep your own records", "Your real costs from past jobs are something no AI has. Get them out of the filing cabinet and into one place you can ask questions of."],
    ],
    questions: [
      ["Why is a contractor more exposed than an architect?", "A good part of an architect's pay is for the license, which AI wears away slowly. More than half of a contractor's is for estimating, scheduling and reading plans, which AI does well."],
      ["Are the people doing the physical work this exposed?", "No. Carpenters, electricians and plumbers are paid mostly for skilled work by hand, so they come out much lower in the tool. Those answers are estimates, not from the paper."],
      ["I'm on site all day. Does this fit me?", "Maybe not. I assumed most of the extra pay is for desk work. If you still swing a hammer, turn up hands-on skill in the tool and see how much it changes."],
    ],
    course: { slug: "ai-for-decision-makers", why: "Two days to a 90-day plan and a first working agent, built around your own business. Estimating is a good place to start." },
    near: ["owners-representative", "architect"],
    sources: [bls("construction managers", "management/construction-managers.htm")],
    ...day,
  },
  {
    job: "architect",
    people: "architects",
    hook: "AI can draw it. It can't sign for it.",
    description: "AI can draw a hundred options before lunch. It can't stamp a drawing or answer for it. What changes for architects, and what to do about your fees.",
    answer: "Nothing we found suggests it. AI can draw a hundred options before lunch. It can't be licensed, can't stamp a drawing, and won't be responsible if the stair doesn't meet code.",
    pieces: {
      K: "Codes, materials, building systems and what they cost.",
      I: "Turning a client's half-formed wish and an awkward lot into a building.",
      P: "Taking a project through design, permits and construction.",
      C: "The license. It counts for more here than in any other job I scored.",
      T: "Drawing, modeling and detailing by a trained hand and eye.",
      R: "A client's trust. It's probably worth more in a small practice.",
    },
    reach: ["Dozens of early concepts and renderings", "A first check of a plan against the building code", "Door schedules, spec sections and meeting notes"],
    person: ["Standing on the site and noticing the light", "Signing and sealing the drawings", "Working out what a couple who disagree really want"],
    evidence: {
      title: "AI makes design faster, and fees may feel it",
      text: [
        "I checked this job two ways, by expert judgment and by having an AI model sort 24 federal task descriptions. They came out almost the same: 63 and 62 out of 100.",
        "In my computer simulation, designers held on to more of their profit than contractors or owner's representatives did. With AI everywhere, they went from keeping about $17 of every $100 billed to about $10. That's a model, not a forecast, and it's still a real cut.",
        "The Bureau of Labor Statistics expects 4% more architects by 2035. It says AI and better modeling software are making design work faster, and that this also lets architects take on more of the building process.",
      ],
    },
    moves: [
      ["Stop charging for the drawing", "If a rendering takes minutes, a fee based on hours of drawing will shrink. Price the decision, the permit and the responsibility."],
      ["Use the speed to listen more", "Show ten rough options in the first meeting and watch the client's face. You'll learn in an hour what used to take three rounds."],
      ["Follow the building after the ribbon", "How it performs, what it costs to run, what to change. It's work owners need, and it builds trust that lasts longer than a drawing."],
    ],
    questions: [
      ["Can AI-made plans get a building permit?", "The rules depend on where you build. Where the law asks for a licensed architect's seal, a person has to review the plans and take responsibility for them. Check with your local building department."],
      ["Are interior designers in the same position?", "Not quite. There's usually less protection from a license. The tool has a starting estimate for interior designers and landscape architects. Those two aren't from the paper."],
      ["Should architecture students worry?", "Learn the tools early, and don't let them replace learning to see. The license and site experience take years, which is part of why they hold value."],
    ],
    course: { slug: "digital-twin", why: "You make a living copy of a real building and test changes before they cost anything. That's a service owners need after the drawings are done." },
    near: ["general-contractor", "owners-representative"],
    sources: [bls("architects", "architecture-and-engineering/architects.htm")],
    ...day,
  },
  {
    job: "owners-representative",
    people: "owner's representatives",
    hook: "AI can read every report. It can't ask the hard question.",
    description: "AI can read every report on the job. It can't stand on the owner's side of the table. What changes for owner's reps, and how to stay worth the fee.",
    answer: "Unlikely, but the job will change. AI is good at reading everyone's reports and summing them up. Standing on the owner's side of the table, asking the hard question and being accountable still takes a person.",
    pieces: {
      K: "Knowing how construction contracts, budgets and claims work.",
      I: "Reading everyone's reports and telling the owner what's really going on. It's half of what you're paid extra for.",
      P: "Running approvals, pay applications and meetings.",
      A: "Knowing who to call, and having them pick up.",
      C: "A certificate or two. Nice to have.",
      R: "The owner sleeps because you're watching.",
    },
    reach: ["Comparing a pay application with the schedule and the photos", "Flagging the clause in a 200-page contract that matters this week", "Turning five consultants' reports into one page for the owner"],
    person: ["Knowing the contractor is hiding something, and asking", "Telling an owner that their favorite idea will sink the budget", "Being the one who's accountable to them at the end"],
    evidence: {
      title: "Answering for the project is what lasts",
      text: [
        "I checked this job two ways. Expert judgment said AI could reach 67 out of 100. Having an AI model sort 20 federal task descriptions said 56, because it found more time spent running the process and less on reading reports. The match isn't perfect: that federal group is project managers in general, not only construction.",
        "In my computer simulation with AI everywhere, owner's reps went from keeping about $30 of every $100 billed to about $14. But no more than 5% dropped below what they needed to stay in business, while 73% of contractors did. The difference in the model: owner's reps were paid to carry responsibility.",
        "The Bureau of Labor Statistics expects 7% more project management specialists by 2035.",
      ],
    },
    moves: [
      ["Read everything, for once", "No one reads every daily report. AI can. Have it look for the gap between what was said last month and what's said now, then go and ask about it in person."],
      ["Put your name on an outcome", "Tie part of your fee to the date or the budget. It's a risk an AI can't take, and it's the piece owners pay for."],
      ["Drop the weekly summary as a product", "If your report mostly repeats other people's reports, the owner will soon get that for free. Send the decision they need to make."],
    ],
    questions: [
      ["Which kind of owner's rep is safest?", "One who runs the process day to day and answers for the result. If you mostly read, advise and report, more of your work is the kind AI can do."],
      ["Could an owner just use AI and skip the rep?", "For a simple job, some will try. On a complicated one, somebody still has to walk the site, negotiate and answer to the owner. AI makes a careful owner better informed, and it doesn't make them present."],
      ["Is this the same as a project manager?", "No. A project manager may work for anyone on the job. An owner's rep works only for the owner, and that loyalty is much of the value."],
    ],
    course: { slug: "agentic-sdk", why: "You put an AI legal, finance and operations team to work on one real decision, with you in charge. That's close to an owner's rep's week." },
    near: ["general-contractor", "architect"],
    sources: [bls("project management specialists", "business-and-financial/project-management-specialists.htm")],
    ...day,
  },
  {
    job: "research-professor",
    people: "professors",
    hook: "AI can draft the grant. The good question is still yours.",
    description: "AI can draft the literature review and the grant. See which parts of a professor's week it can take on, and why the good question is still yours.",
    answer: "Not the professor, but a lot of the professor's week. AI can already draft much of the reading and writing, such as literature reviews and grant proposals. Having the idea, and leading the people who test it, is much harder to hand over.",
    pieces: {
      K: "Deep command of a field and everything published in it.",
      I: "Grants, papers, peer review and making sense of results. It's the biggest part.",
      P: "Committees, approvals and lab administration.",
      C: "The doctorate, the title and the university's name.",
      R: "Leading a research group and bringing students through.",
    },
    reach: ["The literature review", "First drafts of the grant, the paper and the reviewer response", "Checking code, statistics and references"],
    person: ["Asking a question nobody has asked", "Knowing that a strange result is a discovery and not a mistake", "Teaching a doctoral student how to think"],
    evidence: {
      title: "Prestige turned out not to be protection",
      text: [
        "The usual story says AI will hurt community colleges first and leave top universities alone. My paper argues the reverse. Research professors are paid mostly for knowing a field and writing about it, and AI is good at both. Community college instructors are paid more for teaching a skill in person.",
        "I'm not neutral here. I teach at a community college, and the paper says so. The higher education scores are expert estimates, not measurements, and the idea still needs testing.",
        "Jobs are a separate matter. The Bureau of Labor Statistics expects 7% more college teachers by 2035, but with few full-time tenure positions and much of the growth in health and nursing. English and history are flat.",
      ],
    },
    moves: [
      ["Spend the saved hours on the question", "If AI drafts the literature review, don't write more papers with the time. Read something outside your field and find a better question."],
      ["Make your group the point", "Students remember who taught them to judge evidence, and no tool does that for them."],
      ["Say how you used it", "Journals and funders have rules on AI, and they differ. Check before you submit, and keep a record of what it touched."],
    ],
    questions: [
      ["Will universities need fewer professors?", "The projection is for more college teachers, though not many more tenured ones. That was true before AI. This page is about what the work is worth, not the head count."],
      ["Can AI do original research?", "It can suggest ideas, run analyses and write them up. Deciding which idea deserves three years, and standing behind the result, is still a person's job."],
      ["Does this cover professors who mostly teach?", "No. If you mostly teach, look at the community college instructor's page. Your split is likely to sit between the two."],
    ],
    course: { slug: "graphrag", why: "You turn your own shelf of papers into something you can question, including the links between them that ordinary search misses." },
    near: ["community-college-instructor", "college-dean", "academic-advisor"],
    sources: [teachers],
    ...day,
  },
  {
    job: "community-college-instructor",
    people: "community college instructors",
    hook: "Teaching a skill in person holds up well.",
    description: "An AI tutor can explain a weld all night. It can't watch a student's hands. Why teaching a hands-on skill holds up, and what to change in class.",
    answer: "This is one of the safer teaching jobs. An AI tutor can explain a weld, or a balance sheet, all night long. It can't watch a student's hands, notice who stopped coming, or tell an employer that the graduate can do the work.",
    pieces: {
      K: "Knowing the subject, which students can now also look up.",
      I: "Explaining it, and working out why this student is stuck.",
      P: "Grades, schedules and program rules.",
      C: "The degree or trade license needed to teach.",
      T: "Showing the skill and coaching it, at the bench, the keyboard or the bedside. It's the biggest part.",
      R: "Mentoring, and being answerable for how students turn out.",
    },
    reach: ["Explaining the same idea a fifth way, at midnight", "Drafting quizzes, rubrics and lesson plans", "A first round of feedback on written work"],
    person: ["Standing beside a student who is about to do it wrong", "Calling the one who missed two classes", "Knowing which local employer will take a chance on someone"],
    evidence: {
      title: "Why the paper bets on the community college",
      text: [
        "More than half of what this job is paid extra for is hands-on skill and trust, the two things AI reaches least. For a research professor it's about a tenth.",
        "The paper turns that into a prediction you can check. By 2030 it expects community college enrollment to grow at least 3 percentage points more than enrollment at four-year public colleges that don't focus on research. The scores are expert estimates, and I teach at a community college, so weigh that too.",
        "The national outlook helps some subjects much more than others. The Bureau of Labor Statistics expects 7% more college teachers by 2035, led by health at 18% and nursing at 17%.",
      ],
    },
    moves: [
      ["Move the explaining out of class", "Let students get the explanation from a video or an AI tutor. Use the hour for doing, watching and correcting. That's the part AI can't do."],
      ["Grade the doing", "A take-home essay now shows very little. A live demonstration, a finished project or a five-minute talk about it shows a lot."],
      ["Build one small tool for your own course", "A practice quiz that uses your examples, or a checker for one common mistake. You know what your students get wrong. No company does."],
    ],
    questions: [
      ["Is it the same for online-only instructors?", "Probably not. Take away the hands-on coaching and what's left is mostly explaining, which AI does well."],
      ["Will colleges use AI tutors to cut staff?", "Some may try to. Public budgets decide a lot of that, and the Bureau of Labor Statistics says so too. Keep evidence of what your students can do when they leave."],
      ["Is this the same for high school teachers?", "No. The tool has a starting estimate for them that isn't from the paper. It leans more on trust and less on teaching a trade."],
    ],
    course: { slug: "claude-code-from-zero", why: "An intro for people who've never coded. You stop pasting out of a chat and put something live, such as that small tool for your course." },
    near: ["research-professor", "academic-advisor", "college-dean"],
    sources: [teachers],
    ...day,
  },
  {
    job: "academic-advisor",
    people: "academic advisors",
    hook: "The forms may go. The student who's about to quit still needs you.",
    description: "AI is getting good at degree checks, forms and deadlines. See which questions advisors can hand over, and which students still need a person.",
    answer: "The routine half, quite possibly. The advisor, not from what we can see. Degree checks, forms and deadlines are the kind of work AI is getting better at quickly. The student who's about to quit still needs a person.",
    pieces: {
      K: "Knowing the catalog, the transfer rules and the exceptions.",
      I: "Matching a student's life to a plan that will actually finish.",
      P: "Degree audits, registration, financial aid steps and holds. It's the biggest part of the job.",
      A: "Being the way in to a full class, a waiver or the right office.",
      C: "A degree, usually a master's.",
      T: "A little hands-on work with students and systems.",
      R: "Being the adult on campus who knows their name.",
    },
    reach: ["“What do I still need to graduate?”", "Reminders about deadlines, holds and missing forms", "A first draft of a semester plan that fits around a job"],
    person: ["Hearing “I'm fine” and knowing it isn't true", "Getting an exception made", "Telling a student kindly that nursing school isn't going to happen this year"],
    evidence: {
      title: "Safe today, but watch the paperwork",
      text: [
        "Paperwork is the biggest part of what advisors are paid extra for, and today AI can handle less than half of it. But that's moving. I raised my own estimate, from 30% to 45%, because AI agents had begun doing multi-step office work by themselves.",
        "If AI learned to do most of the paperwork, more than half of what this job is paid extra for would be work AI could do. None of the other 14 jobs would change as much.",
        "Today's outlook is steady. The Bureau of Labor Statistics expects 3% more school and career counselors and advisors by 2035, about average.",
      ],
    },
    moves: [
      ["Count your questions for a week", "Keep a tally. You'll likely find the same ten questions over and over. Those go to an assistant that answers from the official catalog, with a link to the page."],
      ["Use the time to call first", "Don't wait for the student to book. Call the ones who missed registration. That's where trust is earned."],
      ["Ask to run the pilot", "If your college is buying an advising bot, be the person who tests it. You know which wrong answer costs a student a semester."],
    ],
    questions: [
      ["Can AI already do a degree audit?", "Colleges have had software for that for years. What's new is AI that explains the result and starts the next step. It still makes mistakes with exceptions, so check them."],
      ["Is it safe to put student records into an AI?", "Only in a system your college has approved. In the U.S., student records are protected by a federal law called FERPA. When unsure, leave the name and the record out."],
      ["Does this include high school counselors?", "No. They do more personal support, so the split differs. The tool has a separate estimate for school counselors, which isn't from the paper."],
    ],
    course: { slug: "the-agent-that-answers-the-phone", why: "You build an agent that handles one real conversation from hello to done, and passes the hard ones to a person." },
    near: ["college-dean", "community-college-instructor", "research-professor"],
    sources: [bls("school and career counselors and advisors", "community-and-social-service/school-and-career-counselors.htm")],
    ...day,
  },
  {
    job: "college-dean",
    people: "college deans",
    hook: "The least exposed of all 15.",
    description: "AI can write the strategic plan. It can't get the faculty to vote for it. What protects a dean's job, what could still change, and what to decide now.",
    answer: "It's the least exposed of the 15 jobs we looked at. You're paid mostly for being trusted and for answering for the result. AI can write the strategic plan. It can't get the faculty to vote for it.",
    pieces: {
      K: "Some knowledge of accreditation, budgets and policy.",
      I: "Reading the enrollment numbers and deciding what they mean.",
      P: "Budgets, hiring, tenure cases and program approvals.",
      C: "The doctorate, and usually time as a professor.",
      T: "A little hands-on work.",
      R: "Faculty, students, donors and the president all have to trust you. It's the biggest part.",
    },
    reach: ["Drafting the accreditation report from the evidence you have", "Showing which programs lose students, and when", "First drafts of policies, job ads and speeches"],
    person: ["Closing a program and facing the people in it", "Settling a dispute between two departments", "Asking a donor"],
    evidence: {
      title: "Safe from AI isn't the same as safe",
      text: [
        "This page covers what AI could do, and nothing else. The Bureau of Labor Statistics expects only 2% more college administrators by 2035, slower than average. It says provost and dean jobs will be limited, because each college has a set number of them.",
        "The bigger change is one level down. AI can do more of a research professor's work, and more of an advisor's, than of yours. A dean's own job may change little while the college around it changes a lot.",
        "These are expert estimates, not measurements. The paper hopes others will test them with real data on how college staff spend their time.",
      ],
    },
    moves: [
      ["Write the AI rules before the incident", "Who may use what, with which student data, and who checks. One page people follow beats thirty they don't."],
      ["Ask what each program really teaches", "Which ones teach knowledge students can now look up, and which teach a skill someone has to watch them do? That's a budget conversation worth having early."],
      ["Use it yourself, in the open", "Draft something real with AI and tell your chairs what it got wrong. It gives everyone permission to be honest about it."],
    ],
    questions: [
      ["Why is a dean safer than a professor?", "Different work. A research professor is paid mostly for knowing and writing. A dean is paid mostly for being trusted and running things, and AI can't be trusted for you."],
      ["Could a college run with fewer administrators?", "Quite possibly, where the job is mostly paperwork. AI is getting better at that. A role made of forms and reports isn't what this page describes, whatever the title says."],
      ["Does this apply to school principals?", "Not directly. The tool has a separate estimate for principals that isn't from the paper. It leans on trust even more."],
    ],
    course: { slug: "ai-rules-people-will-follow", why: "You build controls that protect the college without stopping the work. It's the decision that sits on a dean's desk right now." },
    near: ["academic-advisor", "research-professor", "community-college-instructor"],
    sources: [bls("postsecondary education administrators", "management/postsecondary-education-administrators.htm")],
    ...day,
  },
];

export const answerFor = (job: string) => jobAnswers.find((a) => a.job === job);
