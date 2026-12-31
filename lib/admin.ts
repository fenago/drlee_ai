// What's in the admin, who can do what, and what the unfinished pages will become.

export type StaffRole = "manager" | "admin" | "super_admin";
export type Role = "prospect" | "customer" | StaffRole;

/** A manager can give up to this much off. Free coupons and dollar amounts need an admin. */
export const MANAGER_MAX_PERCENT = 50;

export const roles: Record<Role, { name: string; who: string; how: string; can: string[] }> = {
  prospect: {
    name: "Prospect",
    who: "Anyone who made an account or joined the email list and hasn't bought yet.",
    how: "Happens by itself.",
    can: ["Sign in", "Read the free chapters"],
  },
  customer: {
    name: "Customer",
    who: "Anyone who bought a masterclass, including with a free coupon.",
    how: "Happens by itself when they check out.",
    can: ["Everything a prospect can do", "Open the masterclasses they own, once content access is built"],
  },
  manager: {
    name: "Manager",
    who: "Someone who runs things day to day.",
    how: "A super admin picks them.",
    can: ["See people, sales, traffic and activity", `Make coupons up to ${MANAGER_MAX_PERCENT}% off`, "Answer live chat, once you invite them in tawk.to"],
  },
  admin: {
    name: "Admin",
    who: "Someone you trust with money and content.",
    how: "A super admin picks them.",
    can: ["Everything a manager can do", "Make any coupon, including free ones", "Change prices and connections", "Make Google ads and switch them on", "Turn any coupon off or on", "Edit content, once that page is built"],
  },
  super_admin: {
    name: "Super admin",
    who: "The owner. That's you, Dr. Lee.",
    how: "Set up by hand. Nobody can change their own role.",
    can: ["Everything an admin can do", "Give out and take away staff roles"],
  },
};
export const staffRoles: StaffRole[] = ["manager", "admin", "super_admin"];

export interface Section {
  id: string;
  name: string;
  /** One line at the top of the page. */
  about: string;
  /** Pages that aren't built yet say what they'll do and what has to come first. */
  soon?: { does: string[]; first: string };
}

export const groups: { name: string; sections: Section[] }[] = [
  {
    name: "Business",
    sections: [
      { id: "", name: "Overview", about: "How things are going, at a glance." },
      { id: "sales", name: "Sales", about: "Who bought what, and who started to buy but stopped." },
      { id: "coupons", name: "Coupons", about: "Give a masterclass away or take some off the price." },
      { id: "partners", name: "Partners", about: "People who share the masterclasses for a share of each sale, and what you owe them." },
      { id: "prices", name: "Prices", about: "Change what a masterclass or a bundle costs. It goes live right away." },
      {
        id: "reports",
        name: "Reports",
        about: "Which masterclasses sell, and where buyers come from.",
        soon: {
          does: ["Sales by masterclass, by format and by month", "How many visitors become prospects, and how many prospects buy", "Which coupons bring in sales, not just clicks", "A file you can download for your accountant"],
          first: "A few weeks of real sales, so there's something to compare.",
        },
      },
    ],
  },
  {
    name: "Advertising",
    sections: [
      { id: "keywords", name: "Keywords", about: "What people type into Google for each masterclass, and what a click would cost you." },
      { id: "ads", name: "Google Ads", about: "Make an ad, switch it on, and see what it brought in." },
    ],
  },
  {
    name: "Your website",
    sections: [
      { id: "traffic", name: "Traffic", about: "How many people visit and where they come from. From Google Analytics." },
      { id: "search", name: "Search", about: "How people find you in Google and Bing. From Search Console and Bing Webmaster Tools." },
      { id: "behavior", name: "Behavior", about: "What people do once they're here, and where they stop. From PostHog." },
      { id: "events", name: "Events", about: "Every kind of thing people do on the site, and how often." },
      { id: "errors", name: "Errors", about: "What broke for visitors, and how many people it hit. From Sentry." },
      { id: "health", name: "Site health", about: "Speed and quality scores from Google Lighthouse." },
    ],
  },
  {
    name: "People",
    sections: [
      { id: "people", name: "People", about: "Everyone with an account, on the email list, or who bought something." },
      { id: "roles", name: "Roles", about: "The five roles and what each one can do." },
      {
        id: "access",
        name: "Course access",
        about: "Who can open which masterclass.",
        soon: {
          does: ["Open a masterclass for a buyer the moment they pay", "Give someone access by hand, or take it back after a refund", "Set access that ends on a date", "Add a whole team at once"],
          first: "Your answer on where buyers will take the masterclasses: on this site or in the app.",
        },
      },
    ],
  },
  {
    name: "Teaching",
    sections: [
      { id: "masterclasses", name: "Masterclasses", about: "Every masterclass, its prices and whether it's open." },
      {
        id: "content",
        name: "Content library",
        about: "One home for modules, chapters, videos, slides and downloads.",
        soon: {
          does: ["Add and edit modules and chapters", "Upload videos, slides and files, and choose which are free", "Put things in order by dragging them", "See what's missing from each masterclass"],
          first: "Your OK to finish the library tables in the database. They're started but empty.",
        },
      },
      {
        id: "live",
        name: "Live cohorts",
        about: "Dates, seats and sessions for the live classes.",
        soon: {
          does: ["Set start dates and how many seats there are", "See who's in each cohort", "Post the meeting link and the recording", "Show the next start date on the masterclass page"],
          first: "The date of your first live cohort.",
        },
      },
      {
        id: "progress",
        name: "Progress",
        about: "How far students have come, and their certificates.",
        soon: {
          does: ["See who's moving and who's stuck", "See where people stop in each masterclass", "Give out certificates", "Nudge someone who's gone quiet"],
          first: "Course access and the content library.",
        },
      },
    ],
  },
  {
    name: "Talking to people",
    sections: [
      { id: "chat", name: "Live chat", about: "Answer visitors through tawk.to." },
      {
        id: "email",
        name: "Email campaigns",
        about: "Write to your list, your prospects or your customers.",
        soon: {
          does: ["Send a new chapter or masterclass to the whole list", "Write only to people who started checkout and stopped", "A short welcome series for new sign-ups", "An unsubscribe link in every email, which the law requires"],
          first: "A real sending service on your drlee.ai address. Gmail isn't made for mailing a list.",
        },
      },
      {
        id: "reviews",
        name: "Reviews",
        about: "What students say, and what goes on the site.",
        soon: {
          does: ["Ask for a review when someone finishes", "Approve the ones that go on a masterclass page", "Only show reviews from people who really bought"],
          first: "Your first few finished students.",
        },
      },
    ],
  },
  {
    name: "System",
    sections: [
      { id: "activity", name: "Activity", about: "Who on your team did what, and when." },
      { id: "connections", name: "Connections", about: "Set up Google Analytics, Google Search Console, Bing, PostHog, Sentry and Lighthouse, one step at a time." },
      { id: "settings", name: "Settings", about: "What's connected, and quick links to everything behind the site." },
    ],
  },
];
export const sections = groups.flatMap((g) => g.sections);

