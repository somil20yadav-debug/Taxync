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
