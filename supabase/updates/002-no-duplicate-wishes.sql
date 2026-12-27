-- For databases made before this fix. schema.sql already includes it.
begin;
create or replace function public.post_wish(p_slug text, p jsonb, p_token uuid) returns uuid language plpgsql security definer set search_path = '' as $$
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
commit;
