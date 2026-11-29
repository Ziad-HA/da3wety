-- Link orders to authenticated Supabase users without exposing order ownership to clients.
alter table public.orders
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists orders_user_id_created_at_idx
  on public.orders (user_id, created_at desc)
  where user_id is not null;

alter table public.orders enable row level security;
revoke all on table public.orders from anon, authenticated;
