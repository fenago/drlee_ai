import themes from "daisyui/src/theming/themes";
import { ConfigProps } from "./types/config";

const config = {
  // REQUIRED
  appName: "DrLee.ai",
  // REQUIRED: a short description of your app for SEO tags (can be overwritten)
  appDescription:
    "Everyone else uses AI. You'll build it. Masterclasses with Dr. Ernesto Lee, a pioneer in the field: executive education depth, bootcamp practice, and a finished project that's yours.",
  // REQUIRED (no https://, not trailing slash at the end, just the naked domain)
  domainName: "drlee.ai",
  crisp: {
    // Crisp website ID. IF YOU DON'T USE CRISP: just remove this => Then add a support email in this config file (resend.supportEmail) otherwise customer support won't work.
    id: "",
    // Hide Crisp by default, except on route "/". Crisp is toggled with <ButtonSupport/>. If you want to show Crisp on every routes, just remove this below
    onlyShowOnRoutes: ["/"],
  },
  stripe: {
    // Create multiple plans in your Stripe dashboard, then add them here. You can add as many plans as you want, just make sure to add the priceId
    plans: [
      {
        // REQUIRED — we use this to find the plan in the webhook (for instance if you want to update the user's credits based on the plan)
        priceId:
          process.env.NODE_ENV === "development"
            ? "price_1Niyy5AxyNprDp7iZIqEyD2h"
            : "price_456",
        //  REQUIRED - Name of the plan, displayed on the pricing page
        name: "Self-Paced",
        // A friendly description of the plan, displayed on the pricing page. Tip: explain why this plan and not others
        description: "Learn at your own pace with lifetime access",
        // The price you want to display, the one user will be charged on Stripe.
        price: 1997,
        // If you have an anchor price (i.e. $29) that you want to display crossed out, put it here. Otherwise, leave it empty
        priceAnchor: 2997,
        features: [
          { name: "15-20 hours of video content" },
          { name: "Complete source code & notebooks" },
          { name: "Lifetime access to materials" },
          { name: "Community Discord access" },
          { name: "Certificate of completion" },
        ],
      },
      {
        priceId:
          process.env.NODE_ENV === "development"
            ? "price_1O5KtcAxyNprDp7iftKnrrpw"
            : "price_456",
        // This plan will look different on the pricing page, it will be highlighted. You can only have one plan with isFeatured: true
        isFeatured: true,
        name: "Cohort-Based",
        description: "Live instruction with accountability",
        price: 6997,
        priceAnchor: 11997,
        features: [
          { name: "Everything in Self-Paced" },
          { name: "12 weeks of live sessions" },
          { name: "Weekly office hours with instructor" },
          { name: "Private cohort community" },
          { name: "Code reviews & feedback" },
          { name: "Direct access to Dr. Lee" },
        ],
      },
      {
        priceId:
          process.env.NODE_ENV === "development"
            ? "price_1O5KtcAxyNprDp7iftKnrrpw"
            : "price_789",
        name: "Founder's Edition",
        description: "For serious founders building AI companies",
        price: 19997,
        priceAnchor: 29997,
        features: [
          { name: "Everything in Cohort-Based" },
          { name: "6x 1:1 architecture sessions" },
          { name: "Custom project code reviews" },
          { name: "Implementation consulting" },
          { name: "Lifetime alumni network access" },
          { name: "Priority support & updates" },
        ],
      },
    ],
  },
  aws: {
    // If you use AWS S3/Cloudfront, put values in here
    bucket: "bucket-name",
    bucketUrl: `https://bucket-name.s3.amazonaws.com/`,
    cdn: "https://cdn-id.cloudfront.net/",
  },
  resend: {
    // REQUIRED — Email 'From' field to be used when sending magic login links
    fromNoReply: `DrLee.ai <noreply@drlee.ai>`,
    // REQUIRED — Email 'From' field to be used when sending other emails, like abandoned carts, updates etc..
    fromAdmin: `Dr. Lee <drlee@drlee.ai>`,
    // Email shown to customer if they need support. Leave empty if not needed => if empty, set up Crisp above, otherwise you won't be able to offer customer support."
    supportEmail: "socrates73@gmail.com",
  },
  colors: {
    // REQUIRED — The DaisyUI theme to use (added to the main layout.js). Leave blank for default (light & dark mode). If you use any theme other than light/dark, you need to add it in config.tailwind.js in daisyui.themes.
    theme: "light",
    // REQUIRED — This color will be reflected on the whole app outside of the document (loading bar, Chrome tabs, etc..). By default it takes the primary color from your DaisyUI theme (make sure to update your the theme name after "data-theme=")
    // OR you can just do this to use a custom color: main: "#f37055". HEX only.
    main: themes["light"]["primary"],
  },
  auth: {
    // REQUIRED — the path to log in users. It's use to protect private routes (like /dashboard). It's used in apiClient (/libs/api.js) upon 401 errors from our API
    loginUrl: "/api/auth/signin",
    // REQUIRED — the path you want to redirect users to after a successful login (i.e. /dashboard, /private). This is normally a private page for users to manage their accounts. It's used in apiClient (/libs/api.js) upon 401 errors from our API & in ButtonSignin.js
    callbackUrl: "/dashboard",
  },
} as ConfigProps;

export default config;
