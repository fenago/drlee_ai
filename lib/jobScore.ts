// The scoring method from Dr. Lee's paper, "Itemizing the Knowledge Tax" (v4, 2026), and the starting split for each job.
// Paper and data: https://github.com/fenago/rent-composition-framework

/** The seven things a job is paid extra for. `ai` is the paper's section 2.3 number: how much of each AI can do, 0 to 1.
 *  `plain` is what visitors see. `name` is the paper's own word for it. */
export const PIECES = [
  { id: "K", plain: "What you know", name: "Knowledge", group: "Head", ai: 0.85, ask: "Facts and know-how other people don't have" },
  { id: "I", plain: "Working things out", name: "Interpretation", group: "Head", ai: 0.95, ask: "Making sense of it all and deciding what to do" },
  { id: "P", plain: "Running the steps", name: "Process", group: "Gates", ai: 0.45, ask: "Forms, orders, schedules and approvals" },
  { id: "A", plain: "Knowing the right people", name: "Access", group: "Gates", ai: 0.4, ask: "Getting people to the right person, deal or information" },
  { id: "C", plain: "Your license or degree", name: "Credential", group: "Gates", ai: 0.5, ask: "The paper that lets you do the job" },
  { id: "T", plain: "Hands-on skill", name: "Technical", group: "Human", ai: 0.25, ask: "Work done by hand or in person" },
  { id: "R", plain: "Being trusted", name: "Relational", group: "Human", ai: 0.1, ask: "People rely on you, and you answer for the result" },
] as const;

export const exposure = (w: number[]) => {
  const total = w.reduce((a, b) => a + b, 0);
  return total ? Math.round((PIECES.reduce((sum, p, i) => sum + p.ai * w[i], 0) / total) * 1e4) / 1e4 : 0;
};

/** The score as whole dollars out of every $100 of extra pay. Halves round up: 0.735 is 74, as the paper prints it. */
export const outOf100 = (score: number) => Math.round(score * 100 + 1e-6);

/** The headline, in words anyone gets. Follows the paper's tier cutoffs. */
export const amount = (score: number) => (score >= 0.7 ? "most" : score >= 0.5 ? "more than half" : score >= 0.3 ? "less than half" : "a small part");

/** How much of one piece AI could do, in words. */
export const reachWord = (ai: number) => (ai >= 0.9 ? "almost all" : ai >= 0.8 ? "most" : ai >= 0.5 ? "about half" : ai >= 0.35 ? "less than half" : ai >= 0.2 ? "about a quarter" : "very little");

/** The paper's four tiers, section 6.1. */
export const tier = (score: number) => (score >= 0.7 ? "High-Risk" : score >= 0.5 ? "Exposed" : score >= 0.3 ? "Adapting" : "Resilient");

/** Sets one piece and shrinks or grows the others in step, so the points always add up to 100. */
export function setPiece(w: number[], i: number, value: number) {
  const rest = w.reduce((a, b, j) => (j === i ? a : a + b), 0);
  return w.map((x, j) => (j === i ? value : rest ? (x * (100 - value)) / rest : (100 - value) / 6));
}

/** Whole numbers for showing, still adding up to 100. */
export function whole(w: number[]) {
  const out = w.map(Math.floor);
  const order = w.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
  for (let n = Math.round(100 - out.reduce((a, b) => a + b, 0)), k = 0; k < n; k++) out[order[k % 7][1]]++;
  return out;
}

export type Job = { slug: string; title: string; also: string[]; w: number[]; paper: boolean };

