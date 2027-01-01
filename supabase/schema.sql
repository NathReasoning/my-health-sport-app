-- My Health Sport — V4.2 Supabase Schema (optional Cloud Sync & Spark IA Quotas)
-- Run this once inside your Supabase Dashboard → SQL Editor.

create table if not exists public.spark_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.spark_usage enable row level security;

create policy "Users read own spark usage"
  on public.spark_usage for select
  using (auth.uid() = user_id);

-- Optional encrypted/JSON backup table for cross-device sync
create table if not exists public.user_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_backups enable row level security;

create policy "Users manage own backup"
  on public.user_backups for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Atomic helper for Edge Function quota increments
create or replace function public.increment_spark_usage(p_user_id uuid, p_day date)
returns integer
language plpgsql
security definer
as $$
declare
  new_count integer;
begin
  insert into public.spark_usage (user_id, day, count, updated_at)
  values (p_user_id, p_day, 1, now())
  on conflict (user_id, day)
  do update set count = public.spark_usage.count + 1, updated_at = now()
  returning count into new_count;
  return new_count;
end;
$$;
