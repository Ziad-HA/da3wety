-- Customer reviews (shown only after admin approval) and anonymous daily funnel counters.
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  order_id text not null unique,
  name text not null,
  body text not null,
  rating int not null default 5 check (rating between 1 and 5),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.funnel_daily (
  day date not null,
  step text not null,
  hits int not null default 0,
  primary key (day, step)
);
alter table public.reviews enable row level security;
alter table public.funnel_daily enable row level security;

create or replace function public.bump_step(p_step text) returns void
language sql security definer set search_path = public as $$
  insert into public.funnel_daily (day, step, hits)
  values ((now() at time zone 'Africa/Cairo')::date, p_step, 1)
  on conflict (day, step) do update set hits = funnel_daily.hits + 1;
$$;
revoke all on function public.bump_step(text) from public, anon, authenticated;
grant execute on function public.bump_step(text) to service_role;
