import { CatalogClass, joinLink, money, priceRange } from "@/lib/catalog";

type Tier = "selfPaced" | "cohort" | "founder";

const tiers: { id: Tier; name: string; who: string; gets: string[] }[] = [
  {
    id: "selfPaced",
    name: "Self-paced",
    who: "Learn on your own schedule",
    gets: ["Every chapter, theory and build", "All the code and files", "Lifetime access", "30-day money-back guarantee"],
  },
  {
    id: "cohort",
    name: "Live cohort",
    who: "Build alongside other people",
    gets: ["Everything in self-paced", "Live sessions and weekly office hours", "Reviews of the thing you're building", "30-day money-back guarantee"],
  },
  {
    id: "founder",
    name: "Founder's edition",
    who: "Build it one-on-one with Dr. Lee",
    gets: ["Everything in the live cohort", "Six private working sessions", "Reviews of your own project", "Help putting it to work"],
  },
];

/** The three ways to take a class. With a class it shows that class's prices, without one it shows the range. */
export default function Formats({ course }: { course?: CatalogClass }) {
  return (
    <div className="grid gap-x-10 gap-y-12 md:grid-cols-3">
      {tiers.map((t) => (
        <div key={t.id} className="flex flex-col border-t-2 border-act pt-5">
          <h3 className="h-md text-hi">{t.name}</h3>
          <p className="mt-1 text-low">{t.who}</p>
          <p className={`mt-4 font-semibold tabular-nums text-hi ${course ? "text-4xl tracking-tight" : "text-2xl tracking-tight"}`}>
            {course?.price ? money(course.price[t.id]) : priceRange(t.id)}
          </p>
          {!course && <p className="text-sm text-low">per class</p>}
          <ul className="mb-6 mt-5 space-y-2">
            {t.gets.map((x) => (
              <li key={x} className="border-t border-rule pt-2">
                {x}
              </li>
            ))}
          </ul>
          <a
            href={course ? joinLink(course.name, t.name) : "/catalog"}
            className={`pill mt-auto ${t.id === "cohort" ? "pill-go" : "pill-line"}`}
          >
            {course ? `Join ${t.name.toLowerCase()}` : "Pick a class"}
          </a>
        </div>
      ))}
    </div>
  );
}
