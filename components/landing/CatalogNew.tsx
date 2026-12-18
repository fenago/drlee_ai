import Link from "next/link";
import { classes, classesIn, openClasses, soonClasses, tracks } from "@/lib/catalog";

// Every class, by name, grouped by track. Used on the landing, founders and careers pages.
export default function CatalogNew() {
  return (
    <section id="catalog" className="scroll-mt-20 bg-page py-20 md:py-28">
      <div className="wrap">
        <h2 className="h-lg max-w-[18ch] text-hi">{classes.length} things you could build next</h2>
        <p className="mt-4 max-w-[58ch] text-lg text-mid">
          {openClasses.length} are open now. The other {soonClasses.length}, marked with a pink dot, are on the way.
        </p>
        <div className="mt-12 grid gap-x-12 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {tracks.map((t) => (
            <div key={t.id} className="border-t border-rule pt-5">
              <h3 className="h-md text-hi">
                <Link href={`/catalog#${t.id}`} className="hover:text-act">
                  {t.name}
                </Link>
              </h3>
              <ul className="mt-3">
                {classesIn(t.id).map((c) => (
                  <li key={c.slug}>
                    <Link href={`/courses/${c.slug}`} className="flex items-baseline gap-2 py-1.5 text-mid hover:text-act">
                      <span>{c.name}</span>
                      {c.status === "soon" && (
                        <span className="h-2 w-2 flex-none rounded-full bg-[#FF5CAD]">
                          <span className="sr-only">Coming soon</span>
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Link href="/catalog" className="pill pill-go mt-12">
          Open the full catalog
        </Link>
      </div>
    </section>
  );
}
