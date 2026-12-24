import { Metadata } from "next";
import { notFound } from "next/navigation";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import BookGate from "@/components/site/BookGate";
import bookList from "@/lib/books.json";
import { getClass } from "@/lib/catalog";
import { chapterLabel, memberBook, memberBooks } from "@/lib/memberBooks";

type Params = { params: { course: string; n: string } };
export const dynamicParams = false;
export const generateStaticParams = () => Object.entries(memberBooks).flatMap(([course, b]) => b.chapters.map((c) => ({ course, n: String(c.n) })));

const find = ({ params }: Params) => {
  const b = memberBook(params.course);
  const chapter = b?.chapters.find((c) => String(c.n) === params.n);
  return b && chapter ? { b, chapter } : null;
};

export function generateMetadata(p: Params): Metadata {
  const x = find(p);
  if (!x) return {};
  const title = `${x.chapter.title}: ${chapterLabel(x.chapter)} of ${x.b.title} | DrLee.ai`;
  return { title, description: x.chapter.about, alternates: { canonical: `/read/${p.params.course}/${x.chapter.n}` } };
}

// The front door of a paid chapter. Owners go straight through to /books/<book>/chapter-<n>.
export default function Read(p: Params) {
  const x = find(p);
  const c = getClass(p.params.course);
  if (!x || !c) notFound();
  const { b, chapter } = x;
  const free = (bookList as Record<string, { chapters: { n: number; title: string }[] }>)[c.slug]?.chapters ?? [];
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="wrap min-h-[75vh] pb-24 pt-[130px] md:pt-[160px]">
          <p className="font-semibold text-accent">
            {chapterLabel(chapter)} of {b.title}
          </p>
          <h1 className="display mt-3 max-w-[18ch] text-4xl md:text-6xl">{chapter.title}</h1>
          <p className="mt-6 max-w-[52ch] text-xl leading-relaxed text-mute">{chapter.about}</p>
          <BookGate course={c.slug} name={c.name} open={c.status === "open"} n={chapter.n} book={b.book} price={b.price} count={b.chapters.length} more={b.next.length > 0} />
          {free.length > 0 && (
            <div className="mt-14">
              <h2 className="text-xl font-bold">Read these free</h2>
              <ul className="mt-3 space-y-2">
                {free.map((f) => (
                  <li key={f.n}>
                    <a href={`/books/${b.book}/chapter-${f.n}`} className="font-semibold text-accent underline underline-offset-4">
                      Chapter {f.n}: {f.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