// title | other names | K I P A C T R. A star means the split is printed in the paper. The rest are starting
// estimates made with the paper's definitions, for people to adjust. Every row must add up to 100.
const ROWS = `
*Family doctor|doctor, dr, physician, gp, general practitioner, primary care doctor, medical doctor, pediatrician, internist|25 30 10 0 15 10 10
*Surgeon|board-certified surgeon, orthopedic surgeon, heart surgeon|20 20 10 0 15 25 10
*Nurse practitioner|family nurse practitioner, np, aprn|25 30 10 0 20 10 5
*Software developer|software engineer, programmer, coder, web developer, full stack developer, app developer, frontend developer, backend developer|19 28 20 3 5 20 5
*Junior software engineer|entry-level developer, junior developer, junior programmer|10 60 0 0 10 15 5
*Mid-level software engineer|software engineer ii|20 50 5 0 5 15 5
*Senior software engineer|senior developer, lead developer|25 25 15 0 0 20 15
*Principal engineer|staff engineer, software architect, distinguished engineer|15 10 25 0 0 15 35
*General contractor|builder, construction contractor|5 55 15 0 0 20 5
*Architect|building architect, designer architect|15 30 10 0 25 15 5
*Owner's representative|owner's rep, construction owner's rep|10 50 10 5 5 0 20
*Research professor|r1 professor, research faculty, university professor, academic researcher|30 40 5 0 15 0 10
*Community college instructor|college instructor, teaching faculty, adjunct professor, vocational teacher, college teacher, trade school teacher|15 15 5 0 10 35 20
*Academic advisor|college advisor, student advisor, registrar|5 15 40 10 5 5 20
*College dean|provost, college president, university leader|5 10 30 0 15 5 35
Registered nurse|nurse, rn, hospital nurse, icu nurse, er nurse|15 15 15 0 15 25 15
Licensed practical nurse|lpn, lvn|10 10 20 0 15 30 15
Nursing assistant|cna, nurse aide, patient care tech|5 5 15 0 5 45 25
Home health aide|caregiver, personal care aide, home carer|5 5 10 0 5 40 35
Physician assistant|pa, physician associate|25 25 10 0 15 15 10
Psychiatrist|psychiatric doctor|25 25 10 0 15 0 25
Radiologist|imaging doctor|25 50 5 0 15 5 0
Emergency doctor|er doctor, emergency physician|20 25 15 0 15 20 5
Anesthesiologist|nurse anesthetist, crna|20 15 10 0 15 30 10
Dentist|orthodontist, oral surgeon|15 15 10 0 15 35 10
Dental hygienist|dental assistant|10 10 10 0 15 45 10
Pharmacist|druggist|40 15 20 0 20 0 5
Pharmacy technician|pharmacy tech|20 5 45 0 15 10 5
Physical therapist|physiotherapist, pt|15 20 5 0 15 30 15
Occupational therapist|ot|15 20 10 0 15 20 20
Speech therapist|speech language pathologist, slp|20 25 5 0 15 15 20
Therapist|counselor, psychologist, mental health counselor, psychotherapist, marriage counselor|15 25 5 0 15 0 40
Social worker|case manager, case worker|10 20 25 10 10 0 25
Paramedic|emt, ambulance, first responder|15 15 15 0 10 35 10
Medical assistant|clinical assistant|10 5 35 0 10 30 10
Medical coder|medical biller, medical billing, billing specialist, coding specialist|45 20 25 0 10 0 0
Lab technician|medical lab tech, laboratory technologist, phlebotomist|15 15 20 0 15 35 0
X-ray technician|radiology tech, radiologic technologist, ultrasound tech, sonographer, mri tech|15 10 15 0 15 40 5
Veterinarian|vet, animal doctor|20 20 10 0 15 25 10
Vet technician|veterinary assistant|10 5 15 0 10 45 15
Optometrist|eye doctor|20 25 10 0 20 20 5
Chiropractor|osteopath|15 15 5 0 15 35 15
Dietitian|nutritionist|35 25 5 0 15 0 20
Massage therapist|masseuse, bodyworker|5 5 5 0 10 50 25
Hospital administrator|healthcare administrator, clinic manager, practice manager|10 20 35 5 5 0 25
Lawyer|attorney, solicitor, legal counsel, corporate lawyer, general counsel|25 30 10 5 15 0 15
Trial lawyer|litigator, barrister, defense attorney, prosecutor, public defender|15 25 10 5 15 10 20
Judge|magistrate|15 30 10 0 15 0 30
Paralegal|legal assistant, legal secretary|25 35 30 0 5 0 5
Accountant|cpa, bookkeeping accountant, tax accountant|30 25 20 0 15 0 10
Bookkeeper|accounts payable, accounts receivable, accounting clerk|30 20 40 0 0 0 10
Tax preparer|tax advisor, enrolled agent|45 20 20 0 10 0 5
Auditor|internal auditor, external auditor|20 30 25 0 15 0 10
Financial analyst|fp&a analyst, business analyst finance|25 50 15 0 5 0 5
Financial advisor|wealth manager, financial planner, investment advisor|20 25 10 5 10 0 30
Investment banker|m&a banker, private equity|15 30 15 20 5 0 15
Stock trader|day trader, trader, portfolio manager, fund manager|25 45 5 15 5 0 5
Loan officer|mortgage broker, mortgage lender, banker|15 15 35 15 5 0 15
Bank teller|teller, bank clerk|15 5 50 5 0 5 20
Insurance agent|insurance broker, insurance sales|25 15 20 10 10 0 20
Insurance underwriter|underwriter|30 40 20 0 5 0 5
Claims adjuster|insurance adjuster, claims examiner|20 30 25 5 5 10 5
Actuary|risk analyst|25 45 5 0 20 0 5
Economist|policy analyst|35 45 0 0 15 0 5
Chief financial officer|cfo, finance director, controller|15 25 20 5 5 0 30
Chief executive|ceo, president, managing director, founder, entrepreneur, startup founder|5 20 10 15 0 0 50
Small business owner|business owner, shop owner, self-employed|10 15 15 10 0 15 35
Chief technology officer|cto, vp engineering, cio, it director|15 20 15 5 0 5 40
Manager|team lead, department manager, supervisor, middle manager, office manager|10 15 30 5 0 0 40
Engineering manager|software manager, development manager|15 15 25 0 0 10 35
Project manager|program manager, scrum master, pmp|10 20 40 0 5 0 25
Construction manager|site manager, construction superintendent, foreman|15 20 25 5 5 10 20
Product manager|product owner|15 40 15 5 0 0 25
Operations manager|chief operating officer, coo, plant manager|10 20 35 0 0 5 30
Management consultant|consultant, strategy consultant, business consultant|20 45 5 5 5 0 20
Business analyst|systems analyst, requirements analyst|20 50 20 0 0 0 10
Data analyst|bi analyst, reporting analyst, business intelligence, sql analyst|20 50 10 0 0 15 5
Data scientist|statistician, quantitative analyst, quant|25 45 5 0 10 10 5
Data engineer|etl developer, database developer, database administrator, dba|25 30 20 0 0 20 5
Machine learning engineer|ai engineer, ai researcher, mlops engineer|30 35 10 0 5 15 5
DevOps engineer|site reliability engineer, sre, cloud engineer, platform engineer|25 20 30 0 0 20 5
Software tester|qa engineer, qa tester, quality assurance, test engineer|15 35 30 0 0 15 5
Cybersecurity analyst|security engineer, penetration tester, ethical hacker, information security|30 30 15 0 10 10 5
IT support specialist|help desk, desktop support, computer technician, it technician|40 20 15 0 5 15 5
Network engineer|system administrator, sysadmin, network administrator|30 20 20 0 5 20 5
Solutions architect|cloud architect, enterprise architect|30 30 10 0 5 5 20
UX designer|ui designer, product designer, user experience designer|15 45 10 0 0 15 15
Graphic designer|illustrator, visual designer, digital artist|10 45 5 0 0 30 10
Civil engineer|structural engineer|25 30 10 0 20 5 10
Mechanical engineer|aerospace engineer, automotive engineer|25 35 10 0 10 15 5
Electrical engineer|electronics engineer, hardware engineer|25 35 10 0 10 15 5
Industrial engineer|process engineer, manufacturing engineer|20 35 25 0 5 10 5
Chemist|biologist, scientist, research scientist, chemical engineer|30 30 5 0 10 20 5
Surveyor|land surveyor, drafter, cad technician|20 25 10 0 15 25 5
Interior designer|decorator, home stager|10 30 10 10 0 20 20
Landscape architect|landscape designer|15 30 10 0 15 20 10
Elementary school teacher|teacher, primary teacher, kindergarten teacher, preschool teacher|10 15 15 0 10 15 35
High school teacher|middle school teacher, secondary teacher, math teacher, english teacher, science teacher|20 20 10 0 10 10 30
Special education teacher|special needs teacher, sen teacher|10 20 15 0 10 15 30
Teaching assistant|teacher's aide, paraprofessional|10 10 20 0 0 25 35
School principal|headteacher, school administrator, superintendent of schools|5 15 30 0 10 0 40
School counselor|guidance counselor, career counselor|15 20 15 5 10 0 35
Tutor|private tutor, test prep tutor, online tutor|40 25 0 0 5 5 25
Corporate trainer|instructional designer, learning and development, training specialist|25 40 10 0 0 10 15
Librarian|archivist, curator|30 20 20 10 10 0 10
Sales representative|account executive, salesperson, b2b sales, sales rep, business development|20 15 10 15 0 0 40
Sales manager|sales director, vp sales|10 15 20 10 0 0 45
Account manager|customer success manager, client manager, relationship manager|15 15 20 5 0 0 45
Real estate agent|realtor, real estate broker, estate agent, property agent|20 20 20 15 5 0 20
Property manager|landlord, building manager, leasing agent|10 15 35 5 5 10 20
Appraiser|home appraiser, valuation surveyor, home inspector|25 35 5 0 15 15 5
Car salesperson|car sales, auto sales, dealership sales|20 10 20 15 0 0 35
Retail salesperson|store associate, shop assistant, sales associate|20 5 15 0 0 25 35
Cashier|checkout operator, store clerk|10 0 45 0 0 25 20
Store manager|retail manager, shop manager|10 15 30 0 0 10 35
Marketing manager|marketing director, cmo, brand manager, digital marketer, marketer|20 40 15 5 0 0 20
Marketing coordinator|marketing assistant, marketing specialist, email marketer|20 45 25 0 0 0 10
Social media manager|community manager, content creator, influencer, youtuber|10 40 10 5 0 10 25
SEO specialist|ppc specialist, paid media buyer, search marketer|40 35 15 0 0 5 5
Copywriter|content writer, technical writer, blogger, ghostwriter|20 65 0 0 0 5 10
Editor|proofreader, copy editor|25 60 5 0 0 0 10
Journalist|reporter, news reporter, correspondent|20 35 5 20 0 5 15
Author|novelist, writer, screenwriter|15 50 0 5 0 10 20
Public relations specialist|publicist, communications manager, pr manager|10 35 5 25 0 0 25
Translator|interpreter, localization specialist|45 35 5 0 5 5 5
Market researcher|market research analyst, survey researcher|20 60 10 0 0 0 10
Human resources manager|hr manager, hr director, people operations, chief people officer|15 20 25 5 5 0 30
HR specialist|hr generalist, benefits specialist, payroll specialist, hr coordinator|30 20 35 0 5 0 10
Recruiter|talent acquisition, headhunter, staffing agent|10 25 15 25 0 0 25
Administrative assistant|secretary, office assistant, admin assistant, office clerk|15 25 45 0 0 5 10
Executive assistant|personal assistant, chief of staff, ea|10 20 30 15 0 0 25
Receptionist|front desk, office greeter|15 5 40 10 0 5 25
Data entry clerk|typist, transcriptionist, data processor|20 30 45 0 0 5 0
Customer service representative|customer support, call center agent, support agent, customer service|35 25 25 0 0 0 15
Supply chain manager|logistics manager, supply chain analyst|15 30 35 5 0 0 15
Purchasing manager|buyer, procurement manager, procurement specialist|15 25 30 10 0 0 20
Travel agent|travel advisor, travel planner|35 25 15 10 0 0 15
Event planner|wedding planner, meeting planner|5 15 35 15 0 5 25
Electrician|electrical contractor, lineman|20 10 5 0 15 45 5
Plumber|pipefitter, steamfitter|15 10 5 0 15 50 5
HVAC technician|air conditioning technician, heating engineer, refrigeration technician|20 15 5 0 10 45 5
Carpenter|joiner, cabinet maker, framer|10 10 5 0 0 70 5
Welder|fabricator, metalworker|10 5 5 0 10 65 5
Construction worker|laborer, builder's laborer, roofer, mason, bricklayer, drywall installer|5 5 10 0 5 70 5
Painter|house painter, decorator painter|5 5 5 0 0 75 10
Mechanic|auto mechanic, car mechanic, automotive technician, diesel mechanic|25 15 5 0 10 40 5
Aircraft mechanic|aviation technician|20 15 10 0 20 30 5
Machinist|cnc operator, tool and die maker|15 15 10 0 5 50 5
Factory worker|assembler, production worker, machine operator, assembly line worker|5 0 25 0 0 65 5
Warehouse worker|picker, packer, forklift operator, stocker|5 0 30 0 5 55 5
Handyman|maintenance worker, maintenance technician, repair technician|15 15 5 0 0 50 15
Landscaper|gardener, groundskeeper|10 10 5 0 0 60 15
Farmer|rancher, grower|20 20 15 5 0 30 10
Truck driver|cdl driver, lorry driver, delivery driver, long haul driver|5 5 20 0 20 45 5
Taxi driver|uber driver, rideshare driver, chauffeur, bus driver|10 0 15 0 15 45 15
Pilot|airline pilot, commercial pilot|15 15 20 0 20 20 10
Flight attendant|cabin crew, steward|5 0 25 0 10 30 30
Air traffic controller|atc|15 25 25 0 15 15 5
Police officer|cop, detective, sheriff, law enforcement|10 15 15 10 10 20 20
Firefighter|fire captain|10 10 10 0 10 45 15
Security guard|bouncer, loss prevention|5 5 25 5 10 25 25
Military officer|soldier, army officer|10 15 25 0 5 20 25
Chef|head chef, executive chef|15 15 10 0 0 45 15
Cook|line cook, fast food worker, kitchen staff, baker|10 0 20 0 0 60 10
Waiter|waitress, server, bartender, barista|10 0 15 0 0 40 35
Restaurant manager|hotel manager, hospitality manager|5 10 30 0 0 15 40
Hotel housekeeper|housekeeper, cleaner, janitor, maid|0 0 20 0 0 65 15
Hairdresser|barber, hairstylist, cosmetologist, nail technician, beautician|5 10 0 0 10 45 30
Personal trainer|fitness coach, yoga teacher, fitness instructor, gym trainer|20 15 0 0 5 20 40
Sports coach|athletic coach, football coach|15 25 5 0 0 15 40
Childcare worker|nanny, babysitter, daycare worker|5 5 10 0 5 25 50
Clergy|pastor, priest, minister, rabbi, imam|15 20 5 0 5 0 55
Funeral director|mortician, undertaker|10 5 25 0 15 20 25
Photographer|wedding photographer, portrait photographer|5 15 5 10 0 45 20
Video editor|film editor, videographer, motion designer|10 40 10 0 0 30 10
Animator|3d artist, game artist, game designer|10 40 5 0 0 35 10
Musician|singer, composer, music producer, music teacher|10 20 0 5 0 40 25
Actor|performer, voice actor, dancer, comedian|5 20 0 10 0 40 25
Fashion designer|stylist, clothing designer|10 35 5 10 0 25 15
Nonprofit director|executive director, fundraiser, grant writer|10 25 15 20 0 0 30
City planner|urban planner, town planner|20 35 25 0 10 0 10
Government administrator|civil servant, public administrator, politician|10 15 35 10 0 0 30
Environmental scientist|geologist, environmental engineer, sustainability consultant|25 40 10 0 10 10 5
`;

