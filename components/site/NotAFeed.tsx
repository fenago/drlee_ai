const rows: [string, string][] = [
  ["A 40-second clip", "Modules that build on each other until it clicks"],
  ["Somebody else's prompt", "The machine underneath the prompt"],
  ["You watch it work", "You build it, break it and fix it"],
  ["An expert since last Tuesday", "A pioneer who answers your questions"],
  ["Saved for later", "Running, and yours"],
];

export default function NotAFeed() {
  return (
    <section id="why" className="on-dark scroll-mt-[72px] bg-coal py-20 text-white md:py-32">
      <div className="wrap">
        <h2 className="display max-w-[15ch] text-[clamp(2.4rem,1.4rem+4.2vw,5.2rem)]">You can&apos;t scroll your way to this.</h2>
        <div className="mt-8 grid gap-6 text-lg leading-relaxed text-white/80 md:grid-cols-2 md:gap-14 md:text-xl">
          <p>
            All of a sudden, everybody&apos;s an AI expert. Your feed is full of them, and they&apos;re all teaching you the same thing: let the AI do the
            thinking.
          </p>
          <p>
            This is the other side of it. You open the machine up, you build the parts that think, and you walk out knowing something a video can&apos;t give you.
          </p>
        </div>
        <div className="mt-14 md:mt-20">
          <div className="grid grid-cols-2 gap-x-6 pb-4 font-semibold md:gap-x-14">
            <p className="text-white/60">On your feed</p>
            <p className="text-aqua">In here</p>
          </div>
          {rows.map(([a, b]) => (
            <div key={a} className="grid grid-cols-2 gap-x-6 border-t border-white/20 py-5 md:gap-x-14 md:py-6">
              <p className="text-lg text-white/60 md:text-2xl">{a}</p>
              <p className="text-lg font-semibold md:text-2xl">{b}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 grid gap-8 md:mt-20 md:grid-cols-3 md:gap-10">
          {[
            ["The depth of executive education", "The kind of room you'd find at one of the best universities: hard questions, real answers, and the reasons behind all of it."],
            ["The sweat of a bootcamp", "Hands on the keyboard from the first module. You build every time we meet."],
            ["The part that's on you", "This takes commitment. You have to show up, engage and build. That's why it works."],
          ].map(([h, d]) => (
            <div key={h}>
              <h3 className="text-2xl font-bold">{h}</h3>
              <p className="mt-3 text-lg text-white/75">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
