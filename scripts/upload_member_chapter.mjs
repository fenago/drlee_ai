// Puts one paid chapter into the private bucket. Paid chapters never go in this repo, because it's public.
//
//   node scripts/upload_member_chapter.mjs <members folder> <book slug> <chapter number> "<chapter title>"
//
// The folder holds chapter-N.html and the img/, data/ and notebooks/ files it uses, named the way the page names them.
// A chapter with a quiz also needs quiz/<quiz name>.json, which holds the answers.
// 1. Without UPLOAD_PASS set, it prints a new pass and the SQL that turns it on for an hour. The project owner runs that SQL.
// 2. With UPLOAD_PASS set, it uploads the files and prints the SQL that publishes the chapter. Run that too.
// 3. Add the chapter to lib/memberBooks.json. That puts it on the site and on sale.
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const [dir, book, num, title] = process.argv.slice(2);
const n = Number(num);
if (!dir || !/^[a-z0-9-]+$/.test(book ?? "") || !Number.isInteger(n) || !title) throw new Error('Usage: upload_member_chapter.mjs <folder> <book slug> <chapter number> "<title>"');
const src = readFileSync(new URL("../lib/supabase.ts", import.meta.url), "utf8");
const URL_ = src.match(/SUPABASE_URL = "(.+?)"/)[1], KEY = src.match(/SUPABASE_KEY = "(.+?)"/)[1];
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

const page = `chapter-${n}.html`;
const html = readFileSync(path.join(dir, page), "utf8");
const root = path.join(import.meta.dirname, "../public/books", book);
const refs = [...new Set([...html.matchAll(/["'\s(=]((?:img|data|notebooks)\/[\w./-]+\.\w+)(?:\?v=\d+)?(?=["'\s)])/g)].map((m) => m[1]))].filter((f) => !f.includes(".."));
// Scripts load data from beside themselves, so look inside them too.
for (const f of refs.filter((x) => x.endsWith(".js") && existsSync(path.join(dir, x))))
  for (const m of readFileSync(path.join(dir, f), "utf8").matchAll(/["']([\w-]+\.(?:json|csv))["']/g)) if (!refs.includes(`data/${m[1]}`)) refs.push(`data/${m[1]}`);
refs.push(...[...html.matchAll(/data-quiz="([\w-]+)"/g)].map((m) => `quiz/${m[1]}.json`));
const missing = refs.filter((f) => !existsSync(path.join(dir, f)) && !existsSync(path.join(root, f)));
if (missing.length) throw new Error(`The page uses files that aren't there: ${missing.join(", ")}`);
// A file the free chapters already have stays where it is, and the site serves that public copy. So a changed one
// has to be updated there, if it can be public, or get a new name.
const stale = refs.filter((f) => /\.(js|json|csv)$/.test(f) && existsSync(path.join(dir, f)) && existsSync(path.join(root, f)) && !readFileSync(path.join(dir, f)).equals(readFileSync(path.join(root, f))));
if (stale.length) throw new Error(`These differ from the public copies the page would get: ${stale.join(", ")}`);
const files = [page, ...refs.filter((f) => existsSync(path.join(dir, f)) && !existsSync(path.join(root, f)))];

const types = { html: "text/html", js: "text/javascript", json: "application/json", csv: "text/csv", png: "image/png", jpg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", mp4: "video/mp4", m4a: "audio/mp4", ipynb: "application/json", zip: "application/zip" };
const kinds = { html: "ebook", mp4: "film", m4a: "audio", ipynb: "notebook", csv: "dataset", npz: "dataset", npy: "dataset", json: "dataset", js: "code", py: "code", zip: "other" };
const ext = (f) => f.split(".").pop().toLowerCase();

const pass = process.env.UPLOAD_PASS;
if (!pass) {
  const fresh = randomBytes(24).toString("base64url");
  console.log(`${files.length} files to upload:\n  ${files.join("\n  ")}\n`);
  console.log(`Run this SQL, then run this script again with UPLOAD_PASS=${fresh}\n`);
  console.log(`insert into private.upload_passes (pass_sha256, prefix) values ('${createHash("sha256").update(fresh).digest("hex")}', 'books/${book}/');`);
  process.exit(0);
}

for (const f of files) {
  const r = await fetch(`${URL_}/storage/v1/object/content-members/books/${book}/${f}`, {
    method: "POST",
    headers: { apikey: KEY, "x-upload-pass": pass, "x-upsert": "true", "Content-Type": types[ext(f)] ?? "application/octet-stream", "Cache-Control": "max-age=3600" },
    body: readFileSync(path.join(dir, f)),
  });
  if (!r.ok) throw new Error(`${f}: ${r.status} ${await r.text()}`);
  console.log("uploaded", f);
}

console.log(`\nRun this SQL to publish it:\n
with ch as (
  insert into public.book_chapters (book_id, number, title, web_path, access, status, published_at)
  select id, ${n}, ${q(title)}, '/books/${book}/chapter-${n}', 'members', 'published', now() from public.books where slug = ${q(book)}
  on conflict (book_id, number) do update set title = excluded.title, access = 'members', status = 'published', updated_at = now()
  returning id, book_id)
insert into public.content_assets (course_id, chapter_id, kind, title, storage_bucket, storage_path, mime_type, size_bytes, access, status)
select b.course_id, ch.id, f.kind, f.path, 'content-members', f.path, f.mime, f.size, 'members', 'published'
from ch join public.books b on b.id = ch.book_id, (values
${files.map((f) => `  (${q(kinds[ext(f)] ?? (types[ext(f)]?.startsWith("image/") ? "image" : "dataset"))}, ${q(`books/${book}/${f}`)}, ${q(types[ext(f)] ?? "application/octet-stream")}, ${statSync(path.join(dir, f)).size}::bigint)`).join(",\n")}
) as f(kind, path, mime, size)
on conflict (storage_bucket, storage_path) do update set chapter_id = coalesce(content_assets.chapter_id, excluded.chapter_id), size_bytes = excluded.size_bytes, status = 'published', updated_at = now();
delete from private.upload_passes where expires_at < now() or pass_sha256 = '${createHash("sha256").update(pass).digest("hex")}';`);
