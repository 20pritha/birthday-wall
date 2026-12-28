-- Birthday Wall database. Run once in Supabase > SQL Editor.
-- Visitors get no direct table access. They can only call the functions at the end,
-- which decide what each person may see. Sealed wishes never leave the database early.
begin;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.walls (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  owner uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('self', 'surprise')),
  name text not null check (char_length(name) between 1 and 30),
  birthday date not null,
  opens_at timestamptz not null,
  age smallint check (age between 1 and 120),
  design jsonb not null check (jsonb_typeof(design) = 'object' and octet_length(design::text) <= 8000),
  quiz jsonb not null check (jsonb_typeof(quiz) = 'object' and octet_length(quiz::text) <= 12000),
  claim_hash text unique,
  claimed_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.walls (owner);

create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  wall_id uuid not null references public.walls on delete cascade,
  created_at timestamptz not null default clock_timestamp(),
  token_hash text not null, -- lets the author take the wish back
  name text not null check (char_length(name) between 1 and 40),
  message text not null check (char_length(message) <= 300),
  body jsonb not null check (octet_length(body::text) <= 90000),
  treat text not null check (char_length(treat) <= 20),
  paper text not null check (char_length(paper) <= 20),
  capsule boolean not null default false,
  opened boolean not null default false,
  pub boolean not null default false,
  award text check (char_length(award) between 1 and 26)
);
create index on public.wishes (wall_id, created_at);

create table public.hearts (wish_id uuid references public.wishes on delete cascade, device uuid, primary key (wish_id, device));
create table public.scores (
  wall_id uuid references public.walls on delete cascade, device uuid,
  name text not null check (char_length(name) between 1 and 40), score smallint not null,
  created_at timestamptz not null default now(), primary key (wall_id, device)
);
create table public.reports ( -- read these in the Table Editor
  id bigint generated always as identity primary key, created_at timestamptz not null default now(),
  wall_id uuid not null references public.walls on delete cascade, reason text not null check (char_length(reason) between 1 and 500)
);
create index on public.reports (wall_id);

alter table public.walls enable row level security;
alter table public.wishes enable row level security;
alter table public.hearts enable row level security;
alter table public.scores enable row level security;
alter table public.reports enable row level security;
revoke all on public.walls, public.wishes, public.hearts, public.scores, public.reports from public, anon, authenticated;

/* ---------- helpers ---------- */
create function private.hash(p text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(p, 'utf8')), 'hex') $$;

create function private.my_wall(p_slug text) returns public.walls language plpgsql stable set search_path = '' as $$
declare w public.walls;
begin
  select * into w from public.walls where slug = p_slug and owner = auth.uid();
  if not found then raise exception 'not_yours'; end if;
  return w;
end $$;

-- May the wall's owner read this wish yet?
create function private.readable(w public.walls, p_capsule boolean) returns boolean language sql stable set search_path = '' as $$
  select case when p_capsule then now() >= w.opens_at + interval '1 year'
    else now() >= w.opens_at or (w.kind = 'surprise' and w.claimed_at is null) end $$;

-- Finished questions only.
create function private.quiz_ready(p jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(e order by ord), '[]'::jsonb)
  from jsonb_array_elements(case when p->>'on' = 'true' and jsonb_typeof(p->'qs') = 'array' then p->'qs' else '[]'::jsonb end) with ordinality t(e, ord)
  where ord <= 10 and btrim(coalesce(e->>'q', '')) <> ''
    and case when jsonb_typeof(e->'a') = 'array' and e->>'r' in ('0', '1', '2') then
      btrim(coalesce(e->'a'->>((e->>'r')::int), '')) <> '' and (select count(*) from jsonb_array_elements_text(e->'a') x where btrim(x) <> '') >= 2
    else false end $$;

create function private.leaderboard(p_wall uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('n', name, 's', score) order by score desc, created_at), '[]'::jsonb)
  from (select * from public.scores where wall_id = p_wall order by score desc, created_at limit 10) s $$;

