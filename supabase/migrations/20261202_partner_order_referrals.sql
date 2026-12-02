-- Extend the existing atomic order+invite transaction without changing its legacy signature.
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
  p_draft jsonb,
  p_partner_id uuid,
  p_referral_code text,
  p_discount_amount integer
)
returns table(order_id text, owner_token text, invite_id text, status text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_discount_amount not in (0,50) or p_amount <> 300-p_discount_amount then
    raise exception 'invalid_affiliate_pricing';
  end if;
  if p_partner_id is null and (p_referral_code is not null or p_discount_amount <> 0) then
    raise exception 'invalid_referral';
  end if;
  if p_partner_id is not null and (p_referral_code is null or p_discount_amount <> 50) then
    raise exception 'invalid_referral';
  end if;
  if p_partner_id is not null and not exists (
    select 1 from public.partners
     where id=p_partner_id and promo_code=p_referral_code and status='approved'
       and (p_user_id is null or user_id <> p_user_id)
  ) then raise exception 'invalid_referral'; end if;

  insert into public.orders (
    id,package_id,quantity,amount,method,ref_no,owner_token,user_id,partner_id,referral_code,discount_amount
  ) values (
    p_order_id,p_package_id,p_quantity,p_amount,p_method,p_ref_no,p_owner_token,p_user_id,p_partner_id,p_referral_code,p_discount_amount
  );
  insert into public.invites(id,order_id,draft) values(p_invite_id,p_order_id,p_draft);
  return query select p_order_id,p_owner_token,p_invite_id,'pending'::text;
end;
$$;
revoke all on function public.create_order_with_invite(text,text,integer,integer,text,text,text,uuid,text,jsonb,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.create_order_with_invite(text,text,integer,integer,text,text,text,uuid,text,jsonb,uuid,text,integer) to service_role;
