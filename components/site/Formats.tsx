import { Check } from "lucide-react";
import { CatalogClass, joinLink, money, priceRange } from "@/lib/catalog";

type Tier = "selfPaced" | "cohort" | "founder";

const tiers: { id: Tier; name: string; who: string; gets: string[]; frame: string; text: string; btn: string }[] = [
  {
    id: "selfPaced",
    name: "Self-Paced",
    who: "Learn on your own schedule",
    gets: ["Every chapter, theory and build", "All the code and files", "Lifetime access", "30-day money-back guarantee"],
    frame: "bg-slate-200 p-px dark:bg-white/10",
    text: "text-slate-900 dark:text-white",
    btn: "border border-slate-300 text-slate-900 hover:border-blue-500 dark:border-white/20 dark:text-white",
  },
  {
    id: "cohort",
    name: "Live Cohort",
    who: "Build alongside other people",
    gets: ["Everything in self-paced", "Live sessions and weekly office hours", "Reviews of the thing you're building", "30-day money-back guarantee"],
    frame: "bg-gradient-to-b from-blue-600 to-emerald-500 p-[2px]",
    text: "text-blue-700 dark:text-blue-300",
    btn: "bg-gradient-to-r from-blue-600 to-emerald-700 text-white",
  },
  {
    id: "founder",
    name: "Founder's Edition",
    who: "Build it one-on-one with Dr. Lee",
    gets: ["Everything in the live cohort", "Six private working sessions", "Reviews of your own project", "Help putting it to work"],
    frame: "bg-amber-500/40 p-px",
    text: "text-amber-700 dark:text-amber-400",
    btn: "border border-slate-300 text-slate-900 hover:border-amber-500 dark:border-white/20 dark:text-white",
  },
];

/** The three ways to take a class. With a class it shows that class's prices, without one it shows the range. */
export default function Formats({ course }: { course?: CatalogClass }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
      {tiers.map((t) => (
        <div key={t.id} className={`rounded-3xl ${t.frame}`}>
          <div className="flex h-full flex-col rounded-3xl bg-white p-8 dark:bg-slate-900">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{t.name}</h3>
            <p className="mt-1 text-slate-600 dark:text-white/65">{t.who}</p>
            <p className={`mt-6 font-extrabold tracking-tight ${course ? "text-5xl" : "text-2xl"} ${t.text}`}>{course?.price ? money(course.price[t.id]) : priceRange(t.id)}</p>
            {!course && <p className="mt-1 text-sm text-slate-500 dark:text-white/55">per masterclass</p>}
            <ul className="mb-8 mt-6 space-y-3">
              {t.gets.map((x) => (
                <li key={x} className="flex gap-2.5 text-slate-700 dark:text-white/75">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-500" aria-hidden /> {x}
                </li>
              ))}
            </ul>
            <a href={course ? joinLink(course.name, t.name) : "/catalog"} className={`mt-auto block rounded-xl py-4 text-center font-semibold transition-transform hover:scale-[1.02] ${t.btn}`}>
              {course ? `Join ${t.name}` : "Pick a Masterclass"}
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}
