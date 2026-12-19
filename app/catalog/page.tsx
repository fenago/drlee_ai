import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import Bundles from "@/components/site/Bundles";
import CatalogClient from "./CatalogClient";
import { classes, openClasses } from "@/lib/catalog";

const title = `All ${classes.length} AI Masterclasses | DrLee.ai`;
const description = `${classes.length} hands-on AI masterclasses from Dr. Lee, ${openClasses.length} open now. Every chapter has a little theory and something to build, and you finish with a project of your own.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/catalog" },
  openGraph: { title, description, url: "/catalog" },
};

export default function CatalogPage() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <CatalogClient />
        <Bundles />
      </main>
      <Footer />
    </>
  );
}
