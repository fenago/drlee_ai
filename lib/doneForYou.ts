// The done-for-you offer that goes with the traffic masterclass. People apply; nobody pays on the site.
// Dr. Lee's rule for every done-for-you offer: three seats, by application, and applying doesn't guarantee one.
export const DONE_FOR_YOU = {
  slug: "get-traffic-to-your-app",
  path: "/courses/get-traffic-to-your-app/done-for-you",
  price: 9997,
  monthly: 2500,
  seats: "three",
};

/** What someone can say about their ad money. It helps Dr. Lee decide if ads make sense yet. */
export const adBudgets: Record<string, string> = {
  none: "Nothing yet",
  under500: "Up to $500 a month",
  to2000: "$500 to $2,000 a month",
  over2000: "More than $2,000 a month",
  unsure: "I'm not sure",
};
