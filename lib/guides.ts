// Answer pages for the questions people type into Google and ChatGPT about apps they vibe coded.
// Every fact about a product comes from that product's own documentation, listed under `sources`.
// Read the sources again before changing `checked`.

export type GuideStep = { title: string; look: string; fix: string };
export type Guide = {
  slug: string;
  product: string;
  title: string;
  heading: string;
  description: string;
  answer: string;
  table: [see: string, means: string, go: string][];
  steps: GuideStep[];
  prompt: string;
  wont: string[];
  questions: [string, string][];
  sources: [string, string][];
  published: string;
  checked: string;
};

const recrawl: [string, string] = ["Google Search Central: ask Google to recrawl", "https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl"];
const js: [string, string] = ["Google Search Central: JavaScript basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"];

const tellGoogle: GuideStep = {
  title: "Did you tell Google it exists?",
  look: "A new app has no links pointing to it, so Google may not have come across it. In Google Search Console, paste your address into the box at the top. “URL is unknown to Google” means exactly that.",
  fix: "Send Google your sitemap, then press Request indexing on your home page and your two or three most important pages. Google says crawling can take anywhere from a few days to a few weeks, and asking again doesn't speed it up. Do the same in Bing Webmaster Tools.",
};

const words: GuideStep = {
  title: "Does the page use words people search for?",
  look: "Read your title and your first two sentences as if you'd never seen the app. Would a stranger know what it does and who it's for? “Welcome to Nexio” tells Google nothing.",
  fix: "Say it plainly: “Split a restaurant bill between friends. Free, no sign-up.” Give each thing your app helps with its own page, with its own title. This is the slow part, and it's the part that brings strangers.",
};

