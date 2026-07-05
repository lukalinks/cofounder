\set ON_ERROR_STOP on
\set A '11111111-1111-1111-1111-111111111111'
\set B '22222222-2222-2222-2222-222222222222'
\set C '33333333-3333-3333-3333-333333333333'

-- Make sure the API role can touch the app tables (created after prelude).
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

\echo '== Creating auth users (profiles auto-created by trigger) =='
insert into auth.users (id, email, raw_user_meta_data) values
  (:'A', 'ada@test.dev',    '{"full_name":"Ada"}'),
  (:'B', 'ben@test.dev',    '{"full_name":"Ben"}'),
  (:'C', 'cara@test.dev',   '{"full_name":"Cara"}');

do $$
begin
  if (select count(*) from public.profiles) <> 3 then
    raise exception 'FAIL: expected 3 auto-created profiles, got %', (select count(*) from public.profiles);
  end if;
  raise notice 'PASS: signup trigger created 3 profiles';
end $$;

update public.profiles set is_onboarded = true, full_name = initcap(split_part((select email from auth.users u where u.id = profiles.id), '@', 1));

\echo '== get_candidates as Ada should return Ben + Cara =='
set role authenticated;
set request.jwt.claim.sub = :'A';
do $$
declare n int;
begin
  select count(*) into n from public.get_candidates(25);
  if n <> 2 then raise exception 'FAIL: Ada should see 2 candidates, saw %', n; end if;
  raise notice 'PASS: Ada sees 2 candidates';
end $$;
reset role;

\echo '== Ada likes Ben (no match yet) =='
set role authenticated;
set request.jwt.claim.sub = :'A';
insert into public.swipes (swiper_id, swipee_id, direction) values (:'A', :'B', 'like');
reset role;

do $$
begin
  if (select count(*) from public.matches) <> 0 then
    raise exception 'FAIL: no match should exist after one-sided like';
  end if;
  raise notice 'PASS: one-sided like created no match';
end $$;

\echo '== get_candidates as Ada now excludes Ben =='
set role authenticated;
set request.jwt.claim.sub = :'A';
do $$
declare n int; has_ben boolean;
begin
  select count(*), bool_or(id = '22222222-2222-2222-2222-222222222222')
    into n, has_ben from public.get_candidates(25);
  if n <> 1 then raise exception 'FAIL: Ada should now see 1 candidate, saw %', n; end if;
  if has_ben then raise exception 'FAIL: Ben should be filtered out of Ada''s feed'; end if;
  raise notice 'PASS: swiped profile filtered from feed';
end $$;
reset role;

\echo '== Ben likes Ada back -> mutual match created by trigger =='
set role authenticated;
set request.jwt.claim.sub = :'B';
insert into public.swipes (swiper_id, swipee_id, direction) values (:'B', :'A', 'like');
reset role;

do $$
declare m record;
begin
  if (select count(*) from public.matches) <> 1 then
    raise exception 'FAIL: mutual like should create exactly 1 match, got %', (select count(*) from public.matches);
  end if;
  select * into m from public.matches limit 1;
  if not (m.user_a = '11111111-1111-1111-1111-111111111111'
      and m.user_b = '22222222-2222-2222-2222-222222222222') then
    raise exception 'FAIL: match pair not stored in ordered (a<b) form: % / %', m.user_a, m.user_b;
  end if;
  raise notice 'PASS: mutual like created an ordered match';
end $$;

\echo '== Cara passes on Ada -> still only 1 match =='
set role authenticated;
set request.jwt.claim.sub = :'C';
insert into public.swipes (swiper_id, swipee_id, direction) values (:'C', :'A', 'pass');
reset role;
do $$
begin
  if (select count(*) from public.matches) <> 1 then
    raise exception 'FAIL: a pass must never create a match';
  end if;
  raise notice 'PASS: pass did not create a match';
end $$;

\echo '== RLS: only match members see the match =='
set role authenticated;
set request.jwt.claim.sub = :'A';
do $$ begin
  if (select count(*) from public.matches) <> 1 then raise exception 'FAIL: Ada should see her match'; end if;
  raise notice 'PASS: Ada (member) sees the match';
end $$;
set request.jwt.claim.sub = :'C';
do $$ begin
  if (select count(*) from public.matches) <> 0 then raise exception 'FAIL: Cara must not see others'' match'; end if;
  raise notice 'PASS: Cara (non-member) sees no match';
end $$;
reset role;

\echo '== Messaging + RLS scoping =='
-- Ada sends a message inside her match.
set role authenticated;
set request.jwt.claim.sub = :'A';
insert into public.messages (match_id, sender_id, content)
  select id, :'A', 'Hey Ben, love your background!' from public.matches limit 1;
do $$ begin
  if (select count(*) from public.messages) <> 1 then raise exception 'FAIL: Ada should see the message she sent'; end if;
  raise notice 'PASS: Ada sees her message';
end $$;
set request.jwt.claim.sub = :'B';
do $$ begin
  if (select count(*) from public.messages) <> 1 then raise exception 'FAIL: Ben (member) should see the message'; end if;
  raise notice 'PASS: Ben (member) sees the message';
end $$;
set request.jwt.claim.sub = :'C';
do $$ begin
  if (select count(*) from public.messages) <> 0 then raise exception 'FAIL: Cara must not see others'' messages'; end if;
  raise notice 'PASS: Cara (non-member) sees no messages';
end $$;
reset role;

\echo '== RLS: cannot swipe on behalf of someone else =='
set role authenticated;
set request.jwt.claim.sub = :'C';
do $$
begin
  begin
    -- Cara tries to record a swipe as Ada (swiper_id <> auth.uid()).
    insert into public.swipes (swiper_id, swipee_id, direction)
    values ('11111111-1111-1111-1111-111111111111'::uuid,
            '22222222-2222-2222-2222-222222222222'::uuid, 'like');
    raise exception 'FAIL: RLS allowed inserting a swipe for another user';
  exception when insufficient_privilege then
    raise notice 'PASS: RLS blocked swiping as another user';
  end;
end $$;
reset role;

\echo '== RLS: non-member cannot send a message into a match =='
set role authenticated;
set request.jwt.claim.sub = :'C';
do $$
begin
  begin
    -- Cara tries to post into a match she is not part of.
    insert into public.messages (match_id, sender_id, content)
    values ('00000000-0000-0000-0000-000000000000'::uuid,
            '33333333-3333-3333-3333-333333333333'::uuid, 'sneaky');
    raise exception 'FAIL: non-member inserted a message';
  exception when insufficient_privilege or foreign_key_violation then
    raise notice 'PASS: non-member blocked from messaging';
  end;
end $$;
reset role;

\echo ''
\echo '########################################'
\echo '#  ALL DATABASE / MATCHING TESTS PASSED #'
\echo '########################################'
