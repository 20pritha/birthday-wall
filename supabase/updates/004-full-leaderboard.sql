-- For databases made when the leaderboard stopped at 10 names. schema.sql already includes it.
create or replace function private.leaderboard(p_wall uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('n', name, 's', score) order by score desc, created_at), '[]'::jsonb)
  from public.scores where wall_id = p_wall $$; -- play_quiz stops at 1000 a wall
