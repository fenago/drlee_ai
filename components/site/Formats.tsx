import { Check } from "lucide-react";
import JoinButton from "./JoinButton";
import { CatalogClass, joinLink, money, priceRange } from "@/lib/catalog";

type Tier = "selfPaced" | "cohort" | "founder";

const tiers: { id: Tier; name: string; who: string; gets: string[]; frame: string; text: string; btn: string }[] = [
  {
    id: "selfPaced",
    name: "Self-Paced",
    who: "Learn on your own schedule",
    gets: ["Every module, with everything you build", "All the code and files", "Lifetime access", "30-day money-back guarantee"],
    frame: "bg-line p-px",
    text: "text-ink",
    btn: "border border-ink text-ink hover:border-accent",
  },
  {
    id: "cohort",
    name: "Live Cohort",
    who: "Build alongside other people",
    gets: ["Everything in self-paced", "Live sessions and weekly office hours", "Reviews of the thing you're building", "30-day money-back guarantee"],
    frame: "lit bg-iris p-[2px]",
    text: "text-accent",
    btn: "lit bg-iris text-white",
  },
  {
    id: "founder",
    name: "Founder's Edition",
    who: "Build it one-on-one with Dr. Lee",
    gets: ["Everything in the live cohort", "Six private working sessions", "Reviews of your own project", "Help putting it to work"],
    frame: "bg-line p-px",
    text: "text-ink",
    btn: "border border-ink text-ink hover:border-accent",
  },
];

/** The three ways to take a class. With a class it shows that class's prices, without one it shows the range. */
export default function Formats({ course }: { course?: CatalogClass }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
      {tiers.map((t) => (
        <div key={t.id} className={`rounded-3xl ${t.frame}`}>
          <div className="flex h-full flex-col rounded-3xl bg-card p-8">
            <h3 className="text-xl font-bold text-ink">{t.name}</h3>
            <p className="mt-1 text-mute">{t.who}</p>
            <p className={`mt-6 font-extrabold tracking-tight ${course ? "text-5xl" : "text-2xl"} ${t.text}`}>{course?.price ? money(course.price[t.id]) : priceRange(t.id)}</p>
            {!course && <p className="mt-1 text-sm text-mute">per masterclass</p>}
            <ul className="mb-8 mt-6 space-y-3">
              {t.gets.map((x) => (
                <li key={x} className="flex gap-2.5 text-ink">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden /> {x}
                </li>
              ))}
            </ul>
            {course ? (
              <JoinButton slug={course.slug} format={t.id} email={joinLink(course.name, t.name)} className={`mt-auto block rounded-xl py-4 text-center font-semibold transition-transform hover:scale-[1.02] ${t.btn}`}>
                Join {t.name}
              </JoinButton>
            ) : (
              <a href="/catalog" className={`mt-auto block rounded-xl py-4 text-center font-semibold transition-transform hover:scale-[1.02] ${t.btn}`}>
                Pick a Masterclass
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
