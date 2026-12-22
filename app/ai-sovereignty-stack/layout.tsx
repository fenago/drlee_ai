import type { Metadata } from "next";

const title = "The AI Sovereignty Stack | DrLee.ai";
const description = "Stop renting someone else's AI. The path from foundation to specialization to automation, so the models, data and agents you depend on are yours.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/ai-sovereignty-stack" },
  openGraph: { title, description, url: "/ai-sovereignty-stack", images: [{ url: "/opengraph-image", width: 1200, height: 630 }] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
