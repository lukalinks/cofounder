-- ============================================================================
-- Discovery feed: return onboarded profiles the current user hasn't swiped on
-- ============================================================================
create or replace function public.get_candidates(limit_count integer default 25)
returns setof public.profiles
language sql
security invoker
stable
as $$
  select p.*
  from public.profiles p
  where p.id <> auth.uid()
    and p.is_onboarded = true
    and not exists (
      select 1 from public.swipes s
      where s.swiper_id = auth.uid()
        and s.swipee_id = p.id
    )
  order by p.updated_at desc
  limit greatest(1, least(limit_count, 100));
$$;