/* ---------- walls ---------- */
create function public.create_wall(p jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare v_slug text; v_day date := (p->>'date')::date; v_open timestamptz;
begin
  if auth.uid() is null then raise exception 'sign_in'; end if;
  if (select count(*) from public.walls where owner = auth.uid()) >= 20 then raise exception 'too_many_walls'; end if;
  if v_day < current_date - 1 or v_day > current_date + 370 then raise exception 'bad_date'; end if;
  begin v_open := v_day::timestamp at time zone coalesce(p->>'tz', 'UTC');
  exception when others then v_open := v_day::timestamp at time zone 'UTC'; end;
  v_slug := coalesce(nullif(btrim(left(regexp_replace(lower(p->>'name'), '[^a-z0-9]+', '-', 'g'), 20), '-'), ''), 'party')
    || '-' || left(replace(gen_random_uuid()::text, '-', ''), 12);
  insert into public.walls (slug, owner, kind, name, birthday, opens_at, age, design, quiz)
  values (v_slug, auth.uid(), p->>'kind', btrim(p->>'name'), v_day, v_open, (p->>'age')::smallint, p->'design', p->'quiz');
  return v_slug;
end $$;

create function public.update_wall(p_slug text, p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare w public.walls := private.my_wall(p_slug); v_day date := (p->>'date')::date;
begin
  if v_day <> w.birthday then
    -- Moving the date would unseal wishes, so it locks after the first one.
    if exists (select 1 from public.wishes where wall_id = w.id) then raise exception 'date_locked'; end if;
    if v_day < current_date - 1 or v_day > current_date + 370 then raise exception 'bad_date'; end if;
  end if;
  update public.walls set name = btrim(p->>'name'), birthday = v_day, opens_at = opens_at + (v_day - w.birthday) * interval '1 day',
    age = (p->>'age')::smallint, design = p->'design', quiz = p->'quiz' where id = w.id;
end $$;

create function public.my_walls() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('slug', w.slug, 'name', w.name, 'date', w.birthday, 'kind', w.kind,
    'total', (select count(*) from public.wishes x where x.wall_id = w.id)) order by w.created_at desc), '[]'::jsonb)
  from public.walls w where w.owner = auth.uid() $$;

