-- Drop a Note: run this whole file once in Supabase → SQL Editor.
-- Safe to run again: it only creates what is missing.

-- ─────────────────────────────────────────────────────────────
-- Profiles: one per account. The handle is the public link (/tobi).
-- ─────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  handle        text not null unique check (handle ~ '^[a-z0-9][a-z0-9_-]{2,23}$'),
  display_name  text not null check (char_length(display_name) between 1 and 40),
  -- [{ "id": "genre", "answer": 2 }, { "id": "birthday", "answer": "09-22" }, ...]
  quiz          jsonb not null default '[]'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- People can only see and change their own profile.
-- Public pages are rendered by the server, which never sends quiz answers to the browser.
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles: insert own" on public.profiles;
create policy "profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- ─────────────────────────────────────────────────────────────
-- Notes: each belongs to the profile it was written for.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  owner_id    uuid references public.profiles (id) on delete cascade,
  name        text check (char_length(name) <= 60),
  message     text not null check (char_length(message) between 1 and 1200),
  mood        text not null default 'hello',
  paper       text not null default 'butter',
  sticker     text not null default 'star',
  is_read     boolean not null default false,
  quiz_score  smallint,
  quiz_total  smallint
);

-- For databases created before accounts existed.
alter table public.notes add column if not exists owner_id uuid references public.profiles (id) on delete cascade;
alter table public.notes add column if not exists quiz_score smallint;
alter table public.notes add column if not exists quiz_total smallint;

create index if not exists notes_owner_created_idx on public.notes (owner_id, created_at desc);

alter table public.notes enable row level security;

-- Only the owner can read, mark or delete their notes.
-- Nobody can insert directly: visitors' notes go through the server, which checks everything first.
drop policy if exists "notes: read own" on public.notes;
create policy "notes: read own" on public.notes
  for select using (auth.uid() = owner_id);

drop policy if exists "notes: update own" on public.notes;
create policy "notes: update own" on public.notes
  for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "notes: delete own" on public.notes;
create policy "notes: delete own" on public.notes
  for delete using (auth.uid() = owner_id);
