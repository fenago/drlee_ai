-- The book for "Get Traffic to the App You Vibe Coded". Chapter 1 is free and lives in public/books.
-- Its paid chapters come with the masterclass only, so there's no separate product (sold_as stays empty).
insert into public.courses (slug, title, status, access_type)
values ('get-traffic-to-your-app', 'Get Traffic to the App You Vibe Coded', 'draft', 'paid')
on conflict (slug) do nothing;

insert into public.books (slug, title, status, course_id)
select 'get-traffic-to-your-app', 'Get Traffic to the App You Vibe Coded', 'published', c.id
from public.courses c where c.slug = 'get-traffic-to-your-app'
on conflict (slug) do update set course_id = excluded.course_id, status = 'published';