create function public.get_wall(p_slug text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare w public.walls; v_owner boolean; v_open boolean;
begin
  select * into w from public.walls where slug = p_slug;
  if not found then return null; end if;
  v_owner := auth.uid() is not null and w.owner = auth.uid(); v_open := now() >= w.opens_at;
  return jsonb_build_object(
    'slug', w.slug, 'owner', v_owner, 'kind', w.kind, 'claimed', w.claimed_at is not null, 'name', w.name, 'date', w.birthday, 'age', w.age,
    'open', v_open, 'capsulesOpen', now() >= w.opens_at + interval '1 year', 'design', w.design,
    'quiz', case when v_owner then w.quiz else (select jsonb_build_object('on', jsonb_array_length(q) > 0, 'qs', (select coalesce(jsonb_agg(e - 'r'), '[]'::jsonb) from jsonb_array_elements(q) e)) from private.quiz_ready(w.quiz) q) end,
    'scores', private.leaderboard(w.id),
    'total', (select count(*) from public.wishes where wall_id = w.id),
    'treats', (select coalesce(jsonb_agg(treat order by created_at), '[]'::jsonb) from public.wishes where wall_id = w.id),
    'wishes', (select coalesce(jsonb_agg(case when s.full_view then
        s.body || jsonb_build_object('id', s.id, 'n', s.name, 'm', s.message, 'paper', s.paper, 'capsule', s.capsule, 'opened', s.opened, 'pub', s.pub, 'award', s.award,
          'h', (select count(*) from public.hearts h where h.wish_id = s.id))
        else jsonb_build_object('id', s.id, 'n', s.name, 'paper', s.paper, 'capsule', s.capsule, 'sealed', true, 'mini', s.body->'mini') end order by s.created_at desc), '[]'::jsonb)
      from (select x.*, private.readable(w, x.capsule) and (v_owner or (v_open and x.pub)) as full_view from public.wishes x where x.wall_id = w.id) s
      -- Friends see envelopes until the day. After it, private wishes simply don't appear.
      where s.full_view or not v_open or not private.readable(w, s.capsule)));
end $$;

create function public.delete_wall(p_slug text) returns void language plpgsql security definer set search_path = '' as $$
declare w public.walls := private.my_wall(p_slug);
begin delete from public.walls where id = w.id; end $$;

create function public.delete_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign_in'; end if;
  delete from auth.users where id = auth.uid();
end $$;

/* ---------- surprise walls: the secret birthday link ---------- */
create function public.new_claim(p_slug text) returns text language plpgsql security definer set search_path = '' as $$
declare w public.walls := private.my_wall(p_slug); v_token text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if w.kind <> 'surprise' or w.claimed_at is not null then raise exception 'not_claimable'; end if;
  update public.walls set claim_hash = private.hash(v_token) where id = w.id;
  return v_token;
end $$;

create function public.claim_info(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  -- Before the day this gives away nothing but the date.
  select case when now() >= opens_at then jsonb_build_object('open', true, 'name', name, 'slug', slug) else jsonb_build_object('open', false, 'date', birthday) end
  from public.walls where claim_hash = private.hash(p_token) $$;

create function public.claim_wall(p_token text) returns text language plpgsql security definer set search_path = '' as $$
declare w public.walls;
begin
  if auth.uid() is null then raise exception 'sign_in'; end if;
  select * into w from public.walls where claim_hash = private.hash(p_token) for update;
  if not found then raise exception 'bad_link'; end if;
  if now() < w.opens_at then raise exception 'too_early'; end if;
  if w.owner = auth.uid() then raise exception 'own_wall'; end if;
  update public.walls set owner = auth.uid(), claimed_at = now(), claim_hash = null where id = w.id;
  update public.wishes set opened = false where wall_id = w.id; -- so they can be opened one by one
  return w.slug;
end $$;

/* ---------- wishes ---------- */
create function public.post_wish(p_slug text, p jsonb, p_token uuid) returns uuid language plpgsql security definer set search_path = '' as $$
declare w public.walls; v_id uuid; v_kind text := p->>'kind';
begin
  select * into w from public.walls where slug = p_slug;
  if not found then raise exception 'no_wall'; end if;
  -- A retry after a dropped connection sends the same token. Return the wish that already arrived.
  select id into v_id from public.wishes where wall_id = w.id and token_hash = private.hash(p_token::text);
  if found then return v_id; end if;
  if (select count(*) from public.wishes where wall_id = w.id) >= 500 then raise exception 'wall_full'; end if;
  if (select count(*) from public.wishes where wall_id = w.id and created_at > now() - interval '1 minute') >= 20 then raise exception 'slow_down'; end if;
  if v_kind is null or v_kind not in ('note', 'doodle', 'song', 'memory', 'coupon') then raise exception 'bad_wish'; end if;
  if char_length(coalesce(p->>'song', '')) > 80 or char_length(coalesce(p->>'when', '')) > 40 or char_length(coalesce(p->>'link', '')) > 500
    or (coalesce(p->>'link', '') <> '' and p->>'link' !~ '^https://') then raise exception 'bad_wish'; end if;
  if p->'mini' <> 'null'::jsonb and (jsonb_typeof(p->'mini') <> 'object' or octet_length((p->'mini')::text) > 700) then raise exception 'bad_wish'; end if;
  if btrim(coalesce(p->>'m', '')) = '' and not (v_kind = 'doodle' and jsonb_typeof(p->'art') = 'array' and p->'art' <> '[]'::jsonb)
    and not (v_kind = 'song' and btrim(coalesce(p->>'song', '')) <> '') then raise exception 'empty_wish'; end if;
  insert into public.wishes (wall_id, token_hash, name, message, body, treat, paper, capsule)
  values (w.id, private.hash(p_token::text), btrim(p->>'n'), btrim(coalesce(p->>'m', '')),
    jsonb_build_object('kind', v_kind, 'shape', left(p->>'shape', 20), 'tape', left(p->>'tape', 20), 'stickers', coalesce(p->'stickers', '[]'::jsonb),
      'song', coalesce(p->>'song', ''), 'link', coalesce(p->>'link', ''), 'when', coalesce(p->>'when', ''), 'art', case when v_kind = 'doodle' then coalesce(p->'art', '[]'::jsonb) else '[]'::jsonb end, 'mini', p->'mini'),
    coalesce(p->>'treat', 'candle'), coalesce(p->>'paper', 'yellow'), coalesce((p->>'capsule')::boolean, false))
  returning id into v_id;
  return v_id;
end $$;

create function public.set_wish(p_id uuid, p_opened boolean, p_pub boolean, p_award text) returns void language plpgsql security definer set search_path = '' as $$
declare w public.walls; x public.wishes;
begin
  select * into x from public.wishes where id = p_id;
  select * into w from public.walls where id = x.wall_id and owner = auth.uid();
  if w.id is null then raise exception 'not_yours'; end if;
  if not private.readable(w, x.capsule) then raise exception 'sealed'; end if;
  update public.wishes set opened = p_opened, pub = p_pub, award = nullif(btrim(p_award), '') where id = p_id;
end $$;

create function public.delete_wish(p_id uuid, p_token uuid default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.wishes x using public.walls w where x.id = p_id and w.id = x.wall_id
    and (w.owner = auth.uid() or x.token_hash = private.hash(p_token::text));
  if not found then raise exception 'not_yours'; end if;
end $$;

create function public.heart(p_id uuid, p_device uuid, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not p_on then delete from public.hearts where wish_id = p_id and device = p_device; return; end if;
  if not exists (select 1 from public.wishes x join public.walls w on w.id = x.wall_id
    where x.id = p_id and private.readable(w, x.capsule) and (w.owner = auth.uid() or (now() >= w.opens_at and x.pub))) then raise exception 'sealed'; end if;
  if (select count(*) from public.hearts where wish_id = p_id) >= 5000 then return; end if;
  insert into public.hearts values (p_id, p_device) on conflict do nothing;
end $$;

/* ---------- quiz and reports ---------- */
create function public.play_quiz(p_slug text, p_name text, p_device uuid, p_answers int[]) returns jsonb language plpgsql security definer set search_path = '' as $$
declare w public.walls; q jsonb; v_right int[]; v_score int;
begin
  select * into w from public.walls where slug = p_slug;
  if not found then raise exception 'no_wall'; end if;
  q := private.quiz_ready(w.quiz);
  select array_agg((e->>'r')::int order by ord) into v_right from jsonb_array_elements(q) with ordinality t(e, ord);
  if v_right is null or cardinality(p_answers) is distinct from cardinality(v_right) then raise exception 'quiz_changed'; end if;
  select count(*) into v_score from generate_subscripts(v_right, 1) i where v_right[i] = p_answers[i];
  if (select count(*) from public.scores where wall_id = w.id) < 1000 then
    insert into public.scores (wall_id, device, name, score) values (w.id, p_device, btrim(p_name), v_score) on conflict do nothing; -- first try counts
  end if;
  return jsonb_build_object('score', v_score, 'right', to_jsonb(v_right), 'scores', private.leaderboard(w.id));
end $$;

create function public.report_wall(p_slug text, p_reason text) returns void language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  select id into v_id from public.walls where slug = p_slug;
  if v_id is null then raise exception 'no_wall'; end if;
  if (select count(*) from public.reports where wall_id = v_id) >= 50 then return; end if;
  insert into public.reports (wall_id, reason) values (v_id, btrim(p_reason));
end $$;

/* ---------- who may call what ---------- */
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.create_wall(jsonb), public.update_wall(text, jsonb), public.my_walls(), public.get_wall(text), public.delete_wall(text), public.delete_account(),
  public.new_claim(text), public.claim_info(text), public.claim_wall(text), public.post_wish(text, jsonb, uuid), public.set_wish(uuid, boolean, boolean, text),
  public.delete_wish(uuid, uuid), public.heart(uuid, uuid, boolean), public.play_quiz(text, text, uuid, int[]), public.report_wall(text, text) from public, anon, authenticated;
grant execute on function public.get_wall(text), public.claim_info(text), public.post_wish(text, jsonb, uuid), public.delete_wish(uuid, uuid),
  public.heart(uuid, uuid, boolean), public.play_quiz(text, text, uuid, int[]), public.report_wall(text, text) to anon, authenticated;
grant execute on function public.create_wall(jsonb), public.update_wall(text, jsonb), public.my_walls(), public.delete_wall(text), public.delete_account(),
  public.new_claim(text), public.claim_wall(text), public.set_wish(uuid, boolean, boolean, text) to authenticated;
commit;
