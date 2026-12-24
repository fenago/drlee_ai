// Answer pages for "Will AI replace <job>?", one for each of the 15 jobs scored in Dr. Lee's paper.
// Served at /will-ai-replace/<job>. The points and scores come from lib/jobScore.ts, so they can't drift from the tool.
//
// Rules for adding a page:
// - The score is a ceiling, not a forecast. Never write that a job will or won't disappear.
// - Every number needs a source in `sources`. Read the source again before changing `checked`.
// - Write about this job only. If a sentence would fit any other job on the list, cut it.

export type JobAnswer = {
  /** The job's slug in lib/jobScore.ts. */
  job: string;
  /** Plural, as it reads in "Will AI replace ___?" */
  people: string;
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
    description: "Family doctors score 0.65 out of 1 for AI exposure. See which parts of the job AI reaches, what a trial of 50 doctors found, and what still needs you in the room.",
    answer: "Nothing we found points to that. AI is already strong at the thinking part of the job, working out what a set of symptoms could mean. It can't examine you, sign for the treatment, or be the person who has known you for ten years. The part under pressure is the visit that's only a question and an answer.",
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
        "In a trial published in 2024, 50 doctors worked through written cases. Half could use an AI chatbot. It barely helped: they scored 76%, against 74% for the doctors without it, a gap too small to count. The AI working alone scored 16 points higher than the doctors without it.",
        "So the AI was good at the case on paper, and the doctors hadn't yet learned how to use it. These were written cases, though, with the facts already gathered. In a real visit, gathering them is much of the work.",
        "Demand is still growing. The Bureau of Labor Statistics expects 3% more family medicine jobs by 2035.",
      ],
    },
    moves: [
      ["Ask for a second list, not an answer", "Write down your own diagnosis first. Then ask the AI what you might be missing and what would rule it out. You keep the call and catch the gap."],
      ["Win back the note", "Let AI draft the paperwork and spend those minutes on the patient. Use a tool your practice has approved for patient records."],
      ["Do more of what needs a body", "Exams, small procedures and long-term care are where your 20 points of hands and trust sit. A practice built on quick question-and-answer visits is the exposed one."],
    ],
    questions: [
      ["Is a family doctor more exposed than a surgeon?", "Yes, 0.65 against 0.55. The surgeon has 25 points in skilled work by hand. The family doctor has 10."],
      ["Should I still go to medical school?", "This score can't tell you that. It covers what AI could do, not how many doctors will be hired. If you do go, get good at the exam, the conversation and checking an AI's work."],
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
    description: "Surgeons score 0.55 for AI exposure, the lowest of the three medical jobs in the paper. See what a robot has done on its own, and why that isn't your operation.",
    answer: "Not on today's evidence. A robot has now done part of a gallbladder operation without human help, but on organs from dead pigs, in a lab. Surgery scores lower than family medicine because a quarter of what it's paid extra for is skill in the hands, and AI reaches little of that.",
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
      ["Hand over the desk, keep the table", "40 of your 100 points are knowledge and interpretation, and AI reaches most of them. Let it draft notes, letters and summaries, so your time goes to operating and to patients."],
      ["Get in the room when tools are chosen", "Somebody at your hospital will decide which AI plans operations and flags risks. It should be someone who knows what a bad plan looks like."],
      ["Treat the consult as part of the craft", "When a patient arrives with an AI's opinion, explaining why you'd do something else is the part they remember."],
    ],
    questions: [
      ["Isn't robotic surgery already AI?", "Mostly not. In the usual system the surgeon controls the instruments from a console. The robot steadies and scales the movements. It doesn't decide them."],
      ["Which surgeons are most exposed?", "Move the sliders in the tool. A surgeon paid mainly for opinions and second reads has more points in interpretation, and scores higher, than one who operates all week."],
      ["Why does the score call surgery Exposed if hands are safe?", "Because hands are only 25 of the 100 points. Knowledge and interpretation are 40, and AI reaches nearly all of that. The paper's Exposed tier starts at 0.50."],
    ],
    course: { slug: "ai-for-decision-makers", why: "Two days to a 90-day AI plan and a first working agent. It suits a surgeon who has to judge what the hospital is about to buy." },
    near: ["family-doctor", "nurse-practitioner"],
    sources: [["Johns Hopkins University, July 2025", "https://hub.jhu.edu/2025/07/09/robot-performs-first-realistic-surgery-without-human-help/"], ["The study, Science Robotics, 2025", "https://www.science.org/doi/10.1126/scirobotics.adt5254"], doctors],
    ...day,
  },
  {
    job: "nurse-practitioner",
    people: "nurse practitioners",
    description: "Nurse practitioners score 0.67 for AI exposure, yet the job is projected to grow 41% by 2035. Here's how both can be true, and what to do about it.",
    answer: "The job numbers point the other way. Nurse practitioner is projected to grow 41% from 2025 to 2035, against 3% for all jobs. The same job scores 0.67 for AI exposure, higher than a family doctor. Both are true, because the score is about how the work gets done, and growth is about how many people need care.",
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
      title: "Why it scores higher than a family doctor, and grows faster",
      text: [
        "The two jobs have the same 55 points in knowledge and interpretation. The difference is at the bottom of the list. The paper gives the doctor 10 points for long relationships and the nurse practitioner 5, and moves those 5 into the license, which AI wears away faster. That's the whole gap, 0.65 to 0.67.",
        "The growth comes from somewhere else. The Bureau of Labor Statistics points to an aging population, more long-term illness, and states letting advanced practice nurses do more. It expects 137,800 more nurse practitioners by 2035.",
      ],
    },
    moves: [
      ["Build the panel, not the queue", "The relationship is only 5 points in the paper's split. If you follow the same patients for years, yours is higher. Put your own number in the tool and watch the score fall."],
      ["Let AI write the handout", "Ask for the instructions at a sixth-grade reading level, in the patient's language. Then check every line. It takes a minute and patients use them."],
      ["Know your state's rules before a tool tests them", "Your practice authority is 20 points. Know who signs, who supervises and who is responsible when software suggests the treatment."],
    ],
    questions: [
      ["Will AI let clinics hire fewer nurse practitioners?", "It could let each one see more patients. The projection still shows strong growth, because the demand for care is growing too. Nobody can promise how that balances in your clinic."],
      ["Does this score cover registered nurses?", "No. A registered nurse does more hands-on care, so the split is different. The tool has a separate starting point for it, which is an estimate and not from the paper."],
      ["Is it a safe career to train for?", "No score can promise that. The outlook for jobs is strong. The tasks inside the job will change, so learn to use AI and to catch its mistakes while you train."],
    ],
    course: { slug: "put-claude-on-the-payroll", why: "An intro that starts with handing off real desk work and learning when to trust it. No coding needed." },
    near: ["family-doctor", "surgeon"],
    sources: [bls("nurse practitioners", "healthcare/nurse-anesthetists-nurse-midwives-and-nurse-practitioners.htm")],
    ...day,
  },
  {
    job: "software-developer",
    people: "software developers",
    description: "Software development scores 0.61 for AI exposure as a whole, but the ladder inside it splits. See who is under pressure, what hiring data shows, and what to learn next.",
    answer: "Not as a whole, on the evidence so far. The number of developers is projected to grow 10% by 2035. What's changing is who gets hired and for what. Turning a clear request into working code is the part AI does well. Deciding what to build, and being responsible when it breaks, is the part it doesn't.",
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
      title: "This score was measured, not only estimated",
      text: [
        "My paper took 78 tasks from the U.S. Department of Labor's job database and had an AI model split each one across the seven pieces. That gave 0.61. Expert judgment had said 0.62. The total held up. The mix didn't: experts guessed too high on interpretation and too low on process.",
        "The research on speed is mixed. In a 2023 experiment, developers with GitHub Copilot finished a set task 55.8% faster. In early 2025, 16 experienced developers working on their own projects took 19% longer with AI. The same group, METR, said in 2026 that developers are probably faster with today's tools, but that its newer data was too weak to say by how much.",
        "Meanwhile the Bureau of Labor Statistics expects about 174,700 more developer jobs by 2035.",
      ],
    },
    moves: [
      ["Write the spec before the prompt", "A page that says what the software must do, and how you'll know it works, is worth more than a clever prompt. It's also the skill that survives a change of tools."],
      ["Become the one who checks", "AI makes more code. Someone has to say whether it's right. Get good at tests, review and reading code you didn't write."],
      ["Talk to a user this week", "The nearer you are to the problem, the fewer of your points sit in the part AI reaches."],
    ],
    questions: [
      ["Which level is most at risk?", "In the paper's estimate, junior and mid-level, at 0.75 and 0.74. Senior is 0.58 and principal is 0.41. When the paper tried to measure those levels from federal task data, the order came out the other way round, so treat the levels as less certain than the total."],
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
    description: "Junior software engineers score 0.75, the highest of the 15 jobs in the paper. See what payroll data shows about first jobs, and how to get hired anyway.",
    answer: "Some of the work, yes, and the first job is already harder to land. Junior engineers have the highest score in the paper, because 60 of their 100 points are for turning a clear request into code. Payroll data points to fewer young people being hired, more than to people losing their jobs. So the hard part is getting in.",
    pieces: {
      K: "Not much yet. You've just started, and the paper scores it that way.",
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
      ["Aim for the job next to the code", "Support engineering, testing, internal tools and small companies put you close to users early. That's how you move points out of the piece AI reaches."],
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
    description: "Mid-level software engineers score 0.74 for AI exposure, almost the same as juniors and far above seniors. See what makes the difference, and how to cross it.",
    answer: "The title may last, but the paper sees the most pressure here. A mid-level engineer scores 0.74, nearly the same as a junior, while a senior drops to 0.58. You've learned how to turn a design into good code. So has AI. What it hasn't learned is why this system is the way it is, and what to do next.",
    pieces: {
      K: "You know the stack well, and some of the odd corners of the codebase.",
      I: "Turning someone else's design into a working feature. Half of your points.",
      P: "Some say over reviews and releases, but not much.",
      C: "The degree still counts a little.",
      T: "Real debugging skill, the same share as a junior.",
      R: "A few people trust you. Not yet the whole team.",
    },
    reach: ["Building the feature once the design is agreed", "Refactoring, migrations and upgrades with clear rules", "A first pass at reviewing someone else's change"],
    person: ["Knowing which old decision will bite this new feature", "Pushing back on a deadline, with reasons", "Bringing a junior up to speed"],
    evidence: {
      title: "The paper's barbell",
      text: [
        "My paper predicts a barbell: the two ends of the ladder hold on or adjust, and the middle takes the squeeze. New people come in at a new price, seniors use AI to do more, and the engineer who only turns designs into code gets compared with a tool that does the same.",
        "It's a prediction, and the paper marks it as unsettled. Its own attempt to measure the levels from federal task data gave mid-level 0.59, below senior at 0.62. The paper thinks that data describes tasks and not who spends time on them, but it doesn't claim to have proved it.",
        "Job ads lean its way. On Indeed, the share of tech postings open to people with two to four years of experience fell from 46% to 40% between mid-2022 and mid-2025.",
      ],
    },
    moves: [
      ["Own one system from end to end", "Pick a service, learn its history, and become the person who answers for it. That moves points from interpretation to knowledge, process and trust."],
      ["Write down one decision a month", "One page: the options, what you chose and what would change your mind. It's what senior engineers are paid for, and you can start without the title."],
      ["Run the agents", "Give well-specified work to coding agents and spend your time on the spec and the review. You'll learn a lead's job on a small scale."],
    ],
    questions: [
      ["What separates mid-level from senior here?", "25 points. Interpretation falls from 50 to 25. Those points move into process, hands-on technical work, knowledge and being trusted. The whole drop from 0.74 to 0.58 comes from that."],
      ["Should I move into management?", "Only if you want to. The principal engineer has the lowest score on the ladder, and that's usually not a management job. What helps is responsibility, and you can take that on as an engineer."],
      ["Is 0.74 a prediction that I'll be laid off?", "No. It's the most of your extra pay that comes from work AI could do. What happens depends on your company, your system and what you take on next."],
    ],
    course: { slug: "decode-any-codebase", why: "You learn to map software you didn't write and change it without breaking it. That's the knowledge the senior score is made of." },
    near: ["senior-software-engineer", "junior-software-engineer", "software-developer"],
    sources: [indeed],
    ...day,
  },
  {
    job: "senior-software-engineer",
    people: "senior software engineers",
    description: "Senior software engineers score 0.58 for AI exposure, well below the 0.74 of the level under them. See what protects them, and what a study of experienced developers found.",
    answer: "Not on today's evidence, and AI may make a good senior more useful. The score drops from 0.74 at mid-level to 0.58, because only a quarter of a senior's points are for turning designs into code. The rest is judgment about a real system, hard debugging, and being the person people ask.",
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
      ["Keep teaching", "15 of your points are trust. Pairing with a junior builds it, and it's the only way your team gets its next senior."],
    ],
    questions: [
      ["Will one senior with AI replace a team?", "One senior can do more than before. A system still needs people who understand it, share the on-call and disagree with each other. Expect smaller teams in some places, not a team of one everywhere."],
      ["Why did the paper's measurement disagree with this score?", "Measured from federal task lists, senior came out at 0.62, above mid-level. Those lists say what tasks exist, not who spends their week on them. The paper leaves the question open."],
      ["What would raise my score?", "Drifting back to writing code from other people's designs. If your week looks like that, move the sliders and see."],
    ],
    course: { slug: "evaluation-stack", why: "You build the tests and the scorecard that show whether AI output is good enough. That's a senior's judgment, written down so it runs without you." },
    near: ["principal-engineer", "mid-level-software-engineer", "software-developer"],
    sources: [metr, metrUpdate, stanford],
    ...day,
  },
  {
    job: "principal-engineer",
    people: "principal engineers",
    description: "Principal engineers score 0.41 for AI exposure, the lowest on the software ladder. See why writing less code is what protects the job, and where it can still slip.",
    answer: "It's the least exposed job on the software ladder, at 0.41. Only 10 of its 100 points are for turning ideas into code. 35 are for being trusted and answering for big decisions, and AI reaches about a tenth of that. The risk is a principal who has the title and still does a mid-level week.",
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
      title: "The number experts and data disagree on most",
      text: [
        "This is the shakiest score on the ladder, and the paper says so. Expert judgment gave 0.41. The measurement from federal task data gave 0.65, the highest level and not the lowest.",
        "The paper's explanation is that the task list has an entry for designing system architecture, but no entry for being believed. Principals get matched to the design tasks, which look a lot like interpretation. The trust that makes the design happen isn't on the list. That's reasonable, and it still needs better data to settle.",
        "The practical reading is simple. If your value is the documents, the 0.65 is closer to you. If it's what people do because you said so, it's the 0.41.",
      ],
    },
    moves: [
      ["Decide where agents may act alone", "Someone has to say which systems an AI agent can change, who approves it and how it's undone. That's a principal's decision, and few companies have made it."],
      ["Spend your trust on purpose", "Pick the one cross-team problem nobody owns, and own it. It adds to the piece AI reaches least."],
      ["Stay close enough to smell smoke", "15 of your points are going deep yourself. Debug something real every month, or your judgment goes stale."],
    ],
    questions: [
      ["Can AI do software architecture?", "It can propose sensible designs, and compare them well. It can't know which team will actually maintain the thing, or carry the blame if it's wrong."],
      ["Does AI help principals more than juniors?", "The paper predicts so: it calls AI a multiplier for senior and principal engineers. It's a prediction, with some early support from the hiring data for younger workers."],
      ["How do I know if I'm a real 0.41?", "Look at last week's calendar. Move the sliders to match it, not your job description."],
    ],
    course: { slug: "agentic-systems", why: "You build an agent with tools, memory, planning and brakes, with no framework in the way. After that you can set the rules for everyone else's." },
    near: ["senior-software-engineer", "software-developer"],
    sources: [stanford],
    ...day,
  },
  {
    job: "general-contractor",
    people: "general contractors",
    description: "General contractors score 0.69 for AI exposure, higher than architects. The pressure is on the margin, not the building. See why, and what to put in your next contract.",
    answer: "AI won't pour the slab. But more than half of what a general contractor is paid extra for is working things out: reading plans, pricing risk, sequencing trades. AI reaches most of that. So the score is high, at 0.69, even in a business full of trucks and concrete. The pressure is on your margin.",
    pieces: {
      K: "Local prices, codes and which supplier is late again.",
      I: "Estimating, scheduling, reading drawings and pricing the unknowns. More than half your points.",
      P: "Running permits, inspections, draws and change orders.",
      T: "Knowing what good work looks like, and fixing what isn't.",
      R: "Being trusted by owners and subs. Only 5 points in the paper, and worth arguing with.",
    },
    reach: ["Taking quantities off a set of drawings", "Finding the gaps between the plans, the specs and a sub's bid", "Drafting the schedule, the daily report and the change order"],
    person: ["Walking the site and seeing the problem before it's covered up", "Getting the electrician to come Thursday", "Standing behind the work after the check clears"],
    evidence: {
      title: "Two estimates, and one uncomfortable simulation",
      text: [
        "The paper scores this job twice. Expert judgment gave 0.69. Having an AI model sort 25 federal task descriptions for construction managers gave 0.64. Either way it came out the most exposed of the three building jobs it studied.",
        "The paper also ran a computer simulation. With everyone using AI, the average contractor's margin fell from 13.3% to 4.0%, and 73% of the simulated contractors dropped below the margin they needed to stay in business. It's a model with built-in assumptions, not a forecast of your company. The reason is worth knowing, though: in the model, contractors had no paid-for trust to fall back on.",
        "Demand is a separate question, and it looks good. The Bureau of Labor Statistics expects 9% more construction managers by 2035, and says general contractors should see work from energy retrofits.",
      ],
    },
    moves: [
      ["Bid more, and bid cleaner", "Let AI do the first takeoff and the scope check. Then walk the numbers yourself. If your estimating is faster, you can choose jobs and not just chase them."],
      ["Sell the thing owners fear most", "Late, over budget, leaking. Put your response times, warranty and who picks up the phone into the proposal, and price them."],
      ["Keep your own records", "Your real costs from past jobs are something no AI has. Get them out of the filing cabinet and into one place you can ask questions of."],
    ],
    questions: [
      ["Why would a contractor score higher than an architect?", "The architect has 25 points in a license, which AI wears away more slowly. The contractor has 55 points in interpretation, where AI reaches 95%."],
      ["Do the people doing the physical work score this high?", "No. Carpenters, electricians and plumbers have most of their points in skilled work by hand, so they come out much lower in the tool. Those splits are estimates, not from the paper."],
      ["I'm on site all day. Is 0.69 right for me?", "Maybe not. The paper gives hands-on work 20 points. If you still swing a hammer, raise it in the tool and see where you land."],
    ],
    course: { slug: "ai-for-decision-makers", why: "Two days to a 90-day plan and a first working agent, built around your own business. Estimating is a good place to start." },
    near: ["owners-representative", "architect"],
    sources: [bls("construction managers", "management/construction-managers.htm")],
    ...day,
  },
  {
    job: "architect",
    people: "architects",
    description: "Architects score 0.63 for AI exposure, the lowest of the three building jobs in the paper. See why the license and the drawing hand still matter, and where fees may slip.",
    answer: "Nothing we found suggests AI replaces architects. It can already draw a hundred options before lunch. It can't be licensed, can't stamp a drawing, and isn't responsible if the stair doesn't meet code. The architect scores 0.63, the lowest of the three building jobs in the paper, because the value is spread across more pieces.",
    pieces: {
      K: "Codes, materials, building systems and what they cost.",
      I: "Turning a client's half-formed wish and an awkward lot into a building.",
      P: "Taking a project through design, permits and construction.",
      C: "The license. A quarter of the points, the largest share of any job in the paper.",
      T: "Drawing, modeling and detailing by a trained hand and eye.",
      R: "A client's trust. Only 5 points here, and probably higher for a small practice.",
    },
    reach: ["Dozens of early concepts and renderings", "A first check of a plan against the building code", "Door schedules, spec sections and meeting notes"],
    person: ["Standing on the site and noticing the light", "Signing and sealing the drawings", "Working out what a couple who disagree really want"],
    evidence: {
      title: "The one job where the guess and the measurement matched",
      text: [
        "Experts put architects at 0.63. Having an AI model sort 24 federal task descriptions gave 0.62. The paper reads that as a sign that estimates work well when a job's value is spread out and not piled into one thing.",
        "In the paper's simulation, designers kept more of their margin than owner's representatives or contractors did, going from 17.1% to 10.1% with AI everywhere. That's a model, not a forecast, and it's still a real cut.",
        "The Bureau of Labor Statistics expects 4% more architects by 2035. It says AI and better modeling software are making design work faster, and that this also lets architects take on more of the building process.",
      ],
    },
    moves: [
      ["Stop charging for the drawing", "If a rendering takes minutes, a fee based on hours of drawing will shrink. Price the decision, the permit and the responsibility."],
      ["Use the speed to listen more", "Show ten rough options in the first meeting and watch the client's face. You'll learn in an hour what used to take three rounds."],
      ["Follow the building after the ribbon", "How it performs, what it costs to run, what to change. It's work owners need, and it builds the trust piece that starts at only 5."],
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
    description: "Owner's representatives score 0.67 by expert judgment and 0.56 when measured. See why the two differ, and why answering for the project is what lasts.",
    answer: "Unlikely to vanish, and likely to change. Half of what an owner's rep is paid for is reading reports and telling the owner what they mean, and AI is good at that. The other half is standing on the owner's side of the table and being answerable. In the paper's simulation, that part is what kept owner's reps in business.",
    pieces: {
      K: "Knowing how construction contracts, budgets and claims work.",
      I: "Reading everyone's reports and telling the owner what's really going on. Half your points.",
      P: "Running approvals, pay applications and meetings.",
      A: "Knowing who to call, and having them pick up.",
      C: "A certificate or two. Nice to have.",
      R: "The owner sleeps because you're watching. 20 points.",
    },
    reach: ["Comparing a pay application with the schedule and the photos", "Flagging the clause in a 200-page contract that matters this week", "Turning five consultants' reports into one page for the owner"],
    person: ["Knowing the contractor is hiding something, and asking", "Telling an owner that their favorite idea will sink the budget", "Being the one who's accountable to them at the end"],
    evidence: {
      title: "Why the score moved from 0.67 to 0.56",
      text: [
        "Expert judgment put half the job in interpretation. When I had an AI model sort 20 task descriptions for project management specialists, the nearest match in federal data, interpretation fell to 27% and running the process rose to 31%. AI reaches less than half of process, so the score dropped to 0.56. The match isn't perfect: that federal group covers far more than construction.",
        "The simulation told a similar story. With AI everywhere, owner's reps saw margins fall from 30.4% to 14.3%. But almost none went under, never more than 5%, while 73% of contractors did. The difference in the model was that owner's reps were paid to carry responsibility.",
        "The Bureau of Labor Statistics expects 7% more project management specialists by 2035.",
      ],
    },
    moves: [
      ["Read everything, for once", "No one reads every daily report. AI can. Have it look for the gap between what was said last month and what's said now, then go and ask about it in person."],
      ["Put your name on an outcome", "Tie part of your fee to the date or the budget. It's a risk an AI can't take, and it's the piece owners pay for."],
      ["Drop the weekly summary as a product", "If your report mostly repeats other people's reports, the owner will soon get that for free. Send the decision they need to make."],
    ],
    questions: [
      ["Which score should I use?", "Both are honest. Use 0.67 if you mostly advise and report. Use 0.56 if you run the process day to day. Better still, set your own split in the tool."],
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
    description: "Research professors score 0.74 for AI exposure, well above community college instructors at 0.45. See why prestige isn't protection, and which parts of research still need you.",
    answer: "Not the professor, but a lot of the professor's week. At a research university the pay rests on knowing a field and writing about it, and AI reaches most of both. That's why the paper scores a research professor at 0.74 and a community college instructor at 0.45. Having the idea, and leading the people who test it, is much harder to hand over.",
    pieces: {
      K: "Deep command of a field and everything published in it.",
      I: "Grants, papers, peer review and making sense of results. 40 points.",
      P: "Committees, approvals and lab administration.",
      C: "The doctorate, the title and the university's name.",
      R: "Leading a research group and bringing students through.",
    },
    reach: ["The literature review", "First drafts of the grant, the paper and the reviewer response", "Checking code, statistics and references"],
    person: ["Asking a question nobody has asked", "Knowing that a strange result is a discovery and not a mistake", "Teaching a doctoral student how to think"],
    evidence: {
      title: "Prestige turned out not to be protection",
      text: [
        "The usual story says AI will hurt community colleges first and leave top universities alone. My paper argues the reverse, and calls it the mid-market mirror. Research professors have 70 points in knowledge and interpretation. The community college instructor has 30.",
        "I'm not neutral here. I teach at a community college, and the paper says so. The higher education scores are expert estimates, not measurements, and the idea still needs testing.",
        "Jobs are a separate matter. The Bureau of Labor Statistics expects 7% more college teachers by 2035, but with few full-time tenure positions and much of the growth in health and nursing. English and history are flat.",
      ],
    },
    moves: [
      ["Spend the saved hours on the question", "If AI drafts the literature review, don't write more papers with the time. Read something outside your field and find a better question."],
      ["Make your group the point", "Ten of your points are people. Students remember who taught them to judge evidence, and no tool does that for them."],
      ["Say how you used it", "Journals and funders have rules on AI, and they differ. Check before you submit, and keep a record of what it touched."],
    ],
    questions: [
      ["Will universities need fewer professors?", "The projection is for more college teachers, though not many more tenured ones. That was true before AI. The score speaks to what the work is worth, not to the head count."],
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
    description: "Community college instructors score 0.45 for AI exposure, far below research professors at 0.74. See why teaching a hands-on skill holds up, and what to change in class.",
    answer: "This is one of the least exposed teaching jobs in the paper, at 0.45. An AI tutor can explain a weld, or a balance sheet, all night long. It can't watch a student's hands, notice who stopped coming, or answer to an employer for whether the graduate can do the work.",
    pieces: {
      K: "Knowing the subject, which students can now also look up.",
      I: "Explaining it, and working out why this student is stuck.",
      P: "Grades, schedules and program rules.",
      C: "The degree or trade license needed to teach.",
      T: "Showing the skill and coaching it, at the bench, the keyboard or the bedside. 35 points.",
      R: "Mentoring, and being answerable for how students turn out. 20 points.",
    },
    reach: ["Explaining the same idea a fifth way, at midnight", "Drafting quizzes, rubrics and lesson plans", "A first round of feedback on written work"],
    person: ["Standing beside a student who is about to do it wrong", "Calling the one who missed two classes", "Knowing which local employer will take a chance on someone"],
    evidence: {
      title: "Why the paper bets on the community college",
      text: [
        "More than half of this job's points, 55 of them, are in skilled hands-on work and trust, the two pieces AI reaches least. For a research professor it's 10.",
        "The paper turns that into a prediction you can check. By 2030 it expects community college enrollment to grow at least 3 percentage points more than enrollment at four-year public colleges that don't focus on research. The scores are expert estimates, and I teach at a community college, so weigh that too.",
        "The national outlook helps some subjects much more than others. The Bureau of Labor Statistics expects 7% more college teachers by 2035, led by health at 18% and nursing at 17%.",
      ],
    },
    moves: [
      ["Move the explaining out of class", "Let students get the explanation from a video or an AI tutor. Use the hour for doing, watching and correcting. That's the 35 points."],
      ["Grade the doing", "A take-home essay now shows very little. A live demonstration, a finished project or a five-minute talk about it shows a lot."],
      ["Build one small tool for your own course", "A practice quiz that uses your examples, or a checker for one common mistake. You know what your students get wrong. No company does."],
    ],
    questions: [
      ["Do online-only instructors score the same?", "Probably not. Take away the hands-on coaching and points move into knowledge and interpretation. Try it: drop Technical to 10 in the tool and the score climbs."],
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
    description: "Academic advisors score 0.46 for AI exposure. The paperwork is what AI is coming for next. See which questions to hand over and which students still need you.",
    answer: "The routine half of the job, quite possibly. The advisor, not from what we can see. The biggest piece here is process: degree audits, holds, forms, deadlines. AI reaches less than half of that today, but it's the piece moving fastest. The student who's about to quit still needs a person.",
    pieces: {
      K: "Knowing the catalog, the transfer rules and the exceptions.",
      I: "Matching a student's life to a plan that will actually finish.",
      P: "Degree audits, registration, financial aid steps and holds. 40 points, the largest share of any job in the paper.",
      A: "Being the way in to a full class, a waiver or the right office.",
      C: "A degree, usually a master's.",
      T: "A little hands-on work with students and systems.",
      R: "Being the adult on campus who knows their name.",
    },
    reach: ["“What do I still need to graduate?”", "Reminders about deadlines, holds and missing forms", "A first draft of a semester plan that fits around a job"],
    person: ["Hearing “I'm fine” and knowing it isn't true", "Getting an exception made", "Telling a student kindly that nursing school isn't going to happen this year"],
    evidence: {
      title: "A low score that could climb",
      text: [
        "0.46 sounds comfortable. Look at what holds it down. 40 of the 100 points are process, and the paper puts AI at 45% there. In an earlier version of the paper that number was 30%. I raised it because AI agents had begun doing multi-step office work by themselves.",
        "Try it on paper. If AI got to 80% of process, this job would score 0.60 without anything else changing. No other job in the paper is as sensitive to that one number.",
        "Today's outlook is steady. The Bureau of Labor Statistics expects 3% more school and career counselors and advisors by 2035, about average.",
      ],
    },
    moves: [
      ["Count your questions for a week", "Keep a tally. You'll likely find the same ten questions over and over. Those go to an assistant that answers from the official catalog, with a link to the page."],
      ["Use the time to call first", "Don't wait for the student to book. Call the ones who missed registration. Your 20 points of trust are earned there."],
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
    description: "College deans score 0.40 for AI exposure, the lowest of all 15 jobs in the paper. See what protects the role, what could still change, and the decision only you can make.",
    answer: "It's the least exposed of the 15 jobs in the paper, at 0.40. Most of a dean's value is in being trusted, running the process and answering for the result. AI can write the strategic plan. It can't get the faculty to vote for it.",
    pieces: {
      K: "Some knowledge of accreditation, budgets and policy.",
      I: "Reading the enrollment numbers and deciding what they mean.",
      P: "Budgets, hiring, tenure cases and program approvals.",
      C: "The doctorate, and usually time as a professor.",
      T: "A little hands-on work.",
      R: "Faculty, students, donors and the president all have to trust you. 35 points.",
    },
    reach: ["Drafting the accreditation report from the evidence you have", "Showing which programs lose students, and when", "First drafts of policies, job ads and speeches"],
    person: ["Closing a program and facing the people in it", "Settling a dispute between two departments", "Asking a donor"],
    evidence: {
      title: "Safe from AI isn't the same as safe",
      text: [
        "The score covers what AI could do, and nothing else. The Bureau of Labor Statistics expects only 2% more college administrators by 2035, slower than average. It says provost and dean jobs will be limited, because each college has a set number of them.",
        "The bigger exposure is one level down. In the same paper, the research professors a dean hires score 0.74 and the advisors score 0.46. A dean's own job may change little while the college around it changes a lot.",
        "These are expert estimates, not measurements. The paper hopes others will test them with real data on how college staff spend their time.",
      ],
    },
    moves: [
      ["Write the AI rules before the incident", "Who may use what, with which student data, and who checks. One page people follow beats thirty they don't."],
      ["Look at your programs through the seven pieces", "Which ones teach knowledge students can now look up, and which teach a skill someone has to watch them do? That's a budget conversation worth having early."],
      ["Use it yourself, in the open", "Draft something real with AI and tell your chairs what it got wrong. It gives everyone permission to be honest about it."],
    ],
    questions: [
      ["Why is a dean lower than a professor?", "Different work. The professor has 70 points in knowledge and interpretation. The dean has 15, and 35 in trust, where AI reaches about a tenth."],
      ["Could a college run with fewer administrators?", "Quite possibly, where the job is mostly paperwork. That's process, and AI is getting better at it. A role made of forms and reports isn't a dean's role in this score, whatever the title says."],
      ["Does this apply to school principals?", "Not directly. The tool has a separate estimate for principals that isn't from the paper. It leans on trust even more."],
    ],
    course: { slug: "ai-rules-people-will-follow", why: "You build controls that protect the college without stopping the work. It's the decision that sits on a dean's desk right now." },
    near: ["academic-advisor", "research-professor", "community-college-instructor"],
    sources: [bls("postsecondary education administrators", "management/postsecondary-education-administrators.htm")],
    ...day,
  },
];

export const answerFor = (job: string) => jobAnswers.find((a) => a.job === job);
