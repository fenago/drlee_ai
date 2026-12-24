import { CatalogClass } from "@/lib/catalog";

/** Every agent on the team, grouped by what they do for you. */
export default function Team({ team, goal, tools, title, intro }: { team: NonNullable<CatalogClass["team"]>; goal: string; tools: string; title?: string; intro?: string }) {
  const total = team.reduce((n, g) => n + g.who.length, 0);
  return (
    <section id="team" className="scroll-mt-[72px] bg-card py-20 md:py-28">
      <div className="wrap">
        <h2 className="display max-w-[16ch] text-4xl md:text-6xl">{title ?? "Meet the team you're about to hire"}</h2>
        <p className="mt-6 max-w-[60ch] text-lg text-mute md:text-xl">
          {intro ?? `${total} experts, one goal: ${goal}. We build the core team together. The rest are job descriptions you can hire from any time, and you can write your own.`}
        </p>
        <div className="mt-12 border-b-2 border-ink">
          {team.map((g) => (
            <div key={g.group} className="grid gap-x-10 gap-y-5 border-t-2 border-ink py-8 lg:grid-cols-[300px_1fr]">
              <h3 className="text-2xl font-bold leading-tight">{g.group}</h3>
              <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
                {g.who.map(([name, job]) => (
                  <li key={name}>
                    <p className="text-lg font-semibold text-accent">{name}</p>
                    <p className="mt-0.5 text-mute">{job}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-[70ch] text-mute">
          Every tool can be swapped. If you use something other than {tools}, you build the same agent for what you have. Nothing gets posted, sent or
          paid for until you say yes.
        </p>
      </div>
    </section>
  );
}
