import { ArrowUpRight } from "lucide-react";
import { sampleLab, sampleUrl } from "@/lib/samples";

/** A free taste of one lab. Opens in GitHub Codespaces; the full labs are on CourseLabs.io. */
export default function SampleLab({ slug }: { slug: string }) {
  const what = sampleLab(slug);
  if (!what) return null;
  return (
    <section id="sample" className="scroll-mt-[72px] bg-paper py-20 md:py-24">
      <div className="wrap">
        <div className="lit grid items-end gap-8 rounded-[32px] bg-aqua p-8 text-ink md:p-14 lg:grid-cols-[7fr_5fr]">
          <div>
            <h2 className="display text-4xl md:text-6xl">Try a lab for free</h2>
            <p className="mt-5 max-w-[44ch] text-xl font-medium md:text-2xl">{what}</p>
          </div>
          <div>
            <a href={sampleUrl(slug)} target="_blank" rel="noreferrer" data-track="open_sample_lab" data-what={slug} className="btn-ink gap-2">
              Open the sample lab <ArrowUpRight className="h-5 w-5" aria-hidden />
            </a>
            <p className="mt-5 max-w-[46ch]">
              It takes about ten minutes and opens in your browser. You need a free GitHub account. The full labs are on CourseLabs.io.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
