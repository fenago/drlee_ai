const questions: [string, string][] = [
  ["Can't I learn this on YouTube?", "You can learn to use AI there. Building it takes modules that stack, somebody who knows the field checking your work, and hours with your hands on it. That's what you're paying for."],
  ["How much of my time will it take?", "Real time. Every open masterclass shows its hours. If you can't commit to building right now, wait until you can. You'll get far more out of it."],
  ["Do I need to know how to code?", "For most of them, no. You direct Claude, and you learn to understand and check what it makes. Every masterclass page says what you need."],
  ["What if I don't have an idea yet?", "We'll build one together in every module. By the middle, you'll likely have your own."],
  ["Do I need an expensive computer?", "No. Most of the work runs on a normal laptop. When a job needs more muscle, you rent a GPU by the hour and shut it off when you're done."],
  ["What does \"coming soon\" mean?", "The outline is done and the masterclass is being built. Save a spot for free and you'll hear from us when it opens."],
];

export default function FAQ() {
  return (
    <section id="faq" className="scroll-mt-[72px] py-20 md:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[5fr_7fr]">
        <h2 className="display text-4xl md:text-6xl">Before you ask</h2>
        <div className="border-b-2 border-ink">
          {questions.map(([q, a]) => (
            <details key={q} className="group border-t-2 border-ink">
              <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-xl font-bold [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="text-3xl font-normal text-accent transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-[60ch] pb-7 text-lg text-mute">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
