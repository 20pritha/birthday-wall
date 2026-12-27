-- For databases made before mini characters. schema.sql already includes this.
begin;
create or replace function public.get_wall(p_slug text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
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

create or replace function public.post_wish(p_slug text, p jsonb, p_token uuid) returns uuid language plpgsql security definer set search_path = '' as $$
declare w public.walls; v_id uuid; v_kind text := p->>'kind';
begin
  select * into w from public.walls where slug = p_slug;
  if not found then raise exception 'no_wall'; end if;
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
commit;
