-- Make payment verification and affiliate commission creation one atomic transaction.
create or replace function public.verify_da3wety_order_payment(
  p_order_id text,
  p_expires_at timestamptz default null
) returns table(verified boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where id=p_order_id for update;
  if not found then return query select false; return; end if;

  if v_order.status='pending' then
    update public.orders
       set status='paid', paid_at=now(), expires_at=p_expires_at, ref_no='admin-verified'
     where id=p_order_id;
  elsif v_order.status='paid' and v_order.ref_no in ('customer-confirmed','admin-verified') then
    update public.orders set ref_no='admin-verified' where id=p_order_id;
  else
    return query select false; return;
  end if;

  perform public.award_partner_commission(p_order_id);
  return query select true;
end;
$$;
revoke all on function public.verify_da3wety_order_payment(text,timestamptz) from public,anon,authenticated;
grant execute on function public.verify_da3wety_order_payment(text,timestamptz) to service_role;
