-- Abacus Speed Coach (Levels 1-20) Cloud Schema for Supabase Postgres
-- Run this SQL once in your Supabase SQL Editor (safe to re-run on upgrades).

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_normalized text not null unique,
  pin_hash text not null,
  current_level integer not null default 1 check (current_level between 1 and 20),
  best_scores jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.test_sessions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  profile_name text not null,
  level integer not null check (level between 1 and 20),
  concept_key text not null default 'mixed-exam',
  concept_label text not null default '',
  question_count integer not null check (question_count in (10,20,30,40,50,60,70,80,90,100)),
  timer_mode text not null check (timer_mode in ('countdown', 'stopwatch')),
  countdown_limit_sec integer,
  score integer not null,
  correct_count integer not null,
  incorrect_count integer not null,
  unanswered_count integer not null,
  accuracy_pct numeric(5,2) not null,
  total_time_sec numeric(10,2) not null,
  avg_sec_per_question numeric(8,2) not null,
  target_sec_per_question numeric(8,2) not null,
  timed_out boolean not null default false,
  weak_areas text not null default '',
  ai_notes text not null default '',
  ai_analysis jsonb,
  question_results jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Safe migration if upgrading an existing database
alter table public.test_sessions
  add column if not exists concept_key text not null default 'mixed-exam';
alter table public.test_sessions
  add column if not exists concept_label text not null default '';

create index if not exists idx_test_sessions_profile_created
  on public.test_sessions (profile_id, created_at desc);

create index if not exists idx_test_sessions_created
  on public.test_sessions (created_at desc);

-- Optional Row Level Security (server API routes use SUPABASE_SERVICE_ROLE_KEY)
alter table public.profiles enable row level security;
alter table public.test_sessions enable row level security;
