/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The free lesson pages, read by app/learn/[slug]/route.ts.
  experimental: { outputFileTracingIncludes: { "/learn/[slug]": ["./public/learn-pages/*.html"] } },
  async redirects() {
    // An old copy of the LLM class page. The real one lives under /courses.
    return [
      { source: "/large-language-models2", destination: "/courses/large-language-models", permanent: true },
      // Merged into Make the Model Yours.
      { source: "/courses/the-art-of-adaptation", destination: "/courses/make-the-model-yours", permanent: true },
      // One audience, one front page. Temporary until the new site is final.
      { source: "/founders", destination: "/", permanent: false },
      { source: "/career-advancers", destination: "/", permanent: false },
    ];
  },
  async rewrites() {
    // Book chapters are plain pages in public/books. Free lessons are served by app/learn/[slug]/route.ts.
    // Paid chapters aren't in public/ at all: they fall through to app/books/[book]/[chapter]/route.ts.
    return Object.values(require("./lib/books.json")).flatMap((b) => b.chapters.map((c) => ({ source: `/books/${b.book}/chapter-${c.n}`, destination: `/books/${b.book}/chapter-${c.n}.html` })));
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
