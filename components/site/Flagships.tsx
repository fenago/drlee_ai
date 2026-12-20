import Link from "next/link";
import { classes, flagships } from "@/lib/catalog";
import { sampleLab } from "@/lib/samples";
import Cover from "./Cover";
import Tech from "./Tech";

// The Making of a Mind has its own section right above this one.
const list = flagships.filter((f) => f.c.id !== "mind");

export default function Flagships() {
  return (
    <section id="flagships" className="scroll-mt-[72px] py-20 md:py-28">
      <div className="wrap">
        <h2 className="display max-w-[16ch] text-[clamp(2.4rem,1.4rem+4.2vw,5.2rem)]">The ones where you build the AI itself</h2>
        <p className="mt-6 max-w-[60ch] text-lg text-mute md:text-xl">
          These are the flagships. Picture an executive education program at one of the best universities in the world, except everybody leaves with something they
          built. Take one, or start at the top and go all the way down. Every one has a free sample lab, so you can try it first.
        </p>
        <ol className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-6">
          {list.map(({ c, line }, i) => (
            <li key={c.id} className={[0, 1, 5, 6, 10, 11].includes(i) ? "lg:col-span-3" : "lg:col-span-2"}>
              <Link href={`/courses/${c.slug}`} className="group block">
                <Cover c={c} className="block aspect-[16/9] w-full rounded-[24px]" />
                <Tech c={c} className="mt-4" topic="text-lg" chip="bg-card" />
                <span className="mt-4 block font-semibold text-accent">{line}</span>
                <span className={`mt-1 block font-bold leading-tight group-hover:text-accent ${[0, 1, 5, 6, 10, 11].includes(i) ? "text-2xl md:text-3xl" : "text-2xl"}`}>{c.name}</span>
                <span className="mt-2 block text-lg text-mute">{c.promise}</span>
                <span className="mt-3 block text-[15px] font-semibold">
                  {c.chapters.length} modules{c.status === "soon" && ", coming soon"}{sampleLab(c.slug) && ", free sample lab"}
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-12 text-lg text-mute">
          There are {classes.length} masterclasses in all.{" "}
          <Link href="/catalog" className="font-semibold text-accent underline underline-offset-4">
            See the rest
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
