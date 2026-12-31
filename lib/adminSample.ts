// The sample week shown on the traffic class page. SplitIt is the class's practice app, and every number is made up.
// The numbers have to agree with each other: the 780 visitors are the same 780 in the flow, the funnel and the links.

export type Status = "good" | "watch" | "fix";
export type Chart = "errors" | "uptime" | "speed" | "backups" | "locks" | "pages" | "visitors" | "links" | "chats" | "search" | "plan" | "funnel" | "ads";

export interface Panel {
  chart: Chart;
  group: string;
  question: string;
  tool: string;
  module: number;
  status: Status;
  big: string;
  unit: string;
  why: string;
  next: string;
  /** What counts as good, watch and fix. An empty string leaves that zone out. */
  zones: [string, string, string];
  /** Where the pointer sits on the scale, in percent. */
  at: number;
  native: {
    where: string;
    head?: string[];
    rows: string[][];
    /** The one cell to look at: row, column. */
    look: [number, number];
    read: string;
  };
}

const working = "Is it working?";
const coming = "Who's coming?";
const buying = "Are they buying?";

export const panels: Panel[] = [
  {
    chart: "errors", group: working, question: "Did anything break?", tool: "Sentry", module: 3, status: "good",
    big: "0", unit: "errors in the last 24 hours",
    why: "A broken button loses customers, and many of them never tell you.",
    next: "Nothing. Friday's error is fixed. Check that it stays gone.",
    zones: ["0", "", "1 or more"], at: 25,
    native: { where: "Sentry: Issues", head: ["Issue", "Events", "Users"], rows: [["TypeError: cannot read “total”", "12", "4"]], look: [0, 2], read: "Read Users first. 12 events from 4 people is one problem, not twelve." },
  },
  {
    chart: "uptime", group: working, question: "Is it open?", tool: "UptimeRobot", module: 3, status: "good",
    big: "99.93%", unit: "of the week",
    why: "If it's down when they come, they may not come back.",
    next: "Nothing. It was down for 7 minutes on Thursday.",
    zones: ["99.9% or more", "99% to 99.9%", "Under 99%"], at: 18,
    native: { where: "UptimeRobot: your monitor", rows: [["Now", "Up"], ["Last 7 days", "99.93%"], ["Outages", "1"], ["Down for", "7 min"]], look: [1, 1], read: "Find the outage, then ask what you changed that day." },
  },
  {
    chart: "speed", group: working, question: "Is it fast on a phone?", tool: "Lighthouse", module: 3, status: "good",
    big: "94", unit: "out of 100",
    why: "Some people leave a slow page before they've read a word.",
    next: "Nothing. Check again after your next big change.",
    zones: ["90 to 100", "50 to 89", "0 to 49"], at: 18,
    native: { where: "PageSpeed Insights: Mobile", rows: [["Performance", "94"], ["Accessibility", "100"], ["Best Practices", "96"], ["SEO", "100"]], look: [0, 1], read: "Performance is the one on your admin page. It moves a little on every run." },
  },
  {
    chart: "backups", group: working, question: "Could you get your data back?", tool: "Supabase backups", module: 3, status: "good",
    big: "5 hours", unit: "since the last copy",
    why: "Everything saved after your last backup is what you'd lose.",
    next: "Nothing. Test a restore again next month.",
    zones: ["Under 26 hours, tested", "Older, or never tested", "None"], at: 12,
    native: { where: "Supabase: Database, Backups", head: ["Copy", "Saved"], rows: [["Sunday", "2:00 AM"], ["Saturday", "2:00 AM"], ["Friday", "2:00 AM"]], look: [0, 1], read: "Check the newest time. Then restore one into a test copy, because that's the only proof." },
  },
  {
    chart: "locks", group: working, question: "Are the windows locked?", tool: "Security headers", module: 3, status: "good",
    big: "6 of 6", unit: "locks on",
    why: "They tell browsers to block common tricks that attackers try on your visitors.",
    next: "Nothing. Check again after you change hosts.",
    zones: ["6 of 6", "4 or 5", "3 or fewer"], at: 16,
    native: { where: "Chrome: Developer tools, Network, Response headers", rows: [["content-security-policy", "on"], ["strict-transport-security", "on"], ["x-content-type-options", "on"], ["x-frame-options", "on"], ["referrer-policy", "on"], ["permissions-policy", "on"]], look: [0, 0], read: "Look for all six names. A missing name is an open window." },
  },
  {
    chart: "pages", group: working, question: "Can Google read your pages?", tool: "Your site check", module: 3, status: "good",
    big: "5 of 5", unit: "pages",
    why: "A page that Google can't read will never bring you a visitor from search.",
    next: "Nothing. Module 5 adds what people searched for.",
    zones: ["All of them", "Most of them", "Half or fewer"], at: 16,
    native: { where: "Search Console: Indexing, Pages", rows: [["Indexed", "5"], ["Not indexed", "0"]], look: [0, 1], read: "Indexed means Google has the page and can show it. From Module 5 you check it here." },
  },
  {
    chart: "visitors", group: coming, question: "Are more people coming?", tool: "Google Analytics", module: 4, status: "good",
    big: "780", unit: "visitors, up from 630 last week",
    why: "It's the top of everything. With no visitors, nothing below can move.",
    next: "Look at the shape over eight weeks. One week can fool you.",
    zones: ["Going up", "About the same", "Going down"], at: 12,
    native: { where: "Google Analytics: Reports, Acquisition, Traffic acquisition", head: ["Session channel group", "Sessions"], rows: [["Organic Social", "305"], ["Direct", "255"], ["Organic Search", "190"], ["Email", "130"], ["Paid Search", "100"], ["Referral", "80"], ["Total", "1,060"]], look: [6, 1], read: "Sessions are visits. There are more of them than people, because some people came twice." },
  },
  {
    chart: "links", group: coming, question: "Which link did it?", tool: "UTM links", module: 4, status: "good",
    big: "Newsletter", unit: "wins on sign-ups",
    why: "The video got the most clicks. The newsletter got the most sign-ups.",
    next: "Write the next newsletter before the next video.",
    zones: ["Beats your average", "About average", "Below average"], at: 12,
    native: { where: "Google Analytics: Traffic acquisition, by Session campaign", head: ["Session campaign", "Key events"], rows: [["newsletter-dec", "14"], ["short-video-1", "4"], ["forum-post-1", "3"]], look: [0, 1], read: "These names come from your UTM links. Without tags, this table can't tell them apart." },
  },
  {
    chart: "chats", group: coming, question: "What are people asking?", tool: "tawk.to", module: 4, status: "fix",
    big: "8 of 23", unit: "chats were about sign-up",
    why: "Charts show where people get stuck. Chat tells you why, in their own words.",
    next: "Read those 8 chats before you touch the form.",
    zones: ["Mixed questions", "One keeps coming up", "It's about signing up or paying"], at: 84,
    native: { where: "tawk.to: Inbox", rows: [["“It wants my phone number. Why?”"], ["“Do my friends need an account too?”"], ["“The code never came.”"]], look: [0, 0], read: "The count is on your admin page. The reasons are in here." },
  },
  {
    chart: "search", group: coming, question: "Can people find you on Google?", tool: "Google Search Console", module: 5, status: "watch",
    big: "312", unit: "clicks in four weeks",
    why: "These people were already looking for what you made.",
    next: "Improve the page for “split a bill with friends”. It's number 11.",
    zones: ["First 10", "11 to 20", "Past 20"], at: 48,
    native: { where: "Search Console: Performance, Search results", rows: [["Total clicks", "312"], ["Total impressions", "10.4K"], ["Average CTR", "3%"], ["Average position", "14.2"]], look: [3, 1], read: "A lower position is better. An impression means you showed up. A click means they came." },
  },
  {
    chart: "plan", group: coming, question: "Are you on plan?", tool: "Your one-page plan", module: 6, status: "watch",
    big: "4,900", unit: "visits of 5,600 planned by now",
    why: "Growth feels fast or slow. The line tells you which.",
    next: "You're 700 visits behind. Fix sign-up first, then add one more newsletter a week.",
    zones: ["On the line or above", "A little below", "Far below"], at: 48,
    native: { where: "Your one-page plan", head: ["By", "Planned", "So far"], rows: [["Week 4", "1,600", "1,660"], ["Week 8", "5,600", "4,900"], ["Week 12", "14,000", ""], ["Year one", "100,000", ""]], look: [1, 2], read: "This one has no outside tool. You wrote it with the Red Team, and only you change it." },
  },
  {
    chart: "funnel", group: buying, question: "Where do people quit?", tool: "PostHog", module: 10, status: "fix",
    big: "265", unit: "people quit at the sign-up form",
    why: "Fixing one leaky step can beat doubling your visitors.",
    next: "Drop the phone number from the form, then measure again next week.",
    zones: ["Most go on", "About half go on", "Few go on"], at: 84,
    native: { where: "PostHog: Product analytics, Funnel", head: ["Step", "People", "Went on"], rows: [["Visited", "780", ""], ["Opened sign-up", "312", "40%"], ["Joined", "47", "15%"], ["Paid", "14", "30%"]], look: [2, 2], read: "Set it to “relative to the previous step”. The lowest number is your leak." },
  },
  {
    chart: "ads", group: buying, question: "Is the ad paying for itself?", tool: "Google Ads", module: 11, status: "good",
    big: "$35", unit: "to win a customer worth $48",
    why: "An ad is only worth it when a customer brings in more than they cost.",
    next: "Run the same small test one more week. Don't raise the budget yet.",
    zones: ["Well under their worth", "Close to it", "More than they're worth"], at: 22,
    native: { where: "Google Ads: Campaigns", rows: [["Cost", "$70.00"], ["Clicks", "75"], ["Conversions", "2"], ["Cost / conv.", "$35.00"]], look: [3, 1], read: "Clicks are easy to buy. Read Cost / conv. and compare it with what a customer is worth." },
  },
];

export const sources: [string, number][] = [["Your posts and emails", 318], ["Typed your address", 190], ["Google search", 137], ["Ads", 75], ["Other sites", 60]];
export const steps: [string, number][] = [["Visited", 780], ["Opened sign-up", 312], ["Joined", 47], ["Paid", 14]];

export const howTaught: [string, string][] = [
  ["Set it up", "An agent does the clicking. You sign in."],
  ["Read it in the tool", "Find the one number that counts, on the tool's own screen."],
  ["Put it on your admin page", "As a chart, with why it matters and how to read it."],
  ["Decide what to do", "Good, watch or fix. Then one next step."],
];
