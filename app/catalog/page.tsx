import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import Bundles from "@/components/site/Bundles";
import CatalogClient from "./CatalogClient";
import { classes, openClasses } from "@/lib/catalog";

const title = `All ${classes.length} AI Masterclasses | DrLee.ai`;
const description = `${classes.length} AI masterclasses taught by Dr. Ernesto Lee, ${openClasses.length} open now. Executive education depth, bootcamp practice, and a finished project that's yours.`;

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
