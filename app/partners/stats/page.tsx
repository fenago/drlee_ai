import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import PartnerStats from "@/components/site/PartnerStats";

export const metadata: Metadata = { title: "Your partner stats | DrLee.ai", robots: { index: false, follow: false } };

export default function PartnerStatsPage() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper pb-16 pt-[120px] text-ink">
        <div className="mx-auto max-w-[900px] px-5">
          <PartnerStats />
        </div>
      </main>
      <Footer />
    </>
  );
}
