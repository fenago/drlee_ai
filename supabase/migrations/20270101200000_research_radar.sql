-- The Research radar: new papers where symmetry (Noether) meets AI and basal cognition.
-- Nobody touches the table directly. Signed-in people read it, and staff save to it, through the two functions.
create table public.research_papers (
  arxiv_id text primary key check (arxiv_id ~ '^[0-9a-z./-]{4,40}$'),
  title text not null check (length(title) between 3 and 400),
  authors text not null default '' check (length(authors) <= 400),
  published date,
  lane text not null check (lane in ('ai', 'basal', 'bridge')),
  symmetry text not null check (length(symmetry) <= 120),
  follows text not null check (length(follows) <= 600),
  wrong_if text not null check (length(wrong_if) <= 400),
  lead text not null default '' check (length(lead) <= 400),
  status text not null default 'new' check (status in ('new', 'queued', 'tested', 'replicated', 'lead')),
  found_at timestamptz not null default now()
);
alter table public.research_papers enable row level security;
revoke all on public.research_papers from anon, authenticated;

create function public.research_feed() returns jsonb
language plpgsql stable security definer set search_path to '' as $$
begin
  if (select auth.uid()) is null then raise exception 'Please sign in' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', arxiv_id, 'title', title, 'authors', authors, 'published', published, 'lane', lane,
            'symmetry', symmetry, 'follows', follows, 'wrongIf', wrong_if, 'lead', lead, 'status', status, 'found', found_at)
          order by published desc nulls last, found_at desc), '[]'::jsonb)
          from (select * from public.research_papers order by published desc nulls last, found_at desc limit 300) p);
end $$;

-- Staff only. Adds new papers and leaves the status of ones already there alone. Returns how many were new.
create function public.research_save(list jsonb) returns integer
language plpgsql security definer set search_path to '' as $$
declare added integer;
begin
  if private.staff_role() is null then raise exception 'Only staff can add to the radar' using errcode = '42501'; end if;
  if jsonb_typeof(list) <> 'array' or jsonb_array_length(list) > 80 then raise exception 'Send at most 80 papers' using errcode = '22023'; end if;
  with ins as (
    insert into public.research_papers (arxiv_id, title, authors, published, lane, symmetry, follows, wrong_if, lead, status)
    select x->>'id', x->>'title', coalesce(x->>'authors', ''), (x->>'published')::date, x->>'lane', x->>'symmetry', x->>'follows', x->>'wrongIf',
           coalesce(x->>'lead', ''), coalesce(x->>'status', 'new')
    from jsonb_array_elements(list) x
    on conflict (arxiv_id) do nothing
    returning 1)
  select count(*) into added from ins;
  return added;
end $$;

revoke all on function public.research_feed(), public.research_save(jsonb) from public, anon;
grant execute on function public.research_feed(), public.research_save(jsonb) to authenticated;
