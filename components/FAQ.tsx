import Heading from "@/components/site/Heading";

const questions: [string, string][] = [
  ["Do I need to know how to code?", "For most classes, no. If you can describe what you want to Claude and check whether you got it, you're ready. Each class says what you need on its page: No coding, Vibe coding, or Goes deeper."],
  ["What will I actually have at the end?", "Something you built that works. Every class ends with a capstone, and every class page tells you what you leave with before you sign up."],
  ["Do I have to build your project?", "We build one sample together so everybody gets it working. Then you do it again on something you care about. The goal is for you to leave and run with your own idea."],
  ["Do I need an expensive computer?", "No. Most classes run on a normal laptop or in your browser. When a job needs more muscle, we show you how to rent a GPU by the hour and how to shut it off when you're done."],
  ["What does \"coming soon\" mean?", "The outline is done and the class is being built. Save a spot and you'll hear from us when it opens. You don't pay anything to be on the list."],
  ["What if it isn't for me?", "Self-paced and live cohort classes come with a 30-day money-back guarantee."],
];

export default function FAQ() {
  return (
    <section id="faq" className="scroll-mt-20 bg-slate-50 py-24 dark:bg-slate-900/50 md:py-32">
      <div className="mx-auto max-w-3xl px-6 lg:px-8">
        <Heading pill="FAQ" title="Before" accent="You Ask" />
        <div className="space-y-3">
          {questions.map(([q, a]) => (
            <details key={q} className="group rounded-2xl border border-slate-200 bg-white transition-colors open:border-blue-500/50 dark:border-white/10 dark:bg-slate-800/50">
              <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 px-6 py-4 text-lg font-semibold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="text-2xl font-normal text-blue-600 transition-transform group-open:rotate-45 dark:text-blue-400">
                  +
                </span>
              </summary>
              <p className="px-6 pb-6 leading-relaxed text-slate-600 dark:text-white/70">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
