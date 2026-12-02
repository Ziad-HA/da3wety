-- Da3wety Partners affiliate program.
-- Safe additive migration: preserves existing orders, invitations and payment workflow.
create extension if not exists pgcrypto;

create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 100),
  business_type text not null check (char_length(business_type) between 2 and 80),
  phone text not null check (phone ~ '^[0-9+() .-]{8,24}$'),
  payout_details text not null check (char_length(payout_details) between 4 and 200),
  status text not null default 'pending' check (status in ('pending','approved','rejected','suspended')),
  promo_code text unique,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint partners_approved_has_code check (status <> 'approved' or promo_code is not null)
);

create table if not exists public.partner_clicks (
  id bigint generated always as identity primary key,
  partner_id uuid not null references public.partners(id) on delete cascade,
  visitor_hash text not null,
  clicked_at timestamptz not null default now()
);
create index if not exists partner_clicks_partner_date_idx on public.partner_clicks(partner_id, clicked_at desc);
create index if not exists partner_clicks_visitor_idx on public.partner_clicks(partner_id, visitor_hash, clicked_at desc);

alter table public.orders add column if not exists partner_id uuid references public.partners(id) on delete set null;
alter table public.orders add column if not exists referral_code text;
alter table public.orders add column if not exists discount_amount integer not null default 0;
alter table public.orders add constraint orders_discount_amount_check check (discount_amount between 0 and 300);
create index if not exists orders_partner_id_created_at_idx on public.orders(partner_id, created_at desc) where partner_id is not null;

create table if not exists public.partner_commissions (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete restrict,
  order_id text not null unique references public.orders(id) on delete restrict,
  gross_amount integer not null default 300 check (gross_amount = 300),
  customer_discount integer not null default 50 check (customer_discount = 50),
  commission_amount integer not null default 50 check (commission_amount = 50),
  platform_revenue integer not null default 200 check (platform_revenue = 200),
  status text not null default 'earned' check (status in ('earned','paid','reversed')),
  earned_at timestamptz not null default now(),
  paid_at timestamptz,
  payout_id uuid
);
create index if not exists partner_commissions_partner_status_idx on public.partner_commissions(partner_id,status,earned_at desc);

create table if not exists public.partner_payouts (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete restrict,
  amount integer not null check (amount > 0),
  reference text not null check (char_length(reference) between 2 and 120),
  notes text,
  created_at timestamptz not null default now(),
  created_by text not null
);

alter table public.partner_commissions
  add constraint partner_commissions_payout_id_fkey
  foreign key (payout_id) references public.partner_payouts(id) on delete restrict;

alter table public.partners enable row level security;
alter table public.partner_clicks enable row level security;
alter table public.partner_commissions enable row level security;
alter table public.partner_payouts enable row level security;
revoke all on public.partners, public.partner_clicks, public.partner_commissions, public.partner_payouts from anon, authenticated;
grant all on public.partners, public.partner_clicks, public.partner_commissions, public.partner_payouts to service_role;

-- Award once, and only after the admin marks the payment as verified.
create or replace function public.award_partner_commission(p_order_id text)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_partner public.partners%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or v_order.status <> 'paid' or v_order.ref_no <> 'admin-verified'
     or v_order.partner_id is null or v_order.discount_amount <> 50
     or v_order.amount <> 250 then
    return false;
  end if;

  select * into v_partner from public.partners where id = v_order.partner_id for update;
  if not found or v_partner.status <> 'approved'
     or (v_order.user_id is not null and v_partner.user_id = v_order.user_id) then
    return false;
  end if;

  insert into public.partner_commissions
    (partner_id, order_id, gross_amount, customer_discount, commission_amount, platform_revenue)
  values (v_partner.id, v_order.id, 300, 50, 50, 200)
  on conflict (order_id) do nothing;

  return found;
end;
$$;
revoke all on function public.award_partner_commission(text) from public, anon, authenticated;
grant execute on function public.award_partner_commission(text) to service_role;

-- Payouts are created atomically against currently-earned commissions.
create or replace function public.create_partner_payout(
  p_partner_id uuid, p_commission_ids uuid[], p_reference text, p_notes text, p_admin text
) returns table(payout_id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_amount integer;
  v_payout_id uuid;
  v_count integer;
begin
  if coalesce(array_length(p_commission_ids,1),0) = 0 then raise exception 'empty_payout'; end if;
  perform 1 from public.partners where id=p_partner_id and status='approved' for update;
  if not found then raise exception 'partner_not_approved'; end if;

  select count(*), coalesce(sum(commission_amount),0)
    into v_count, v_amount
    from public.partner_commissions
   where id = any(p_commission_ids) and partner_id=p_partner_id and status='earned';
  if v_count <> array_length(p_commission_ids,1) or v_amount <= 0 then
    raise exception 'commissions_unavailable';
  end if;

  insert into public.partner_payouts(partner_id,amount,reference,notes,created_by)
  values(p_partner_id,v_amount,p_reference,p_notes,p_admin)
  returning id into v_payout_id;

  update public.partner_commissions
     set status='paid', paid_at=now(), payout_id=v_payout_id
   where id=any(p_commission_ids) and partner_id=p_partner_id and status='earned';

  get diagnostics v_count = row_count;
  if v_count <> array_length(p_commission_ids,1) then raise exception 'payout_race'; end if;
  return query select v_payout_id;
end;
$$;
revoke all on function public.create_partner_payout(uuid,uuid[],text,text,text) from public, anon, authenticated;
grant execute on function public.create_partner_payout(uuid,uuid[],text,text,text) to service_role;
