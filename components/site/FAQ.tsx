const questions: [string, string][] = [
  ["Can't I learn this on YouTube?", "You can learn to use AI there. Building it takes modules that stack, somebody who knows the field checking your work, and hours with your hands on it. That's what you're paying for."],
  ["How much of my time will it take?", "Real time. Every open masterclass shows its hours. If you can't commit to building right now, wait until you can. You'll get far more out of it."],
  ["Do I need to know how to code?", "For most of them, no. Every masterclass is AI-assisted: you direct Claude Code, and you learn to understand and check what it makes. Every page says what you need."],
  ["Do I have to use Claude?", "No. It's what we teach with, so it's the easiest way to follow along. If you're happier with another AI, the ideas carry right over."],
  ["Where do the hands-on labs happen?", "On CourseLabs.io, in your browser. Your workspace is ready when you open it, so there's nothing to install."],
  ["Can I try one first?", "Yes. Every flagship has a free sample lab on its page. It opens a ready-to-go computer in your browser through GitHub Codespaces and takes about ten minutes. All you need is a free GitHub account."],
  ["What if I don't have an idea yet?", "We'll build one together in every module. By the middle, you'll likely have your own."],
  ["Do I need an expensive computer?", "No. The labs run in your browser, and the big training runs happen on a GPU you rent by the hour. For a home base, Dr. Lee recommends a Mac mini or something like it, so Claude can keep working while you're away."],
  ["Who pays for the GPU?", "You open your own account with a cloud company like Runpod, Thunder Compute or Lambda, and you pay them for the hours you use. We teach you to set a limit and shut it off before anything else."],
  ["What does \"coming soon\" mean?", "The outline is done and the masterclass is being built. Save a spot for free and you'll hear from us when it opens."],
];

export default function FAQ({ items = questions }: { items?: [string, string][] }) {
  return (
    <section id="faq" className="scroll-mt-[72px] py-20 md:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[5fr_7fr]">
        <h2 className="display text-4xl md:text-6xl">Before you ask</h2>
        <div className="border-b-2 border-ink">
          {items.map(([q, a]) => (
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
