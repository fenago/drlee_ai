import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";
import type { MemberBook } from "@/lib/memberBooks";

// Server only. Every call here is made as the reader, with their own sign-in, so the database decides what they get.
export const PASS = "drlee-book"; // a cookie only /books can see, holding the reader's sign-in until it expires
const BUCKET = "content-members";
const LINK_LIFE = 12 * 60 * 60; // seconds a picture, film or data link keeps working

const as = (token: string) => ({ apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` });
const folder = (b: MemberBook) => `books/${b.book}`;

export async function ownsBook(token: string, b: MemberBook): Promise<boolean | "signed-out"> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/can_read_book`, {
    method: "POST",
    headers: { ...as(token), "Content-Type": "application/json" },
    body: JSON.stringify({ p_slug: b.book }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (r.status === 401 || r.status === 403) return "signed-out";
  if (!r.ok) throw new Error(`book access: ${r.status}`);
  return (await r.json()) === true;
}

/** One private text file of the book, or null if this reader can't have it. */
export async function memberFile(token: string, b: MemberBook, file: string): Promise<string | null> {
  const r = await fetch(`${SUPABASE_URL}/storage/v1/object/authenticated/${BUCKET}/${folder(b)}/${file}`, { headers: as(token), cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (r.status >= 500) throw new Error(`book file: ${r.status}`);
  return r.ok ? r.text() : null;
}

export const chapterPage = (token: string, b: MemberBook, n: number) => memberFile(token, b, `chapter-${n}.html`);

/** Swaps the page's private files (img/..., data/..., notebooks/...) for links that expire. Anything not in private storage keeps its address.
 *  Scripts keep theirs too: app/books/[book]/data/[file]/route.ts serves them. */
export async function withLinks(token: string, b: MemberBook, html: string): Promise<string> {
  const refs = /(["'\s(=])((?:img|data|notebooks)\/[\w./-]+\.\w+)(\?v=\d+)?(?=["'\s)])/g;
  const files = Array.from(new Set(Array.from(html.matchAll(refs), (m) => m[2]))).filter((f) => !f.includes("..") && !f.endsWith(".js"));
  if (!files.length) return html;
  const r = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/${BUCKET}`, {
    method: "POST",
    headers: { ...as(token), "Content-Type": "application/json" },
    body: JSON.stringify({ expiresIn: LINK_LIFE, paths: files.map((f) => `${folder(b)}/${f}`) }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`book links: ${r.status}`);
  const links = new Map<string, string>();
  for (const x of (await r.json()) as { path: string; signedURL: string | null; error: string | null }[])
    // The Python runner names a data file after the last part of its address, so the plain name goes on the end.
    if (x.signedURL && !x.error) links.set(x.path.slice(folder(b).length + 1), `${SUPABASE_URL}/storage/v1${x.signedURL}#/${x.path.split("/").pop()}`);
  return html.replace(refs, (all, before, file) => (links.has(file) ? before + links.get(file) : all));
}
