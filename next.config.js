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
    // Book chapters and free lessons are plain pages in public/. Netlify serves /x from x.html
    // itself; these rules do the same for local runs.
    return [
      { source: "/books/:book/:chapter(chapter-\\d+)", destination: "/books/:book/:chapter.html" },
      { source: "/learn/:slug([a-z0-9-]+)", destination: "/learn/:slug.html" },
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