export const slugOf = (s: string) => s.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const jobs: Job[] = ROWS.trim().split("\n").map((row) => {
  const [name, also, w] = row.split("|");
  const title = name.replace("*", "");
  return { slug: slugOf(title), title, also: also.split(", "), w: w.split(" ").map(Number), paper: name.startsWith("*") };
});
export const jobBySlug = (slug: string) => jobs.find((j) => j.slug === slug);

/** How many letters apart two words are, so a small typo still finds the job. */
function apart(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

const words = (s: string) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9&]+/g, " ").trim();

/** The closest jobs to what someone typed, best first. */
export function findJobs(typed: string, max = 6): Job[] {
  const q = words(typed);
  if (q.length < 2) return [];
  const parts = q.split(" ");
  const rate = (name: string, main: boolean) => {
    const n = words(name), bonus = main ? 1 : 0;
    if (n === q) return 100 + bonus;
    if (n.startsWith(q)) return 80 + bonus;
    if (q.length > 2 && ` ${n}`.includes(` ${q}`)) return 60 + bonus;
    const has = n.split(" ");
    if (n.length > 3 && ` ${q} `.includes(` ${n} `)) return 40 + has.length * 5 + bonus; // "senior tax accountant in Miami" finds tax accountant
    if (parts.length > 1 && parts.every((p) => has.some((h) => h.startsWith(p)))) return 35 + bonus;
    if (q.length > 4 && apart(n, q) <= (q.length > 7 ? 2 : 1)) return 20 + bonus;
    return 0;
  };
  return jobs
    .map((j) => [Math.max(rate(j.title, true), ...j.also.map((a) => rate(a, false))), j] as const)
    .filter(([r]) => r > 0)
    .sort((a, b) => b[0] - a[0])
    .slice(0, max)
    .map(([, j]) => j);
}
