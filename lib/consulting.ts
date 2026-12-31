// The consulting offer: a free audit, a first project, then a data scientist and an engineer on your team by the month.
// Prices are starting points. Change them here and the page, the search description and the form follow.
export const FIRST_PROJECT = 2500;
/** Dr. Lee's rule for every done-for-you offer: three seats, by application, and applying doesn't guarantee one. The free audit is open to anyone. */
export const SEATS = "three";

export interface Plan { name: string; price: number; line: string; gets: string[]; pick?: boolean }
export const plans: Plan[] = [
  { name: "Care", price: 500, line: "Keep what we built running.", gets: ["We watch it and get it running again if something breaks", "Small changes as your business changes", "A short monthly note on what it did"] },
  { name: "Embedded", price: 2500, line: "An engineer on your team a few hours a week, with Dr. Lee leading the work.", pick: true, gets: ["Everything in Care", "One new project every month, from your list", "A regular check-in with your team", "Dr. Lee reviews the work"] },
  { name: "Embedded Plus", price: 5000, line: "More hours, and Dr. Lee as your AI advisor.", gets: ["Everything in Embedded", "More engineering hours each week", "A monthly working session with Dr. Lee", "Help choosing tools and training your people"] },
];

export const sizes: Record<string, string> = {
  solo: "Just me",
  small: "2 to 10 people",
  medium: "11 to 50 people",
  large: "51 to 250 people",
  xl: "More than 250 people",
};

export const topics: Record<string, string> = {
  consulting: "Consulting or a free audit",
  masterclass: "A masterclass",
  team: "Training for my team",
  speaking: "Speaking or media",
  other: "Something else",
};

/** How we know each thing on the audit page. */
export type Source = "We counted it" | "You told us" | "Our estimate";
export interface Finding { what: string; proof: string; source: Source; help: string }
/** Made-up businesses, to show what the one-page audit looks like. */
export const samples: { id: string; label: string; business: string; findings: [Finding, Finding, Finding] }[] = [
  {
    id: "home", label: "Home services", business: "A 14-person air conditioning company",
    findings: [
      { what: "Calls after 5 pm go to voicemail", proof: "11 missed calls last week. Three got a call back.", source: "We counted it", help: "An AI receptionist answers after hours, books the visit, and wakes someone for a real emergency." },
      { what: "Quotes go out and nobody follows up", proof: "About 40 quotes from last month have had no second message.", source: "We counted it", help: "A follow-up is drafted two days after each quote, ready to approve." },
      { what: "The schedule is retyped every morning", proof: "The office manager spends about an hour a day on it.", source: "You told us", help: "Jobs move from the booking form to the calendar on their own." },
    ],
  },
  {
    id: "office", label: "Accounting", business: "A 9-person accounting firm",
    findings: [
      { what: "Staff chase clients for missing documents", proof: "Two people, most of every Friday.", source: "You told us", help: "A tracker knows what's missing for each client and drafts the reminder." },
      { what: "New inquiries wait for an answer", proof: "The last ten waited a day and a half on average.", source: "We counted it", help: "A useful first reply goes out in minutes, with times to talk." },
      { what: "The same questions get answered over and over", proof: "Probably four hours a week across the team.", source: "Our estimate", help: "A private assistant finds the answer in your own files and shows where it came from." },
    ],
  },
  {
    id: "wholesale", label: "Wholesale", business: "A 32-person parts distributor",
    findings: [
      { what: "Orders arrive by email and get typed in by hand", proof: "About 60 a day, three minutes each. That's three hours.", source: "We counted it", help: "AI reads the order and fills in the system. A person checks it before it's saved." },
      { what: "Supplier bills are matched by hand", proof: "It takes the last two days of every month.", source: "You told us", help: "Bills are matched to orders, and only the ones that don't match reach a person." },
      { what: "Regular customers go quiet and nobody notices", proof: "Likely a few every quarter.", source: "Our estimate", help: "A Monday list of who stopped ordering, and what they used to buy." },
    ],
  },
  {
    id: "hospitality", label: "Restaurant", business: "A restaurant with two locations",
    findings: [
      { what: "The phone rings through the dinner rush", proof: "27 calls between 6 and 8 pm on Friday. 12 were answered.", source: "We counted it", help: "An AI host takes reservations and answers hours, parking and menu questions." },
      { what: "Private party requests sit in the inbox", proof: "Four came in last month. One got a quote.", source: "We counted it", help: "Each request gets a quick reply and a draft quote for the manager to send." },
      { what: "Ordering is done from memory", proof: "The kitchen manager spends his Sunday nights on it.", source: "You told us", help: "A suggested order built from last week's sales, ready to edit." },
    ],
  },
];
