-- Taxync Supabase schema — Supabase dashboard > SQL Editor mein poora paste karke Run karo.
-- Tables: saved_scenarios (Google login user ke), analytics_events (anonymous, consent par hi).

create table if not exists public.saved_scenarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  form jsonb not null,
  result jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event text not null,
  salary_bucket text,
  created_at timestamptz not null default now()
);

alter table public.saved_scenarios enable row level security;
alter table public.analytics_events enable row level security;

-- Har user sirf apne scenarios dekhe/banaye/mitaye.
drop policy if exists "own scenarios select" on public.saved_scenarios;
create policy "own scenarios select" on public.saved_scenarios
  for select using (auth.uid() = user_id);

drop policy if exists "own scenarios insert" on public.saved_scenarios;
create policy "own scenarios insert" on public.saved_scenarios
  for insert with check (auth.uid() = user_id);

drop policy if exists "own scenarios delete" on public.saved_scenarios;
create policy "own scenarios delete" on public.saved_scenarios
  for delete using (auth.uid() = user_id);

-- Analytics: koi bhi anonymous event daal sakta hai, padh koi nahi sakta
-- (dashboard se tum khud dekhoge). Koi pehchan store nahi hoti.
drop policy if exists "anon analytics insert" on public.analytics_events;
create policy "anon analytics insert" on public.analytics_events
  for insert with check (true);

-- Resume/social-proof kul number ke liye bachat ki rakam (pehchan nahi).
alter table public.analytics_events add column if not exists savings_amount numeric;

-- Public kul jod: sirf count aur sum, koi row nahi dikhti.
create or replace function public.get_public_stats()
returns table (calculations bigint, total_savings numeric)
language sql security definer set search_path = public as $$
  select count(*) filter (where event = 'calculate'),
         coalesce(sum(savings_amount) filter (where event = 'calculate'), 0)
  from public.analytics_events;
$$;
grant execute on function public.get_public_stats() to anon, authenticated;

-- Rating (2026-12-21): banda khud star deta hai, naam nahi.
create table if not exists public.ratings (
  id bigint generated always as identity primary key,
  stars int not null check (stars between 1 and 5),
  created_at timestamptz not null default now()
);
alter table public.ratings enable row level security;
drop policy if exists "anyone can rate" on public.ratings;
create policy "anyone can rate" on public.ratings for insert to anon, authenticated with check (true);
grant insert on public.ratings to anon, authenticated;
grant insert on public.analytics_events to anon, authenticated;

create or replace function public.get_rating_stats()
returns table (average numeric, count bigint)
language sql security definer set search_path = public as $$
  select coalesce(round(avg(stars)::numeric, 1), 0), count(*) from public.ratings;
$$;
grant execute on function public.get_rating_stats() to anon, authenticated;
