-- ============================================================================
-- Cofounder matching app — initial schema
-- ============================================================================
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- It is idempotent-ish: safe to run on a fresh project.
-- ============================================================================

-- Extensions --------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles: one row per authenticated user
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text,
  headline      text,
  bio           text,
  avatar_url    text,
  role          text,                       -- e.g. 'Technical', 'Business', 'Product', 'Design'
  skills        text[]      not null default '{}',
  industries    text[]      not null default '{}',
  location      text,
  looking_for   text[]      not null default '{}',
  commitment    text,                       -- e.g. 'Full-time', 'Part-time', 'Nights & weekends'
  stage         text,                       -- e.g. 'Idea', 'Prototype', 'MVP', 'Revenue'
  linkedin_url  text,
  website_url   text,
  is_onboarded  boolean     not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- auto-create a profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- swipes: a directional decision (like / pass) from one user about another
-- ---------------------------------------------------------------------------
create table if not exists public.swipes (
  id          uuid primary key default gen_random_uuid(),
  swiper_id   uuid not null references public.profiles (id) on delete cascade,
  swipee_id   uuid not null references public.profiles (id) on delete cascade,
  direction   text not null check (direction in ('like', 'pass')),
  created_at  timestamptz not null default now(),
  unique (swiper_id, swipee_id),
  check (swiper_id <> swipee_id)
);

create index if not exists idx_swipes_swipee on public.swipes (swipee_id);
create index if not exists idx_swipes_swiper on public.swipes (swiper_id);

-- ---------------------------------------------------------------------------
-- matches: created automatically when two users like each other
-- user_a is always the lexicographically smaller uuid to keep pairs unique
-- ---------------------------------------------------------------------------
create table if not exists public.matches (
  id          uuid primary key default gen_random_uuid(),
  user_a      uuid not null references public.profiles (id) on delete cascade,
  user_b      uuid not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (user_a, user_b),
  check (user_a < user_b)
);

create index if not exists idx_matches_user_a on public.matches (user_a);
create index if not exists idx_matches_user_b on public.matches (user_b);

-- create a match when a mutual 'like' exists
create or replace function public.handle_swipe()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  reverse_like boolean;
  a uuid;
  b uuid;
begin
  if new.direction <> 'like' then
    return new;
  end if;

  select exists (
    select 1 from public.swipes s
    where s.swiper_id = new.swipee_id
      and s.swipee_id = new.swiper_id
      and s.direction = 'like'
  ) into reverse_like;

  if reverse_like then
    if new.swiper_id < new.swipee_id then
      a := new.swiper_id; b := new.swipee_id;
    else
      a := new.swipee_id; b := new.swiper_id;
    end if;

    insert into public.matches (user_a, user_b)
    values (a, b)
    on conflict (user_a, user_b) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_handle_swipe on public.swipes;
create trigger trg_handle_swipe
  after insert on public.swipes
  for each row execute function public.handle_swipe();

-- ---------------------------------------------------------------------------
-- messages: chat between two matched users
-- ---------------------------------------------------------------------------
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  match_id    uuid not null references public.matches (id) on delete cascade,
  sender_id   uuid not null references public.profiles (id) on delete cascade,
  content     text not null check (char_length(content) between 1 and 4000),
  created_at  timestamptz not null default now()
);

create index if not exists idx_messages_match on public.messages (match_id, created_at);

-- helper: is the current user part of a given match?
create or replace function public.is_match_member(m_id uuid)
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.matches m
    where m.id = m_id
      and (m.user_a = auth.uid() or m.user_b = auth.uid())
  );
$$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.swipes   enable row level security;
alter table public.matches  enable row level security;
alter table public.messages enable row level security;

-- profiles ------------------------------------------------------------------
drop policy if exists "Profiles are viewable by authenticated users" on public.profiles;
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- swipes --------------------------------------------------------------------
drop policy if exists "Users can view own swipes" on public.swipes;
create policy "Users can view own swipes"
  on public.swipes for select
  to authenticated
  using (auth.uid() = swiper_id);

drop policy if exists "Users can create own swipes" on public.swipes;
create policy "Users can create own swipes"
  on public.swipes for insert
  to authenticated
  with check (auth.uid() = swiper_id);

-- matches -------------------------------------------------------------------
drop policy if exists "Users can view own matches" on public.matches;
create policy "Users can view own matches"
  on public.matches for select
  to authenticated
  using (auth.uid() = user_a or auth.uid() = user_b);
-- inserts happen only via the security-definer trigger, so no insert policy.

-- messages ------------------------------------------------------------------
drop policy if exists "Match members can view messages" on public.messages;
create policy "Match members can view messages"
  on public.messages for select
  to authenticated
  using (public.is_match_member(match_id));

drop policy if exists "Match members can send messages" on public.messages;
create policy "Match members can send messages"
  on public.messages for insert
  to authenticated
  with check (auth.uid() = sender_id and public.is_match_member(match_id));

-- ============================================================================
-- Realtime: broadcast message inserts to subscribed clients
-- ============================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'matches'
  ) then
    alter publication supabase_realtime add table public.matches;
  end if;
end $$;
