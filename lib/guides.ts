// Answer pages for the questions people type into Google and ChatGPT about apps they vibe coded.
// Every fact about a product comes from that product's own documentation, listed under `sources`.
// Read the sources again before changing `checked`.

export type GuideStep = { title: string; look: string; fix: string };
export type Guide = {
  slug: string;
  product: string;
  /** The company behind the product, when its name is different. */
  maker?: string;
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
  /** Set on guides that aren't about one builder and Google. It swaps the words around the checks. */
  topic?: { startTitle: string; start: string; stepsTitle: string; promptIntro: string; cta: [label: string, href: string] };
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
  {
    slug: "base44-app-not-showing-on-google",
    product: "Base44",
    title: "Base44 app not showing up on Google? 6 checks, in order",
    heading: "Your Base44 app isn't showing up on Google. Check these six things, in order.",
    description: "Why a Base44 app doesn't appear on Google: sign-in walls, hidden pages, private data and out-of-date copies. With a free check and a message to paste into Base44.",
    answer: "Base44 already does much of the technical work for you, so the cause is often a setting. The app asks for a sign-in, a page is switched out of search, or Google hasn't come by yet. Work down this page and stop when you find yours.",
    table: [
      ["Nothing at all comes up", "Google doesn't have your app", "Checks 1 to 5"],
      ["Old words or an old description", "Google is showing an earlier copy", "Check 4"],
      ["Your app comes up here, but not when you search for what it does", "Google has it, and doesn't think it matches", "Check 6"],
    ],
    steps: [
      {
        title: "Is it published, and can anyone open it?",
        look: "Open your published address in a private browser window. If it asks you to sign in, that's what Google meets too. Base44 says search engines can't see anything behind a login.",
        fix: "Publish the app and set it to Public (no login). You can still ask people to sign in for the parts that are theirs. Your home page has to open for a stranger.",
      },
      {
        title: "Is a page switched out of search?",
        look: "In your dashboard, open SEO & GEO under Marketing. The Pages table has a switch called In search. A page that's switched off is left out of your sitemap and marked noindex, which tells Google not to list it. The pages under it are hidden as well.",
        fix: "Switch on every page you want strangers to find. Then run the free scan under SEO health, which puts the urgent problems first.",
      },
      {
        title: "Is the content itself public?",
        look: "If your pages are built from your app's data, such as listings, recipes or posts, Google can only see the records that anyone is allowed to view. When the records are private, Base44 sends crawlers a general summary, so every listing can look the same.",
        fix: "In your data permissions, let anyone view the records you want in search. You don't have to open the whole table. You can ask the AI chat to make only published items public.",
      },
      {
        title: "Is Google reading an old copy?",
        look: "Base44 keeps a finished copy of each page for crawlers, and makes a new one after you publish. Your own browser always shows the live app, so you won't notice the difference. If your domain passes through a proxy first, Base44 can't refresh the copies there.",
        fix: "Publish again. If you use your own domain, set its DNS records exactly as Base44 shows them, and set any proxy option to DNS only. Then use URL Inspection in Google Search Console to see what Google has.",
      },
      {
        ...tellGoogle,
        fix: "On the SEO & GEO page, press Connect Account under Connect Google Search Console. Base44 verifies your app and sends your sitemap for you. Then ask for your home page in Search Console with Request indexing. Google says crawling can take anywhere from a few days to a few weeks, and asking again doesn't speed it up.",
      },
      words,
    ],
    prompt: `My app isn't showing up on Google. Check these one at a time and tell me what you find before you change anything.

1. Is the app published and public, so a stranger can open the home page without signing in?
2. Is any page I'd want strangers to find switched out of search?
3. Do my public pages use data that only signed-in people can view?
4. If someone opens an address that doesn't exist, do they get a not-found page?
5. Does each public page have its own title, description and one clear main heading?

Then fix what's wrong, one item at a time. Never make private or personal records public without asking me first. After each fix, tell me in one plain sentence what changed and how I can check it myself. Don't invent facts about my app.`,
    wont: [
      "Building your own sitemap or robots.txt. Base44 makes both, and says most apps never need to change them.",
      "Paying for a pre-rendering service. Base44 already gives crawlers a finished copy of your public pages.",
      "Chasing a score of 100. The scan measures how well the app is set up. It doesn't say whether anybody searches for what you made.",
    ],
    questions: [
      ["Do I need my own domain?", "Base44 sets up search for its free addresses too. It also calls connecting your own domain the single biggest improvement you can make to your score. The links and reputation you earn stay with you if you ever move."],
      ["Why do two addresses show up for my app?", "Once you connect your own domain, Base44 marks it as the preferred one and asks search engines not to list the base44.app address. An old listing can take time to drop out."],
      ["How do I see what ChatGPT says about my app?", "Base44 has a page called AI visibility that tests this. It needs a Pro plan or higher. You can also ask ChatGPT yourself, using the words a customer would use."],
    ],
    sources: [["Base44: getting your app found in search", "https://docs.base44.com/Performance-and-SEO/SEO-and-search-visibility"], ["Base44: checking your SEO and GEO", "https://docs.base44.com/Performance-and-SEO/checking-your-seo-and-geo"], ["Base44: connecting Google Search Console", "https://docs.base44.com/Performance-and-SEO/connecting-google-search-console"], recrawl],
    published: "2026-12-23",
    checked: "2026-12-23",
  },
  {
    slug: "bolt-app-not-showing-on-google",
    product: "Bolt",
    title: "Bolt.new app not showing up on Google? 6 checks, in order",
    heading: "Your Bolt app isn't showing up on Google. Check these six things, in order.",
    description: "Why a Bolt.new app doesn't appear on Google: private sites, changes that never went live, nearly empty pages and missing sitemaps. With a free check and a message for Bolt.",
    answer: "Two common reasons: Google hasn't been told about the app yet, or the first page it receives is nearly empty until JavaScript runs. You don't need to rebuild your app somewhere else. Work down this page and stop when you find yours.",
    table: [
      ["Nothing at all comes up", "Google doesn't have your app", "Checks 1 to 5"],
      ["Your app comes up here, but not when you search for what it does", "Google has it, and doesn't think it matches", "Check 6"],
      ["It comes up with a name like “project”", "Your app still has its starting title", "Check 6"],
    ],
    steps: [
      {
        title: "Is it published, public, and still online?",
        look: "Open your published address in a private browser window. Bolt says search engines can't find or list a private site. Sites also stop showing when a plan's hosting limit is used up, until the next billing cycle.",
        fix: "In the Publish menu, set the site to Public. If you're on a team, an admin may have set every site to private. If you hit the hosting limit, a paid plan lets you raise it.",
      },
      {
        title: "Did your latest changes go live?",
        look: "Bolt doesn't put your changes on the published site by itself. You may have fixed the title days ago and still be showing Google the old one.",
        fix: "Open the Publish menu and press Update. Then look at the live address, not the preview.",
      },
      {
        title: "Do crawlers get a finished page?",
        look: "Many Bolt apps are single-page apps. They send one almost empty file, then fill it in with JavaScript. Google can run JavaScript. Google also says that not all bots can, and recommends sending finished pages. Our free check shows you the words that arrive first.",
        fix: "Ask Bolt to pre-render your public pages, which means saving them as finished HTML before you publish. Bolt's hosting can also run Next.js apps that build their pages on a server. The screens behind your sign-in don't need either one.",
      },
      {
        title: "Is anything keeping Google out, and is there a sitemap?",
        look: "One line of code called noindex hides a page from search, and a file called robots.txt can block the whole app. Then open your address with /sitemap.xml on the end. If you see your home page or an error, you don't have a sitemap, which is a list of your pages for search engines.",
        fix: "Run our free check for the first two. Then ask Bolt to create a sitemap.xml and a robots.txt that use your real address, and publish the update.",
      },
      tellGoogle,
      {
        ...words,
        look: "Bolt says some projects start with a generic title, like “project”, and renaming the project doesn't change it. Look at your browser tab. Then read your first two sentences as if you'd never seen the app. Would a stranger know what it does and who it's for?",
      },
    ],
    prompt: `My published app isn't showing up on Google. Check these one at a time and tell me what you find before you change anything.

1. Is there a noindex tag on any public page, or a robots.txt rule that blocks crawlers?
2. When someone requests a public page, does the first HTML already contain the words on it, or is it nearly empty until JavaScript runs?
3. Is there a sitemap.xml that lists every public page, using my real address?
4. Do pages other than the home page open when someone goes straight to them?
5. Does each public page have its own title, description and one clear main heading?

Then fix what's wrong, one item at a time. If public pages arrive empty, pre-render those pages only, and keep the app working on Bolt hosting. Don't change how the app works, and don't invent facts about it. After each fix, tell me in one plain sentence what changed and how I can check it myself.`,
    wont: [
      "Rebuilding the whole app in another framework. Try pre-rendering your public pages first.",
      "Renaming the project in Bolt. Bolt says that doesn't change your site's title. Ask for the title you want, then publish the update.",
      "Pressing Request indexing every day. It doesn't change your place in the queue.",
    ],
    questions: [
      ["Can a free bolt.host address appear on Google?", "Yes. Bolt says search engines can find and list a public site, and every site on the Free plan is public. Using your own domain needs a paid plan."],
      ["Do I need my own domain?", "It isn't required, and it's worth having if you're serious about the app. The links and reputation you earn stay with you if you move."],
      ["My home page works, but other pages say “Page not found.” Does that matter?", "Yes. Google opens pages directly, the same way you do when you refresh. Bolt's help center has the redirect rule that fixes it, and you can ask Bolt to add it."],
    ],
    sources: [["Bolt: publish your project", "https://support.bolt.new/bolt-cloud/hosting/publish"], ["Bolt: hosting and limits", "https://support.bolt.new/bolt-cloud/hosting"], ["Bolt: publishing issues", "https://support.bolt.new/troubleshooting/publish-issues"], recrawl, js],
    published: "2026-12-23",
    checked: "2026-12-23",
  },
  {
    slug: "claude-app-not-showing-on-google",
    product: "Claude",
    maker: "Anthropic",
    title: "Made an app with Claude? How to get it on Google",
    heading: "You made it with Claude. Here's how strangers can find it on Google.",
    description: "Artifacts and Claude Code apps don't show up on Google by themselves. When a shared link is enough, how to move to your own address, and a message to paste into Claude.",
    answer: "If your app is still a claude.ai link, start there. That link is made for people you send it to. To be found by strangers, the app needs an address of its own, and then Google needs to know about it. If you built it with Claude Code and it's already on your own site, skip to check 4.",
    table: [
      ["Your address starts with claude.ai", "It's an artifact, on Claude's address", "Checks 1 to 3"],
      ["Your app has its own address, and nothing comes up", "Google doesn't have it yet", "Checks 4 and 5"],
      ["It comes up here, but not when you search for what it does", "Google has it, and doesn't think it matches", "Check 6"],
    ],
    steps: [
      {
        title: "Is it still a claude.ai link?",
        look: "An artifact starts private. You can share it with anyone who has the link, and most open without a Claude account. Anthropic's help pages explain sharing by link. We didn't find a promise that a shared artifact will appear in Google, so we wouldn't count on it.",
        fix: "Decide who it's for. For your team, a client or a demo, keep the link. You're finished. If you want people who have never heard of you, go to the next check.",
      },
      {
        title: "Does it have a home of its own?",
        look: "Google Search Console only works for a site you can prove is yours, and claude.ai isn't yours. Links that other sites give you would also point to an address you can't take with you.",
        fix: "Ask Claude Code to turn the artifact into a normal website project. Put it with a hosting company, which keeps it online, and connect a domain name you own. If you change hosts later, the name comes with you.",
      },
      {
        title: "What will stop working when you move it?",
        look: "Some artifacts ask Claude questions, use your connected apps or save information. Claude provides those parts, so they won't work on your own site without changes.",
        fix: "Ask Claude Code to list them before you move. On your own site you connect to Claude with your own API key, and you pay for what visitors use. Keep that key on the server and never in the page, where anyone could copy it.",
      },
      {
        title: "Can crawlers get in, and is the page finished?",
        look: "Claude Code can build a site in many ways. Some send a nearly empty page and fill it in with JavaScript. Google can run JavaScript, and says that not all bots can. A leftover line called noindex, or a robots.txt file, can also keep Google out.",
        fix: "Run our free check on your new address. If the page arrives empty, ask Claude Code to pre-render your public pages, so the words are there from the start.",
      },
      {
        ...tellGoogle,
        fix: "Ask Claude Code for a sitemap.xml that lists your public pages. Send it in Google Search Console, then press Request indexing on your home page. Google says crawling can take anywhere from a few days to a few weeks, and asking again doesn't speed it up. Do the same in Bing Webmaster Tools.",
      },
      words,
    ],
    prompt: `I made this with Claude and I want strangers to be able to find it on Google, at my own address. Look at what I have and tell me your plan before you change anything.

1. Does it ask Claude questions, use connected apps or save information? List each part that will need something new on my own site, and what it may cost me.
2. Turn it into a normal website project that I can publish with a hosting company. Keep it looking and working the same.
3. Make sure the words on every public page are in the first HTML, before any JavaScript runs.
4. Add a sitemap.xml, a robots.txt that lets search engines in, and a title, description and one clear main heading for each public page.
5. Keep any API key on the server. Never put one in the page.

Work one step at a time. After each step, tell me in one plain sentence what changed and how I can check it myself. Ask me before you publish anything, buy anything or make anything public. Don't invent facts about my app.`,
    wont: [
      "Sharing the claude.ai link in more places to make it rank. That can bring visitors, and any reputation it earns belongs to an address that isn't yours.",
      "Showing the artifact inside a frame on your own site and stopping there. Your page would still have almost no words of its own for Google to read.",
      "Pressing Request indexing every day. It doesn't change your place in the queue.",
    ],
    questions: [
      ["Can I just leave it as an artifact?", "Yes, if the people who use it already have the link. Moving it only makes sense when you want strangers to find it, or your own name on the address."],
      ["Do I have to know how to code to move it?", "You need to follow steps, open accounts with a host and a domain seller, and check the result. Claude Code can do the work on the files. Read what it plans before you say yes."],
      ["Does it cost anything?", "A domain name has a yearly fee. Many hosting companies have a free plan for small sites. If your app asks Claude questions, you also pay for that use."],
    ],
    sources: [["Claude Help Center: share artifacts", "https://support.claude.com/en/articles/9547008-share-artifacts"], ["Claude Code Docs: artifacts", "https://code.claude.com/docs/en/artifacts"], ["Search Console Help: verify your site ownership", "https://support.google.com/webmasters/answer/9008080"], recrawl, js],
    published: "2026-12-23",
    checked: "2026-12-23",
  },
  {
    slug: "first-users-for-your-vibe-coded-app",
    product: "your AI",
    maker: "Reddit, Hacker News, Product Hunt or Y Combinator",
    title: "How to get the first users for your vibe-coded app: 6 steps",
    heading: "You built the app. Here's how to get the first people to use it.",
    description: "Six steps to the first users for an app you made with AI: who to ask, where to post without being called a spammer, and what to count. With a message to paste into your AI.",
    answer: "Ask people yourself, one at a time. Pick one kind of person who has the problem your app solves, get about ten of them to try it, and watch what they do. Posting it everywhere comes later, and ads come after that. It feels slow. Y Combinator, which funds new companies, tells founders to start this way.",
    topic: {
      startTitle: "Start with where you are",
      start: "“No users” can mean three different things, and each one has its own fix. Find yours first, so you don't work on the wrong one.",
      stepsTitle: "The six steps",
      promptIntro: "It finds the people and drafts the words. You check them and send them yourself.",
      cta: ["Find where you lose people, free", "/learn/vibe-coded-app-no-traffic"],
    },
    table: [
      ["Nobody has opened it", "Nobody knows it's there", "Steps 1, 3 and 4"],
      ["People open it and leave", "They don't get it, or it doesn't work for them", "Step 2"],
      ["People try it once and don't come back", "It didn't help enough, or they forgot", "Step 6"],
    ],
    steps: [
      {
        title: "Who is it for, and when do they need it?",
        look: "“Anyone who wants to be organized” is nobody in particular, so you can't go and find them. “A parent running the snack schedule for a kids' soccer team” is somebody. You know where that person is, and what kind of day they're having.",
        fix: "Finish this sentence: “It's for a ___ who is trying to ___ and is tired of ___.” If you can't name three real people who fit, make it narrower. Y Combinator tells founders that ten customers with a burning problem beat a thousand who are only a little annoyed.",
      },
      {
        title: "Can a stranger use it without you?",
        look: "Open the app in a private browser window, on your phone, where you aren't signed in. Can you tell what it does in five seconds? Can you sign up, do the main thing and see it work? Your own computer hides problems, because you're already signed in and your data is already there.",
        fix: "Ask one person to try it while you watch. Say nothing and don't help. Write down each place they stop. Fix the first one, then ask somebody else.",
      },
      {
        title: "Have you asked ten people yourself?",
        look: "Look at your sent messages. If the only thing you've done is one post saying “I made an app!”, nobody has been asked yet. Paul Graham, who helped start Y Combinator, says nearly all startups have to recruit their first users by hand.",
        fix: "Message people one at a time, starting with people you know who fit your sentence, then the people they suggest. Say why you thought of them, and offer to set it up with them. He tells how the founders of Stripe didn't send a link when somebody said yes. They set the person up on the spot. Ten is our number. It's enough to see the same problem twice.",
      },
      {
        title: "Do you know where they already ask for help?",
        look: "Search for the problem, not your app: “how do I keep track of snack duty”. See which groups, forums and subreddits come up. Read a week of posts, and read the rules, because every community has its own.",
        fix: "Answer questions first, with or without your app. When the app truly answers one, share it and say you made it. Reddit asks people whose posts are mostly links to their own business to be thoughtful about how often they post, and it counts mass posting and unasked-for bulk messages as spam.",
      },
      {
        title: "Is it ready for a launch site?",
        look: "Two well-known ones are Show HN on Hacker News and Product Hunt. Show HN is for things people can try, ideally without signing up. Landing pages aren't allowed, and its rules ask people not to post quickly generated one-offs. It wants something you worked on and care about.",
        fix: "Go after steps 1 to 4, when strangers can already use it. Tell the story of why you made it, in your own words, and stay around to answer. Hacker News asks you to write the post yourself, not with AI. Ask for feedback and never for votes. Asking for upvotes breaks the rules on Product Hunt, and Hacker News says not to ask friends to upvote or comment.",
      },
      {
        title: "Are you counting the people who come back?",
        look: "A hundred visits from one post feels great for a day. The number that matters is how many used the app again the next week. If nobody returns, more visitors will only bring more people who leave.",
        fix: "Keep a list of your first users with three columns: how they found you, what they did, and whether they came back. Put a tagged link in each place you post, so your analytics can tell you which one worked. Then ask the ones who stopped what they used instead.",
      },
    ],
    prompt: `Help me find the first ten users for my app. Work one step at a time, and wait for my answer before you go on.

1. Ask me what the app does and who it's for. If my answer is vague, push me until it names one kind of person and the moment they need it.
2. Look at my home page and sign-up as if you'd never seen them. List the three places a stranger is most likely to stop, worst first. Don't change anything yet.
3. List places where that kind of person already asks for help with this problem. For each one, give me the link and what its rules say about sharing your own work. If you can't open the rules, tell me. Don't guess.
4. Write one short message I could send to somebody I know who fits. Make it sound like me, say plainly that I made the app, and ask for their honest opinion. Leave a blank for the reason I thought of them.
5. Make me a small table to track my first ten people: name, how they found me, what they did, whether they came back, what they said.

Don't send or post anything for me. Don't invent reviews, numbers of users or results.`,
    wont: [
      "Posting the same link in twenty groups on one day. It can get you reported as a spammer, and you learn very little from it.",
      "Buying followers, votes or fake reviews. Product Hunt says bought votes can get your launch removed and your account banned.",
      "Paying for ads this week. Ads send more people to the same page. Find out first whether strangers stay.",
      "Adding another feature while you wait. If nobody has tried the app, nobody has asked for it.",
    ],
    questions: [
      ["How long does it take to get the first users?", "Nobody can promise you a date. The first few can come quickly, because you're asking people you can already reach. Strangers from search usually take longer, so start both now."],
      ["Does the app have to be finished?", "It has to do one useful thing from start to finish. Y Combinator tells founders to launch right away, because talking to people who use it is how you find out what to build next."],
      ["Can AI do this for me?", "It can find places, draft messages, spot problems on your page and keep the list tidy. Send the messages yourself. Ten honest ones work better than a thousand automatic ones, and bulk messages are what Reddit and Product Hunt call spam."],
      ["Should I charge from the start?", "If you plan to charge later, ask early. “Would you pay for this?” gets you a polite yes. A price on the page gets you the truth."],
    ],
    sources: [["Paul Graham: Do Things that Don't Scale", "https://paulgraham.com/ds.html"], ["Y Combinator: essential startup advice", "https://www.ycombinator.com/library/4D-yc-s-essential-startup-advice"], ["Hacker News: Show HN guidelines", "https://news.ycombinator.com/showhn.html"], ["Hacker News: guidelines", "https://news.ycombinator.com/newsguidelines.html"], ["Product Hunt: how to promote your launch", "https://help.producthunt.com/en/articles/17734384-5-how-to-promote-your-launch-and-what-to-avoid"], ["Reddit Help: spam", "https://support.reddithelp.com/hc/en-us/articles/360043504051-Spam"]],
    published: "2026-12-29",
    checked: "2026-12-29",
  },
];
