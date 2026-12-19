const questions: [string, string][] = [
  ["Do I need to know how to code?", "For most classes, no. If you can tell Claude what you want and check whether you got it, you're ready. Every class page says what you need."],
  ["What if I don't have an idea yet?", "Start with ours. Every class has a sample project we build together, and by the middle you'll likely have your own."],
  ["Do I need an expensive computer?", "No. Most classes run on a normal laptop. When a job needs more muscle, we show you how to rent a GPU by the hour and shut it off when you're done."],
  ["What does \"coming soon\" mean?", "The outline is done and the class is being built. Save a spot for free and you'll hear from us when it opens."],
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
                <span aria-hidden className="text-3xl font-normal text-iris transition-transform group-open:rotate-45">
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
