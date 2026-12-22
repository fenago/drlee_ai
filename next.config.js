const fs = require("fs");
// Free lessons built with the masterclass chapter builder are plain pages in public/learn-pages.
const pagesDir = require("path").join(__dirname, "public/learn-pages");
const interactiveLessons = fs.existsSync(pagesDir) ? fs.readdirSync(pagesDir).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)) : [];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    // An old copy of the LLM class page. The real one lives under /courses.
    return [
      { source: "/large-language-models2", destination: "/courses/large-language-models", permanent: true },
      // One audience, one front page. Temporary until the new site is final.
      { source: "/founders", destination: "/", permanent: false },
      // Only chapter 1 of each book is free.
      { source: "/books/bring-it-to-life/chapter-2", destination: "/courses/bring-it-to-life", permanent: false },
      { source: "/career-advancers", destination: "/", permanent: false },
    ];
  },
  async rewrites() {
    // Book chapters are plain pages in public/books.
    // Interactive lessons are checked before the app's own /learn/[slug] page, so they win.
    return [
      ...interactiveLessons.map((slug) => ({ source: `/learn/${slug}`, destination: `/learn-pages/${slug}.html` })),
      { source: "/books/:book/:chapter(chapter-\\d+)", destination: "/books/:book/:chapter.html" },
    ];
  },
  images: {
    domains: [
      // NextJS <Image> component needs to whitelist domains for src={}
      "lh3.googleusercontent.com",
      "pbs.twimg.com",
      "images.unsplash.com",
      "logos-world.net",
    ],
  },
};

module.exports = nextConfig;
