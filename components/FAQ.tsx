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
    <section id="faq" className="scroll-mt-20 bg-panel py-20 md:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[4fr_7fr]">
        <h2 className="h-lg text-hi">Before you ask</h2>
        <div>
          {questions.map(([q, a]) => (
            <details key={q} className="group border-t border-rule">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold text-hi [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="text-2xl font-normal text-act transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-[62ch] pb-6 text-mid">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
