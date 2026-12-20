import { Metadata } from "next";
import { notFound } from "next/navigation";
import Admin from "@/components/admin/Admin";
import { formatNames } from "@/lib/catalog";
import { priced } from "@/lib/prices";
import { sections } from "@/lib/admin";

export const metadata: Metadata = { title: "Admin | DrLee.ai", robots: { index: false, follow: false } };
export const generateStaticParams = () => sections.map((s) => ({ section: s.id ? [s.id] : [] }));

// The page itself holds nothing private. Everything real is loaded after sign-in, and the server checks the role each time.
export default async function AdminPage({ params }: { params: { section?: string[] } }) {
  const id = params.section?.join("/") ?? "";
  if (!sections.some((s) => s.id === id)) notFound();
  const { classes } = await priced();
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
  return <Admin section={id} classes={list} />;
}
