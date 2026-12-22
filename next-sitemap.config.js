module.exports = {
  // REQUIRED: add your own domain name here (e.g. https://shipfa.st),
  siteUrl: process.env.SITE_URL || "https://drlee.ai",
  generateRobotsTxt: true,
  additionalPaths: async () => [
    ...Object.values(require("./lib/books.json")).flatMap((b) => b.chapters.map((c) => ({ loc: `/books/${b.book}/chapter-${c.n}` }))),
    // Interactive free lessons are plain pages in public/learn-pages, served at /learn/<slug>.
    ...require("fs").readdirSync(require("path").join(__dirname, "public/learn-pages")).filter((f) => f.endsWith(".html")).map((f) => ({ loc: `/learn/${f.slice(0, -5)}` })),
  ],
  // use this to exclude routes from the sitemap (i.e. a user dashboard). By default, NextJS app router metadata files are excluded (https://nextjs.org/docs/app/api-reference/file-conventions/metadata)
  exclude: ["/twitter-image.*", "/opengraph-image.*", "/icon.*", "/apple-icon.*", "/delete-account", "/welcome", "/login", "/admin", "/admin/*"],
};
