import list from "@/lib/memberBooks.json";

/** `label` replaces "Chapter N" for a part that isn't a numbered chapter, such as an install guide filed as 0. */
export interface MemberChapter {
  n: number;
  title: string;
  about: string;
  label?: string;
}
export const chapterLabel = (c: MemberChapter) => c.label ?? `Chapter ${c.n}`;

/** A book whose later chapters are paid. The chapters themselves are never in this repo, which is public: they're in Supabase's private storage. */
export interface MemberBook {
  book: string;
  title: string;
  /** Whole US dollars for the book on its own, or null when it only comes with the masterclass. */
  price: number | null;
  /** The course slug an account gets when it buys the book on its own, or null when nobody can. */
  product: string | null;
  /** Paid chapters that are uploaded and ready. The book isn't sold on its own until there's at least one. */
  chapters: MemberChapter[];
  /** Chapters still being written. The book's own page lists them; nothing sells or opens them. */
  next: { n: number; title: string; about: string }[];
}

/** Paid books by masterclass slug. */
export const memberBooks: Record<string, MemberBook> = list;
export const memberBook = (course: string) => (Object.prototype.hasOwnProperty.call(memberBooks, course) ? memberBooks[course] : undefined);
/** Has paid chapters that are ready to read. */
export const readable = (b?: MemberBook) => !!b && b.chapters.length > 0;
/** Can be bought on its own, without the masterclass. */
export const forSale = (b?: MemberBook) => !!b && b.price !== null && readable(b);

/** The course an order unlocks, or null when nothing on the site opens by itself for it. */
export const unlocks = (course: string, format?: string) => {
  const b = memberBook(course);
  return b ? (format === "book" ? b.product : course) : null;
};