export const guides: Guide[] = [
  {
    slug: "lovable-app-not-showing-on-google",
    product: "Lovable",
    title: "Lovable app not showing up on Google? 6 checks, in order",
    heading: "Your Lovable app isn't showing up on Google. Check these six things, in order.",
    description: "Why a Lovable app doesn't appear on Google, from the address it lives at to the words on the page, with a free check and a message to paste into Lovable.",
    answer: "Two common reasons: Google hasn't been told about the app yet, or the app is published somewhere that can't appear in search. You don't need to rebuild it, and if Lovable hosts it, you don't need to pay for a pre-rendering service. Work down this page and stop when you find yours.",
    table: [
      ["Nothing at all comes up", "Google doesn't have your app", "Checks 1 to 5"],
      ["Your app comes up here, but not when you search for what it does", "Google has it, and doesn't think it matches", "Check 6"],
      ["It comes up with the wrong name or description", "Your title and description are too generic", "Check 6"],
    ],
    steps: [
      {
        title: "Is it published where search can see it?",
        look: "Lovable says three kinds of address never appear in search: projects you haven't published, projects with restricted access, and branded workspace addresses, the ones that look like your-app.your-workspace.lovable.app.",
        fix: "Publish it publicly. If yours is a workspace address, connect your own domain. Lovable recommends your own domain for building a search presence anyway.",
      },
      {
        title: "Is something telling Google to stay out?",
        look: "One line of code called noindex hides a page from search. A file called robots.txt can block the whole app. Both can be left over from testing, and your app looks perfectly normal to you.",
        fix: "Run our free check, or open More, then Analytics, then SEO & AEO in Lovable and run a scan. Lovable marks this kind of problem with a red X.",
      },
      {
        title: "Do crawlers get a finished page?",
        look: "It depends on when the app was made. Newer Lovable apps send a finished page to everyone. Older ones, built with React and Vite, send a finished page only to crawlers Lovable has verified, such as Google, Bing and ChatGPT. Lovable warns that anything loading late can still be missing.",
        fix: "To see what Google gets, use URL Inspection in Google Search Console. A scanner from outside, ours included, may show an older app as empty when Google sees it fine. Lovable can also upgrade an older app to the newer kind.",
      },
      {
        title: "Is there a sitemap?",
        look: "A sitemap is a list of your pages, made for search engines. Lovable says it creates a robots.txt with every new project, but not always a sitemap. Open your address with /sitemap.xml on the end.",
        fix: "If you see an error, ask Lovable to create one. Then publish again, because Google reads the live app and not your preview.",
      },
      {
        ...tellGoogle,
        fix: "Connect Google Search Console from the SEO & AEO tab. Lovable can verify the app and send your sitemap for you. Then press Request indexing on your home page. Google says crawling can take anywhere from a few days to a few weeks, and asking again doesn't speed it up.",
      },
      words,
    ],
    prompt: `My app isn't showing up on Google. Check these one at a time and tell me what you find before you change anything.

1. Is the app published publicly, on an address that is allowed to appear in search?
2. Is there a noindex tag or header on any public page, or a robots.txt rule that blocks crawlers?
3. Which stack does this app use, TanStack Start or React + Vite? Does any important text load late?
4. Is there a sitemap.xml that lists every public page, using my real domain?
5. Does each public page have its own title, description and one clear main heading?

Then fix what's wrong, one item at a time. After each fix, tell me in one plain sentence what changed and how I can check it myself. Don't change how the app works, and don't invent facts about it.`,
    wont: [
      "Paying for a pre-rendering service, while Lovable hosts the app. Lovable says its own hosting covers it.",
      "Adding an llms.txt file. Lovable's own review doesn't count a missing one as a problem.",
      "Pressing Request indexing every day. It doesn't change your place in the queue.",
    ],
    questions: [
      ["Can a Lovable app rank on Google?", "Yes, like any other web app. Being readable gets you in. Your place depends on the words, on other sites linking to you, and on who else is answering the same search."],
      ["Do I need my own domain?", "A public lovable.app address can appear in search. Branded workspace addresses can't. Your own domain is the better home, because the links and reputation you earn stay with you."],
      ["I moved my app off Lovable. Does this still hold?", "Not all of it. Lovable's pre-rendering comes with its hosting. If you export an older React and Vite app and host it yourself, check what crawlers receive."],
    ],
    sources: [["Lovable: optimize your app for SEO and AI search", "https://docs.lovable.dev/features/seo-aeo"], recrawl, js],
    published: "2026-12-23",
    checked: "2026-12-23",
  },
  {
    slug: "replit-app-not-showing-on-google",
    product: "Replit",
    title: "Replit app not showing up on Google? 6 checks, in order",
    heading: "Your Replit app isn't showing up on Google. Check these six things, in order.",
    description: "Why a Replit app doesn't appear on Google: how it's published, what crawlers receive, and one setting not to change in a hurry. With a free check and a message for Agent.",
    answer: "Two common reasons: Google hasn't been told about the app yet, or the first page it receives is nearly empty until JavaScript runs. Replit can fix most of the technical side for you. Work down this page and stop when you find yours.",
    table: [
      ["Nothing at all comes up", "Google doesn't have your app", "Checks 1 to 5"],
      ["Your app comes up here, but not when you search for what it does", "Google has it, and doesn't think it matches", "Check 6"],
      ["It comes up with the wrong name or description", "Your title and description are too generic", "Check 6"],
    ],
    steps: [
      {
        title: "Is it published, and is it public?",
        look: "Open your published address in a private browser window, where you aren't signed in to Replit. If you can't see the app, neither can Google. Private apps don't get an SEO rating from Replit either, so a missing rating is a clue.",
        fix: "Publish it publicly from the Publishing tool. Then connect your own domain, which Replit lists among its best practices.",
      },
      {
        title: "Is something telling Google to stay out?",
        look: "One line of code called noindex hides a page from search. A file called robots.txt can block the whole app. Both can be left over from testing, and your app looks perfectly normal to you.",
        fix: "Run our free check. It looks for both and tells you which line to remove.",
      },
      {
        title: "Do crawlers get a finished page?",
        look: "Many apps send an almost empty page, then fill it in with JavaScript. Google can run JavaScript. Google also says that not all bots can, and recommends sending finished pages. Our free check shows you the words that arrive first.",
        fix: "Ask Agent to send your public pages already finished, using server-side rendering or pre-rendering. The screens behind your sign-in don't need it.",
      },
      {
        title: "Is there a sitemap?",
        look: "A sitemap is a list of your pages, made for search engines. Open your address with /sitemap.xml on the end. An error, or your home page appearing again, means you don't have one.",
        fix: "Ask Agent to create a sitemap.xml and a robots.txt, then publish again. On a paid plan, SEO Agent in the Growth pane can scan for this and fix it.",
      },
      tellGoogle,
      words,
    ],
    prompt: `My published app isn't showing up on Google. Check these one at a time and tell me what you find before you change anything.

1. Is there a noindex tag or header on any public page, or a robots.txt rule that blocks crawlers?
2. When someone requests a public page, does the first HTML already contain the words on it, or is it nearly empty until JavaScript runs?
3. Is there a sitemap.xml that lists every public page, using my real domain?
4. Does each public page have its own title, description and one clear main heading?

Then fix what's wrong, one item at a time. If public pages arrive empty, use server-side rendering or pre-rendering for those pages only. Don't change the deployment type. Don't change how the app works, and don't invent facts about it. After each fix, tell me in one plain sentence what changed and how I can check it myself.`,
    wont: [
      "Switching to a Static Deployment in a hurry. You may read that static is best for search. Replit says it doesn't work with apps made using Agent. Changing the type also takes your app offline, deletes its saved replit.app address and disconnects your own domain.",
      "Chasing a perfect SEO rating. Replit's rating covers the technical side, and it says its SEO Agent doesn't write your content for you.",
      "Pressing Request indexing every day. It doesn't change your place in the queue.",
    ],
    questions: [
      ["What does Replit's SEO rating mean?", "After you publish, Replit tests your live pages with Lighthouse and shows Healthy, Needs Work or Weak. With several pages, you see the lowest one. It measures the basics. It doesn't say whether anybody searches for what you made."],
      ["Do I need my own domain?", "Replit recommends one, because it builds trust with visitors and search engines. The links and reputation you earn also stay with you if you move."],
      ["Is SEO Agent free?", "Replit says SEO Agent needs a paid plan and a published app. You can still paste the message above into Agent."],
    ],
    sources: [["Replit: SEO rating", "https://docs.replit.com/features/publishing/seo-rating"], ["Replit: SEO Agent", "https://docs.replit.com/features/publishing/seo-agent"], ["Replit: deployment types", "https://docs.replit.com/features/publishing/deployment-types"], recrawl, js],
    published: "2026-12-23",
    checked: "2026-12-23",
  },
];
