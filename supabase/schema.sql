-- Da3wetna core schema. Applied to Supabase project cchfesvyapiafwlozmyz.
-- Browser clients have no direct table permissions. API routes use a server-only key.

create table if not exists public.orders (
  id text primary key,
  package_id text not null check (package_id in ('single','basic','plus','premium')),
  quantity integer not null check (quantity > 0 and quantity <= 100),
  amount integer not null check (amount >= 0),
  method text not null check (method in ('vodafone','instapay','paymob')),
  status text not null default 'pending' check (status in ('pending','paid','rejected')),
  ref_no text,
  owner_token text not null unique,
  paymob_order_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table if not exists public.invites (
  id text primary key,
  order_id text not null references public.orders(id) on delete cascade,
  draft jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.rsvps (
  id bigint generated always as identity primary key,
  invite_id text not null references public.invites(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  attending boolean not null,
  guests integer not null default 0 check (guests between 0 and 10),
  note text,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists invites_order_id_idx on public.invites (order_id);
create index if not exists rsvps_invite_id_created_at_idx on public.rsvps (invite_id, created_at desc);

alter table public.orders enable row level security;
alter table public.invites enable row level security;
alter table public.rsvps enable row level security;

revoke all on table public.orders, public.invites, public.rsvps from anon, authenticated;
grant all on table public.orders, public.invites, public.rsvps to service_role;
grant usage, select on sequence public.rsvps_id_seq to service_role;

-- أعمدة اتضافت بعد أول نسخة. الأوامر دي آمنة لو الأعمدة موجودة بالفعل.
alter table public.orders add column if not exists expires_at timestamptz;
alter table public.orders add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.orders add column if not exists payment_receipt_path text;
alter table public.rsvps add column if not exists phone text not null default '';
alter table public.rsvps alter column phone set default '';
alter table public.rsvps alter column phone set not null;
create index if not exists orders_expires_at_idx on public.orders (expires_at);
create index if not exists orders_user_id_created_at_idx on public.orders (user_id, created_at desc) where user_id is not null;
do $
begin
  if not exists (
    select 1 from pg_constraint
     where conrelid = 'public.rsvps'::regclass
       and conname = 'rsvps_phone_format_check'
  ) then
    alter table public.rsvps
      add constraint rsvps_phone_format_check
      check (phone = '' or phone ~ '^[0-9+() .-]{8,24}

create table if not exists public.invite_opens (
  id bigint generated always as identity primary key,
  invite_id text not null references public.invites(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'تصميم محفوظ',
  template_id text not null,
  draft jsonb not null check (pg_column_size(draft) <= 150000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists invite_opens_invite_id_created_at_idx on public.invite_opens (invite_id, created_at desc);
create index if not exists saved_designs_user_updated_idx on public.saved_designs (user_id, updated_at desc);

-- Create the pending order and its first invitation atomically.
create or replace function public.create_order_with_invite(
  p_order_id text,
  p_package_id text,
  p_quantity integer,
  p_amount integer,
  p_method text,
  p_ref_no text,
  p_owner_token text,
  p_user_id uuid,
  p_invite_id text,
  p_draft jsonb
)
returns table(order_id text, owner_token text, invite_id text, status text)
language plpgsql
security definer
set search_path = public, pg_temp
as $
begin
  insert into public.orders (
    id, package_id, quantity, amount, method, ref_no, owner_token, user_id
  ) values (
    p_order_id, p_package_id, p_quantity, p_amount, p_method, p_ref_no, p_owner_token, p_user_id
  );

  insert into public.invites (id, order_id, draft)
  values (p_invite_id, p_order_id, p_draft);

  return query select p_order_id, p_owner_token, p_invite_id, 'pending'::text;
end;
$;

revoke all on function public.create_order_with_invite(text, text, integer, integer, text, text, text, uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_order_with_invite(text, text, integer, integer, text, text, text, uuid, text, jsonb) to service_role;


alter table public.invite_opens enable row level security;
alter table public.saved_designs enable row level security;

revoke all on table public.invite_opens, public.saved_designs from anon, authenticated;
grant all on table public.invite_opens to service_role;
grant all on table public.saved_designs to service_role;


-- Concurrency guards added after launch review.
create unique index if not exists rsvps_invite_phone_unique
  on public.rsvps (invite_id, phone);

create or replace function public.enforce_invite_package_limit()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_status text;
  v_quantity integer;
  v_expires_at timestamptz;
  v_existing integer;
begin
  select status, quantity, expires_at
    into v_status, v_quantity, v_expires_at
    from public.orders
   where id = new.order_id
   for update;

  if not found then
    raise exception 'order_not_found';
  end if;

  select count(*) into v_existing
    from public.invites
   where order_id = new.order_id;

  -- Allow exactly the first draft invite while an order awaits manual payment.
  if v_status = 'pending' and v_existing = 0 then
    return new;
  end if;

  if v_status <> 'paid' then
    raise exception 'order_not_paid';
  end if;

  if v_expires_at is null or v_expires_at <= now() then
    raise exception 'order_expired';
  end if;

  if v_existing >= v_quantity then
    raise exception 'package_full';
  end if;

  return new;
end;
$$;

drop trigger if exists invites_enforce_package_limit on public.invites;
create trigger invites_enforce_package_limit
before insert on public.invites
for each row execute function public.enforce_invite_package_limit();

create or replace function public.enforce_rsvp_capacity()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_existing integer;
begin
  perform 1
    from public.invites
   where id = new.invite_id
   for update;

  if not found then
    raise exception 'invite_not_found';
  end if;

  select count(*) into v_existing
    from public.rsvps
   where invite_id = new.invite_id;

  if exists (
    select 1 from public.rsvps
     where invite_id = new.invite_id
       and phone = new.phone
  ) then
    return new;
  end if;

  if v_existing >= 1000 then
    raise exception 'rsvp_list_full';
  end if;

  return new;
end;
$$;

drop trigger if exists rsvps_enforce_capacity on public.rsvps;
create trigger rsvps_enforce_capacity
before insert on public.rsvps
for each row execute function public.enforce_rsvp_capacity();

revoke all on function public.enforce_invite_package_limit() from public, anon, authenticated;
revoke all on function public.enforce_rsvp_capacity() from public, anon, authenticated;
);
  end if;
end $;

create table if not exists public.invite_opens (
  id bigint generated always as identity primary key,
  invite_id text not null references public.invites(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'تصميم محفوظ',
  template_id text not null,
  draft jsonb not null check (pg_column_size(draft) <= 150000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists invite_opens_invite_id_created_at_idx on public.invite_opens (invite_id, created_at desc);
create index if not exists saved_designs_user_id_updated_at_idx on public.saved_designs (user_id, updated_at desc);

alter table public.invite_opens enable row level security;
alter table public.saved_designs enable row level security;

revoke all on table public.invite_opens, public.saved_designs from anon, authenticated;
grant all on table public.invite_opens to service_role;
grant all on table public.saved_designs to service_role;


-- Concurrency guards added after launch review.
create unique index if not exists rsvps_invite_phone_unique
  on public.rsvps (invite_id, phone);

create or replace function public.enforce_invite_package_limit()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_status text;
  v_quantity integer;
  v_expires_at timestamptz;
  v_existing integer;
begin
  select status, quantity, expires_at
    into v_status, v_quantity, v_expires_at
    from public.orders
   where id = new.order_id
   for update;

  if not found then
    raise exception 'order_not_found';
  end if;

  select count(*) into v_existing
    from public.invites
   where order_id = new.order_id;

  -- Allow exactly the first draft invite while an order awaits manual payment.
  if v_status = 'pending' and v_existing = 0 then
    return new;
  end if;

  if v_status <> 'paid' then
    raise exception 'order_not_paid';
  end if;

  if v_expires_at is null or v_expires_at <= now() then
    raise exception 'order_expired';
  end if;

  if v_existing >= v_quantity then
    raise exception 'package_full';
  end if;

  return new;
end;
$$;

drop trigger if exists invites_enforce_package_limit on public.invites;
create trigger invites_enforce_package_limit
before insert on public.invites
for each row execute function public.enforce_invite_package_limit();

create or replace function public.enforce_rsvp_capacity()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_existing integer;
begin
  perform 1
    from public.invites
   where id = new.invite_id
   for update;

  if not found then
    raise exception 'invite_not_found';
  end if;

  select count(*) into v_existing
    from public.rsvps
   where invite_id = new.invite_id;

  if exists (
    select 1 from public.rsvps
     where invite_id = new.invite_id
       and phone = new.phone
  ) then
    return new;
  end if;

  if v_existing >= 1000 then
    raise exception 'rsvp_list_full';
  end if;

  return new;
end;
$$;

drop trigger if exists rsvps_enforce_capacity on public.rsvps;
create trigger rsvps_enforce_capacity
before insert on public.rsvps
for each row execute function public.enforce_rsvp_capacity();

revoke all on function public.enforce_invite_package_limit() from public, anon, authenticated;
revoke all on function public.enforce_rsvp_capacity() from public, anon, authenticated;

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
