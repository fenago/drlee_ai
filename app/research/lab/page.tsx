import { Metadata } from "next";
import Link from "next/link";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import ResearchLab from "@/components/research/ResearchLab";

export const metadata: Metadata = {
  title: "Research Lab | DrLee.ai",
  description: "Members' Lab: run the Noether experiment on a live model, read the prediction cards and scoreboard, and pull new research from arXiv.",
  robots: { index: false, follow: true },
};

export default function ResearchLabPage() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="wrap min-h-[75vh] pb-20 pt-[104px] md:pt-[120px]">
          <p className="text-base">
            <Link href="/research" className="font-semibold text-accent underline underline-offset-4">Research</Link> <span className="text-mute">/ Lab</span>
          </p>
          <h1 className="display mt-3 text-[clamp(2rem,1.4rem+2.2vw,3.2rem)]">When nothing protects it, the balance breaks</h1>
          <p className="mt-4 max-w-[64ch] text-lg">
            Tripling every query and cutting every key to a third leaves an AI model&apos;s answers exactly the same. Noether says that symmetry comes with a balance that should never move: query size minus key
            size. Run it yourself, then see what happened in real language models.
          </p>
          <ResearchLab />
          <p className="mt-16 text-sm text-mute">
            My editor:{" "}
            <a href="https://www.editage.com/services/publishing-services-packs/platinum-pack" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">
              Editage
            </a>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