// The shapes the admin's own API sends back.
export interface Coupon {
  id: string;
  code: string;
  active: boolean;
  free: boolean;
  off: string;
  slug: string | null;
  format: string | null;
  used: number;
  max: number | null;
  expires: number | null;
  note: string;
  by: string;
}
export interface Sale {
  id: string;
  at: number;
  name: string;
  email: string;
  what: string;
  format: string;
  cents: number;
  offCents: number;
  status: "paid" | "clearing" | "unfinished" | "open";
  /** The Google ad it came from: which campaign, and the keyword. */
  ad?: { campaign: string; term: string };
}
export interface PriceRow {
  item: string;
  name: string;
  about: string;
  open: boolean;
  prices: Partial<Record<"selfPaced" | "cohort" | "founder" | "bootcamp", number>>;
  formats: ("selfPaced" | "cohort" | "founder" | "bootcamp")[];
}
export type Errors =
  | { ready: false }
  | {
      ready: true;
      daily: [string, number][];
      more: boolean;
      issues: { id: string; title: string; where: string; times: number; people: number; last: string; fresh: boolean; url: string }[];
      browsers: [string, number][];
    };
/** One search engine's side of the Search page. When it isn't ready, state says what's missing. */
export type SearchSide =
  | { state: "key" | "off" }
  | { state: "access"; email: string }
  | { state: "error"; text: string }
  | {
      state: "ready";
      clicks: number;
      /** How many times the site showed up in results. */
      shown: number;
      /** Average place in the results. 1 is the top. */
      place: number | null;
      /** Day, clicks, times shown. */
      daily: [string, number, number][];
      queries: [string, number, number][];
      pages: [string, number, number][];
      sitemaps: { url: string; status: string; read: string | null; pages: number }[];
    };
export interface Search {
  google: SearchSide;
  bing: SearchSide;
}
export type Behavior =
  | { ready: false }
  | { ready: true; visitors: number; looked: number; checkout: number; bought: number; signedUp: number; rage: number; clicks: [string, number][]; ragePages: [string, number][];
      /** Day, visitors, newsletter sign-ups. */
      daily: [string, number, number][];
      /** People by the week they first came, and how many were back each week after. */
      weeks: { name: string; kept: number[] }[];
      chapter: [string, number][] };
