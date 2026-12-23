import { COURSELABS, LabCourse, hours, labLink, labPrice } from "@/lib/courselabs";

/** One CourseLabs course, linking out to it on courselabs.io. */
export default function LabCard({ c, from }: { c: LabCourse; from: string }) {
  const cover = c.cover_image_url?.startsWith("/") ? COURSELABS + c.cover_image_url : c.cover_image_url;
  return (
    <a href={labLink(c.slug, from)} className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-card transition hover:border-accent">
      {cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cover} alt="" loading="lazy" className="aspect-[16/9] w-full border-b border-line bg-paper object-cover" />
      )}
      <div className="flex flex-1 flex-col p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">
          {c.lab_count} hands-on labs · {hours(c.duration_minutes)}
        </p>
        <p className="display mt-2 text-2xl">{c.title}</p>
        <p className="mt-2 flex-1 text-lg text-mute">{c.subtitle}</p>
        <p className="mt-4 flex items-center justify-between font-semibold">
          <span>{labPrice(c.price_cents)}</span>
          <span className="text-accent group-hover:underline">Open on CourseLabs →</span>
        </p>
      </div>
    </a>
  );
}
