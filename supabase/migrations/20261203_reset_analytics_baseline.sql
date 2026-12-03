-- Reset analytics counters for the new launch baseline.
-- Keep orders, invitations, payments, partners, commissions and payouts untouched.
delete from public.funnel_daily;
delete from public.invite_views;
