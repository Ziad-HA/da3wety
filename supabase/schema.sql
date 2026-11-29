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

create table if not exists public.invite_opens (
  id bigint generated always as identity primary key,
  invite_id text not null references public.invites(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_designs (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'تصميم محفوظ',
  template_id text not null,
  draft jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint saved_designs_draft_size check (pg_column_size(draft) <= 150000)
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
create index if not exists invite_opens_invite_id_created_at_idx on public.invite_opens (invite_id, created_at desc);
create index if not exists saved_designs_user_updated_idx on public.saved_designs (user_id, updated_at desc);

alter table public.orders enable row level security;
alter table public.invites enable row level security;
alter table public.rsvps enable row level security;
alter table public.invite_opens enable row level security;
alter table public.saved_designs enable row level security;

revoke all on table public.orders, public.invites, public.rsvps, public.invite_opens, public.saved_designs from anon, authenticated;
grant all on table public.orders, public.invites, public.rsvps, public.invite_opens, public.saved_designs to service_role;
grant usage, select on sequence public.rsvps_id_seq, public.invite_opens_id_seq to service_role;

-- أعمدة اتضافت بعد أول نسخة. الأوامر دي آمنة لو الأعمدة موجودة بالفعل.
alter table public.orders add column if not exists expires_at timestamptz;
alter table public.rsvps add column if not exists phone text;
