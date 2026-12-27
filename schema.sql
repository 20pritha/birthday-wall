-- Paste into Supabase > SQL Editor > Run. Run once.
-- Tables are closed to visitors. Everything goes through the functions below.
create table if not exists public.hosts (user_id uuid primary key references auth.users on delete cascade);
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  token uuid not null,  -- secret kept in the author's browser; lets them move or delete their card
  name text not null check (char_length(name) between 1 and 40),
  message text not null default '' check (char_length(message) <= 300),
  link text check (link ~ '^https://' and char_length(link) <= 500),
  doodle jsonb not null default '[]' check (jsonb_typeof(doodle) = 'array' and octet_length(doodle::text) <= 70000),
  color smallint not null default 0 check (color between 0 and 7),
  pattern smallint not null default 0 check (pattern between 0 and 5),
  shape smallint not null default 0 check (shape between 0 and 3),
  font smallint not null default 0 check (font between 0 and 3),
  x int not null check (x between 0 and 2100),
  y int not null check (y between 0 and 20000),
  check (message <> '' or link is not null or doodle <> '[]'::jsonb)
);
create table public.reactions (
  card_id uuid references public.cards on delete cascade,
  emoji smallint check (emoji between 0 and 4),
  device uuid,
  primary key (card_id, emoji, device)
);
alter table public.hosts enable row level security;
alter table public.cards enable row level security;
alter table public.reactions enable row level security;
revoke all on public.hosts, public.cards, public.reactions from anon, authenticated;

create function public.is_host() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.hosts where user_id = auth.uid());
$$;

-- Small and polled often: where every card is, and its reaction counts.
create function public.wall_state() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'x', c.x, 'y', c.y, 'r', array[
      (select count(*) from public.reactions r where r.card_id = c.id and r.emoji = 0),
      (select count(*) from public.reactions r where r.card_id = c.id and r.emoji = 1),
      (select count(*) from public.reactions r where r.card_id = c.id and r.emoji = 2),
      (select count(*) from public.reactions r where r.card_id = c.id and r.emoji = 3),
      (select count(*) from public.reactions r where r.card_id = c.id and r.emoji = 4)
    ]) order by c.created_at, c.id), '[]'::jsonb)
  from public.cards c;
$$;

-- Full contents, fetched once per card.
create function public.wall_cards(p_ids uuid[]) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(c) - 'token'), '[]'::jsonb)
  from public.cards c where c.id = any(p_ids[1:50]);
$$;

create function public.add_card(p_card jsonb, p_token uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if (select count(*) from public.cards) >= 1000 then raise exception 'The wall is full'; end if;
  if (select count(*) from public.cards where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Too many cards at once, try again in a minute';
  end if;
  insert into public.cards (token, name, message, link, doodle, color, pattern, shape, font, x, y)
  values (p_token, p_card->>'name', coalesce(p_card->>'message', ''), p_card->>'link',
    coalesce(p_card->'doodle', '[]'::jsonb), (p_card->>'color')::smallint, (p_card->>'pattern')::smallint,
    (p_card->>'shape')::smallint, (p_card->>'font')::smallint, (p_card->>'x')::int, (p_card->>'y')::int)
  returning id into new_id;
  return new_id;
end $$;

create function public.move_card(p_id uuid, p_token uuid, p_x int, p_y int) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.cards set x = p_x, y = p_y where id = p_id and (token = p_token or public.is_host());
  return found;
end $$;

create function public.delete_card(p_id uuid, p_token uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.cards where id = p_id and (token = p_token or public.is_host());
  return found;
end $$;

create function public.react(p_id uuid, p_emoji int, p_device uuid, p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_on then
    insert into public.reactions values (p_id, p_emoji, p_device) on conflict do nothing;
  else
    delete from public.reactions where card_id = p_id and emoji = p_emoji and device = p_device;
  end if;
end $$;

grant execute on function public.is_host(), public.wall_state(), public.wall_cards(uuid[]),
  public.add_card(jsonb, uuid), public.move_card(uuid, uuid, int, int),
  public.delete_card(uuid, uuid), public.react(uuid, int, uuid, boolean) to anon, authenticated;
