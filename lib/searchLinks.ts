// Where to go in Google Search Console and Bing Webmaster Tools for this site.
const site = encodeURIComponent("https://drlee.ai/");
export const searchConsole = `https://search.google.com/search-console?resource_id=${site}`;
export const searchConsoleUsers = `https://search.google.com/search-console/users?resource_id=${site}`;
export const googleApi = "https://console.cloud.google.com/apis/library/searchconsole.googleapis.com?project=drlee-ai-website";
export const bingTools = `https://www.bing.com/webmasters/home?siteUrl=${site}`;
export const bingKeys = `https://www.bing.com/webmasters/settings/api?siteUrl=${site}`;
