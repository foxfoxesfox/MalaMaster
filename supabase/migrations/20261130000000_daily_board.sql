-- The Top 10 is per day: everyone plays the same daily shift, so scores only compete with that day's.
alter table public.scores
  add column day text not null default to_char(now() at time zone 'Asia/Singapore', 'YYYY-MM-DD');
create index scores_day_score on public.scores (day, score desc);

drop function public.submit_score(text, int);

create function public.submit_score(p_name text, p_score int, p_day text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  sg date := (now() at time zone 'Asia/Singapore')::date;
begin
  -- today's shift, or yesterday's for a shift that ended just past midnight
  if p_day not in (to_char(sg, 'YYYY-MM-DD'), to_char(sg - 1, 'YYYY-MM-DD')) then
    raise exception 'scores are only taken for today''s shift';
  end if;
  insert into public.scores (name, score, day) values (btrim(p_name), p_score, p_day);
  delete from public.scores
  where day = p_day
    and id not in (select id from public.scores where day = p_day order by score desc, created_at asc limit 10);
end;
$$;

revoke all on function public.submit_score(text, int, text) from public;
grant execute on function public.submit_score(text, int, text) to anon, authenticated;
