-- For databases made before the quiz allowed 10 questions. schema.sql already includes it.
begin;
alter table public.walls drop constraint walls_quiz_check;
alter table public.walls add constraint walls_quiz_check check (jsonb_typeof(quiz) = 'object' and octet_length(quiz::text) <= 12000);
create or replace function private.quiz_ready(p jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(e order by ord), '[]'::jsonb)
  from jsonb_array_elements(case when p->>'on' = 'true' and jsonb_typeof(p->'qs') = 'array' then p->'qs' else '[]'::jsonb end) with ordinality t(e, ord)
  where ord <= 10 and btrim(coalesce(e->>'q', '')) <> ''
    and case when jsonb_typeof(e->'a') = 'array' and e->>'r' in ('0', '1', '2') then
      btrim(coalesce(e->'a'->>((e->>'r')::int), '')) <> '' and (select count(*) from jsonb_array_elements_text(e->'a') x where btrim(x) <> '') >= 2
    else false end $$;
commit;
