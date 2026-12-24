-- People who asked to be told when one masterclass opens. Separate from email_signups, where an email can only appear once,
-- so someone already on the newsletter still gets counted here. The website can add a row and nothing else.
create table public.class_waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 5 and 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' and email = lower(email)),
  class_slug text not null check (class_slug ~ '^[a-z0-9-]{1,80}$'),
  created_at timestamptz not null default now(),
  unique (email, class_slug)
);
alter table public.class_waitlist enable row level security;
revoke all on public.class_waitlist from anon, authenticated;
grant insert (email, class_slug) on public.class_waitlist to anon, authenticated;
create policy "Anyone can join a waitlist" on public.class_waitlist for insert to anon, authenticated with check (true);
