import Link from "next/link";
import MindWheel from "@/components/site/MindWheel";

export default function MindNew() {
  return (
    <section id="mind" className="relative overflow-hidden scroll-mt-20 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-24 md:py-32">
      <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl" />
      <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2 lg:px-8">
        <MindWheel />
        <div>
          <span className="mb-6 inline-block rounded-full bg-violet-500/15 px-4 py-1.5 text-sm font-medium text-violet-300">The signature class · Coming soon</span>
          <h2 className="mb-6 text-4xl font-bold tracking-tight text-white md:text-5xl">
            The Making of{" "}
            <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">a Mind</span>
          </h2>
          <p className="mb-4 max-w-[54ch] text-lg leading-relaxed text-white/75">
            Take the chatbot away and most AI apps know nothing about you. Here you build the part that stays: a private memory on your
            phone that connects things, learns from your yes and no, and can tell you how it knows. The AI is only the voice.
          </p>
          <p className="mb-8 max-w-[54ch] text-lg leading-relaxed text-white/75">
            Point it at anything you love: your family history, a sport, your small business.
          </p>
          <Link href="/courses/the-making-of-a-mind" className="inline-flex rounded-full bg-white px-8 py-4 text-lg font-semibold text-slate-900 transition-transform hover:scale-105">
            See all 20 chapters
          </Link>
        </div>
      </div>
    </section>
  );
}
