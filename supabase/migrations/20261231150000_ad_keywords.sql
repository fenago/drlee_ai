-- Keyword Planner numbers for each masterclass, kept so the admin doesn't ask Google every time.
-- Nobody can touch the table directly. Staff read it, and admins save to it, through the two functions.
create table public.ad_keywords (
  class_slug text primary key check (class_slug ~ '^[a-z0-9-]{1,80}$'),
  source text not null check (source in ('google', 'file')),
  rows jsonb not null check (jsonb_typeof(rows) = 'array' and jsonb_array_length(rows) <= 300 and pg_column_size(rows) < 400000),
  saved_at timestamptz not null default now()
);
alter table public.ad_keywords enable row level security;
revoke all on public.ad_keywords from anon, authenticated;

create function public.admin_keywords(only_slug text default null) returns jsonb
language plpgsql stable security definer set search_path to '' as $$
begin
  if private.staff_role() is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('slug', class_slug, 'source', source, 'at', saved_at, 'rows', rows)), '[]'::jsonb)
          from public.ad_keywords where only_slug is null or class_slug = only_slug);
end $$;

create function public.admin_save_keywords(slug text, src text, list jsonb) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if coalesce(private.staff_role(), '') not in ('admin','super_admin') then raise exception 'Only an admin can save keywords' using errcode = '42501'; end if;
  insert into public.ad_keywords (class_slug, source, rows) values (slug, src, list)
  on conflict (class_slug) do update set source = excluded.source, rows = excluded.rows, saved_at = now();
end $$;

revoke all on function public.admin_keywords(text), public.admin_save_keywords(text, text, jsonb) from public, anon;
grant execute on function public.admin_keywords(text), public.admin_save_keywords(text, text, jsonb) to authenticated;
