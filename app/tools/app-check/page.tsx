import Link from "next/link";
import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import AppChecker from "@/components/tools/AppChecker";
import { guides } from "@/lib/guides";

// A free tool for people whose vibe-coded app isn't showing up in search. It leads to the traffic class.
const title = "Can Google and ChatGPT see your app? Free check for vibe-coded apps | DrLee.ai";
const description = "Is your Lovable, Replit, Bolt or Base44 app not showing up on Google? Type its address, see what a crawler sees, and copy one message that tells your AI what to fix. Free, no sign-up.";
const CLASS = "/courses/get-traffic-to-your-app";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/app-check" },
  openGraph: { title, description, url: "/tools/app-check", images: [{ url: "/share/app-check.png", width: 1200, height: 630 }] },
};

const FAQ: [string, string][] = [
  ["Why isn't my vibe-coded app showing up on Google?",
    "Usually one of four reasons. Google hasn't found it yet, because nothing links to it and no sitemap was sent. Something tells Google to stay out, like a noindex line. The page is nearly empty until JavaScript runs. Or Google has it, but the page doesn't match anything people search for. This check covers the first three. The last one takes work on the words."],
  ["Can ChatGPT, Claude and Perplexity read my app?",
    "Only the words in the HTML your server sends. In Vercel's 2024 study, none of the major AI crawlers it tested ran JavaScript. In a 2026 test on one site, reported by Search Engine Land, AI crawlers didn't find the pages that were linked only through JavaScript. If your app shows a blank first page, they have little to read."],
  ["Does this work for Lovable apps?",
    "Yes, with one note. Lovable says new apps send finished pages to everyone, and older ones send finished pages only to crawlers it has verified. Our checker isn't one of those, so for an older Lovable app we may see less than Google does. The check says so when it spots one."],
  ["If I pass every check, will I rank?",
    "No tool can promise that. Passing means search engines can find, open and read your page. Ranking depends on having something people search for, saying it better than the pages already there, and other sites linking to you."],
  ["How long until I show up?",
    "Google says crawling can take anywhere from a few days to a few weeks. Set up Google Search Console and Bing Webmaster Tools, send both your sitemap, and ask Google to look at your home page with URL Inspection."],
];

export default function AppCheckPage() {
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", name: "Can Google and ChatGPT see your app?", url: "https://drlee.ai/tools/app-check", applicationCategory: "DeveloperApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description },
      { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <section className="on-dark bg-[#0B0E17] pb-14 pt-[104px] text-white lg:pt-[112px]">
          <div className="mx-auto max-w-[900px] px-5">
            <p className="font-semibold uppercase tracking-wide text-[#f28c28]">Free tool</p>
            <h1 className="display mt-3 text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)]">Can Google and ChatGPT see your app?</h1>
            <p className="mt-5 max-w-[54ch] text-xl text-white/85">You vibe coded it, you published it, and nobody came. Check the basics first: type your app&apos;s address, see what a crawler sees, and get one message that tells your AI what to fix.</p>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 py-12"><AppChecker /></section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="display text-2xl">Being visible is step one. Then you need visitors.</h2>
            <p className="mt-3 text-lg">In <i>Get Traffic to the App You Vibe Coded</i>, AI agents do the setup with you: speed, search, tracking, then organic and paid visitors, and a funnel that shows who becomes a customer. You work on your own app the whole way.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={CLASS} data-track="app_check_to_class" className="btn-iris">See the masterclass</Link>
              <Link href="/books/get-traffic-to-your-app/chapter-1" data-track="app_check_to_chapter" className="btn-line">Read Chapter 1, free</Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-12">
          <h2 className="display text-3xl">Find your builder</h2>
          <ul className="mt-5 grid gap-3">
            {guides.filter((g) => !g.topic).map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`} className="block rounded-2xl border border-line bg-card p-5 text-lg font-semibold hover:border-ink">{g.title}</Link></li>)}
          </ul>
        </section>

        <section className="mx-auto max-w-[900px] px-5 pb-16">
          <h2 className="display text-3xl">Questions people ask</h2>
          <div className="mt-6 grid gap-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="rounded-2xl border border-line bg-card p-5">
                <summary className="cursor-pointer text-lg font-semibold">{q}</summary>
                <p className="mt-3 text-lg">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-mute">Sources: <a className="underline underline-offset-4" href="https://vercel.com/blog/the-rise-of-the-ai-crawler">Vercel, December 2024</a> · <a className="underline underline-offset-4" href="https://searchengineland.com/javascript-links-pages-invisible-ai-search-485228">Search Engine Land, August 2026</a> · <a className="underline underline-offset-4" href="https://docs.lovable.dev/features/seo">Lovable&apos;s documentation</a> · <a className="underline underline-offset-4" href="https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl">Google Search Central</a></p>
        </section>
      </main>
      <Footer />
    </>
  );
}
