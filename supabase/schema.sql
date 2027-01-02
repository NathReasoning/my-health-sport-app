-- My Health Sport — V4.8 Supabase Schema (Quotas, Anti-Abuse, Freemium/Pro Plans & Cloud Sync)
-- Run this safely (idempotent) inside your Supabase Dashboard → SQL Editor.

-- 1. Per-user plan & lifetime free AI trial counter (users can READ only; updates happen server-side)
create table if not exists public.user_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro', 'dev')),
  trial_used integer not null default 0,
  updated_at timestamptz not null default now()
);

-- Upgrade existing databases safely to allow server-side unlimited 'dev' tier
alter table public.user_plans drop constraint if exists user_plans_plan_check;
alter table public.user_plans
  add constraint user_plans_plan_check check (plan in ('free', 'pro', 'dev'));

alter table public.user_plans enable row level security;

drop policy if exists "Users read own plan" on public.user_plans;
create policy "Users read own plan"
  on public.user_plans for select
  using (auth.uid() = user_id);

-- 2. Daily per-kind usage counters (chat / tts / pick)
create table if not exists public.spark_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  kind text not null default 'chat' check (kind in ('chat', 'tts', 'pick')),
  count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, day, kind)
);

-- Upgrade legacy v4.2 spark_usage table safely if it already exists without "kind"
alter table public.spark_usage
  add column if not exists kind text not null default 'chat';

alter table public.spark_usage enable row level security;

drop policy if exists "Users read own spark usage" on public.spark_usage;
create policy "Users read own spark usage"
  on public.spark_usage for select
  using (auth.uid() = user_id);

-- 3. Optional encrypted/JSON backup table for cross-device sync (Pro feature)
create table if not exists public.user_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_backups enable row level security;

drop policy if exists "Users manage own backup" on public.user_backups;
create policy "Users manage own backup"
  on public.user_backups for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Explicit table grants for PostgREST / Supabase authenticated sessions
grant usage on schema public to anon, authenticated;
grant select on public.user_plans to authenticated;
grant select on public.spark_usage to authenticated;
grant select, insert, update, delete on public.user_backups to authenticated;

-- 3b. In-app Beta Feedback & Bug Reports (write-only for users; read only by developer in Supabase Dashboard)
create table if not exists public.user_feedback (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  email text,
  kind text not null default 'bug' check (kind in ('bug', 'idea', 'review')),
  message text not null,
  diag text,
  created_at timestamptz not null default now()
);

alter table public.user_feedback enable row level security;

drop policy if exists "Anyone can submit feedback" on public.user_feedback;
create policy "Anyone can submit feedback"
  on public.user_feedback for insert
  to anon, authenticated
  with check (char_length(message) between 1 and 1500);

grant insert on public.user_feedback to anon, authenticated;
grant usage, select on sequence public.user_feedback_id_seq to anon, authenticated;

-- 4. Atomic quota check & increment RPC called by the spark-ai Edge Function
--    Free: 3 lifetime chat trials, 0 TTS, 0 Coach pick
--    Pro:  60 chat/day, 120 tts/day, 3 pick/day
--    Dev:  unlimited (server-assigned only, zero client bypass)
create or replace function public.check_spark_quota(
  p_user_id uuid,
  p_day date,
  p_kind text,
  p_free_trial_limit integer default 3,
  p_pro_daily_limit integer default 60
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_plan text;
  v_trial integer;
  v_used integer;
begin
  insert into public.user_plans (user_id, plan, trial_used, updated_at)
  values (p_user_id, 'free', 0, now())
  on conflict (user_id) do nothing;

  select plan, trial_used into v_plan, v_trial
  from public.user_plans
  where user_id = p_user_id
  for update;

  if v_plan = 'dev' then
    return jsonb_build_object(
      'allowed', true,
      'plan', 'dev',
      'unlimited', true
    );
  end if;

  if v_plan = 'free' then
    if p_kind <> 'chat' then
      return jsonb_build_object(
        'allowed', false,
        'plan', 'free',
        'reason', 'pro_required',
        'trial_remaining', greatest(0, p_free_trial_limit - v_trial)
      );
    end if;

    if v_trial >= p_free_trial_limit then
      return jsonb_build_object(
        'allowed', false,
        'plan', 'free',
        'reason', 'trial_exhausted',
        'trial_remaining', 0
      );
    end if;

    update public.user_plans
    set trial_used = trial_used + 1, updated_at = now()
    where user_id = p_user_id
    returning trial_used into v_trial;

    return jsonb_build_object(
      'allowed', true,
      'plan', 'free',
      'trial_remaining', greatest(0, p_free_trial_limit - v_trial)
    );
  end if;

  -- Pro plan: daily anti-abuse quota
  insert into public.spark_usage (user_id, day, kind, count, updated_at)
  values (p_user_id, p_day, p_kind, 1, now())
  on conflict (user_id, day, kind)
  do update set count = public.spark_usage.count + 1, updated_at = now()
  returning count into v_used;

  if v_used > p_pro_daily_limit then
    return jsonb_build_object(
      'allowed', false,
      'plan', 'pro',
      'reason', 'daily_limit',
      'used', v_used,
      'limit', p_pro_daily_limit
    );
  end if;

  return jsonb_build_object(
    'allowed', true,
    'plan', 'pro',
    'used', v_used,
    'limit', p_pro_daily_limit
  );
end;
$$;
