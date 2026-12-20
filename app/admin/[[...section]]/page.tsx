import { Metadata } from "next";
import Admin from "@/components/admin/Admin";
import { classes, formatNames } from "@/lib/catalog";
import { sections } from "@/lib/admin";

export const metadata: Metadata = { title: "Admin | DrLee.ai", robots: { index: false, follow: false } };
export const dynamicParams = false;
export const generateStaticParams = () => sections.map((s) => ({ section: s.id ? [s.id] : [] }));

// The page itself holds nothing private. Everything real is loaded after sign-in, and the server checks the role each time.
export default function AdminPage({ params }: { params: { section?: string[] } }) {
  const list = classes.map((c) => ({
    slug: c.slug,
    name: c.name,
    topic: c.topic,
    open: c.status === "open",
    prices: [
      ...(c.headline ? [{ id: "bootcamp", name: formatNames.bootcamp, price: c.headline.price }] : []),
      ...(c.price ? (["selfPaced", "cohort", "founder"] as const).map((k) => ({ id: k as string, name: formatNames[k], price: c.price![k] })) : []),
    ],
  }));
  return <Admin section={params.section?.[0] ?? ""} classes={list} />;
}
