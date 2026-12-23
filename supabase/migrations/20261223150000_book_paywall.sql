-- Paid book chapters. Files sit in the private bucket content-members, and the database decides who reads them:
-- anyone who owns the masterclass (or everything), or who bought the book on its own.

-- A book sold on its own is a hidden (draft) course row, so the existing grant-entitlement function can grant it.
alter table public.books add column if not exists sold_as uuid references public.courses(id) on delete set null;

insert into public.courses (slug, title, status, access_type)
values ('bring-it-to-life', 'Bring It to Life', 'draft', 'paid'),
       ('bring-it-to-life-book', 'Bring It to Life: The Book', 'draft', 'paid')
on conflict (slug) do nothing;

insert into public.books (slug, title, status, course_id, sold_as)
select 'bring-it-to-life', 'Bring It to Life', 'published', c.id, b.id
from public.courses c, public.courses b
where c.slug = 'bring-it-to-life' and b.slug = 'bring-it-to-life-book'
on conflict (slug) do update set course_id = excluded.course_id, sold_as = excluded.sold_as, status = 'published';

create or replace function private.owns_book(p_book uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.books b where b.id = p_book
    and (private.owns_course(b.course_id) or (b.sold_as is not null and private.owns_course(b.sold_as))));
$$;

create or replace function private.owns_asset(p_course uuid, p_chapter uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select private.owns_course(p_course)
      or exists (select 1 from public.book_chapters ch where ch.id = p_chapter and private.owns_book(ch.book_id));
$$;

create or replace function private.can_read_file(p_bucket text, p_path text) returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.content_assets a
    where a.storage_bucket = p_bucket and a.storage_path = p_path and a.status = 'published'
      and (a.access = 'free' or private.owns_asset(a.course_id, a.chapter_id)));
$$;

revoke all on function private.owns_book(uuid), private.owns_asset(uuid, uuid) from public;
grant execute on function private.owns_book(uuid), private.owns_asset(uuid, uuid) to anon, authenticated, service_role;

alter policy "Free for all, the rest for owners" on public.book_chapters
  using ((select private.is_content_admin()) or (status = 'published' and (access = 'free' or private.owns_book(book_id))));
alter policy "Free for all, the rest for owners" on public.content_assets
  using ((select private.is_content_admin()) or (status = 'published' and (access = 'free' or private.owns_asset(course_id, chapter_id))));

-- What the site asks: does the signed-in person own this book?
create or replace function public.can_read_book(p_slug text) returns boolean
language sql stable security definer set search_path to '' as $$
  select coalesce((select private.owns_book(b.id) from public.books b where b.slug = p_slug and b.status = 'published'), false);
$$;
revoke all on function public.can_read_book(text) from public, anon;
grant execute on function public.can_read_book(text) to authenticated, service_role;

-- Uploading a chapter: a short-lived pass, added by the project owner, lets scripts/upload_member_chapter.mjs
-- write under one folder. Only the pass's fingerprint is stored. No pass, no upload.
create table if not exists private.upload_passes (
  pass_sha256 text primary key,
  prefix text not null check (prefix ~ '^books/[a-z0-9-]+/$'),
  expires_at timestamptz not null default now() + interval '1 hour'
);
create or replace function private.upload_pass_ok(p_bucket text, p_path text) returns boolean
language sql stable security definer set search_path to '' as $$
  select p_bucket = 'content-members' and exists (
    select 1 from private.upload_passes u
    where u.expires_at > now() and starts_with(p_path, u.prefix)
      and u.pass_sha256 = encode(sha256(convert_to(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-upload-pass', ''), 'UTF8')), 'hex'));
$$;
revoke all on function private.upload_pass_ok(text, text) from public;
grant execute on function private.upload_pass_ok(text, text) to anon, authenticated;
create policy "Upload pass adds member files" on storage.objects for insert to anon with check (private.upload_pass_ok(bucket_id, name));
create policy "Upload pass changes member files" on storage.objects for update to anon using (private.upload_pass_ok(bucket_id, name)) with check (private.upload_pass_ok(bucket_id, name));
create policy "Upload pass sees member files" on storage.objects for select to anon using (private.upload_pass_ok(bucket_id, name));
