import Stripe from "stripe";

// Server only. The real site takes only a live key, so a test key can never hand out a free class there.
// Previews and local runs take only a test key, so nobody gets charged by accident.
export function stripeFor(host: string) {
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  const live = /^(www\.)?drlee\.ai$/.test(host);
  if (!(live ? /^(sk|rk)_live_/ : /^(sk|rk)_test_/).test(key)) return null;
  return new Stripe(key, { apiVersion: "2023-08-16", typescript: true, timeout: 8000, maxNetworkRetries: 0 });
}
