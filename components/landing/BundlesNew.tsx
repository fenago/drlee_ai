import { Check } from "lucide-react";
import { joinLink, money } from "@/lib/catalog";
import { apart, bundles } from "@/lib/bundles";
import Heading from "@/components/site/Heading";

const rows = [
  ["selfPaced", "Self-Paced"],
  ["cohort", "Cohort-Based"],
  ["founder", "Founder's Edition"],
] as const;
const off = (price: number, full: number) => Math.round((1 - price / full) * 100);
const best = Math.max(...bundles.flatMap((b) => rows.map(([k]) => off(b.price[k], apart(b, k)))));

export default function BundlesNew() {
  return (
    <section id="bundles" className="relative overflow-hidden scroll-mt-20 bg-slate-50 py-24 dark:bg-slate-900/50 md:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <Heading pill={`Save Up To ${best}%`} color="amber" title="Bundle & Save with" accent="Learning Paths">
          Take a few classes together and pay less than buying them one at a time.
        </Heading>
        <div className="grid gap-8 pt-6 lg:grid-cols-3">
          {bundles.map((b) => (
            <div key={b.id} className={`relative rounded-3xl ${b.featured ? "bg-gradient-to-b from-amber-500 to-orange-600 p-[2px]" : "bg-slate-200 p-px dark:bg-white/10"}`}>
              <div className="flex h-full flex-col rounded-3xl bg-white p-8 dark:bg-slate-900">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{b.name}</h3>
                <p className="mt-2 text-sm font-medium text-blue-600 dark:text-blue-400">{b.tagline}</p>
                <div className="my-6 flex gap-8 border-b border-slate-200 pb-6 dark:border-white/10">
                  {[
                    [b.classes.length, "Masterclasses"],
                    [b.classes.reduce((n, c) => n + (c.hours ?? 0), 0), "Hours"],
                  ].map(([n, l]) => (
                    <p key={l} className="text-sm text-slate-500 dark:text-white/55">
                      <span className="block text-2xl font-bold text-slate-900 dark:text-white">{n}</span>
                      {l}
                    </p>
                  ))}
                </div>
                <ul className="mb-6 space-y-2">
                  {(b.includes ?? b.classes.map((c) => c.name)).map((x) => (
                    <li key={x} className="flex gap-2 text-sm text-slate-600 dark:text-white/70">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden /> {x}
                    </li>
                  ))}
                </ul>
                <div className="mb-6 mt-auto space-y-3">
                  {rows.map(([k, label]) => {
                    const full = apart(b, k);
                    const hot = k === "cohort";
                    const tone = !hot ? "text-slate-900 dark:text-white" : b.featured ? "text-amber-700 dark:text-amber-400" : "text-blue-700 dark:text-blue-300";
                    return (
                      <div
                        key={k}
                        className={`flex items-center justify-between gap-3 rounded-xl p-3 ${
                          !hot ? "bg-slate-100 dark:bg-slate-800/50" : b.featured ? "border border-amber-500/25 bg-amber-500/10" : "border border-blue-500/25 bg-blue-500/10"
                        }`}
                      >
                        <p className={`text-sm font-medium ${tone}`}>
                          {label}
                          <span className="block text-xs text-emerald-700 dark:text-emerald-400">Save {off(b.price[k], full)}%</span>
                        </p>
                        <p className="text-right">
                          <span className={`block text-lg font-bold ${tone}`}>{money(b.price[k])}</span>
                          <s className="text-sm text-slate-500 dark:text-white/50">{money(full)}</s>
                        </p>
                      </div>
                    );
                  })}
                </div>
                <a
                  href={joinLink(`the ${b.name} bundle`)}
                  className={`block rounded-xl py-4 text-center font-semibold transition-transform hover:scale-[1.02] ${
                    b.featured ? "bg-gradient-to-r from-amber-400 to-orange-400 text-slate-900" : "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  }`}
                >
                  Get This Bundle
                </a>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-14 text-center text-slate-600 dark:text-white/65">
          Not sure which path is right for you?{" "}
          <a href="#assessment" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
            Take the assessment
          </a>
        </p>
      </div>
    </section>
  );
}
