module.exports = {
  // REQUIRED: add your own domain name here (e.g. https://shipfa.st),
  siteUrl: process.env.SITE_URL || "https://drlee.ai",
  generateRobotsTxt: true,
  additionalPaths: async () => Object.values(require("./lib/books.json")).flatMap((b) => b.chapters.map((c) => ({ loc: `/books/${b.book}/chapter-${c.n}` }))),
  // use this to exclude routes from the sitemap (i.e. a user dashboard). By default, NextJS app router metadata files are excluded (https://nextjs.org/docs/app/api-reference/file-conventions/metadata)
  exclude: ["/twitter-image.*", "/opengraph-image.*", "/icon.*", "/apple-icon.*", "/delete-account", "/welcome", "/login", "/admin", "/admin/*"],
};
