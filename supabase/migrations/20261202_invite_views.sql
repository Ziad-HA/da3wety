-- Invitation open counter: total opens and unique devices per invite.
create table if not exists public.invite_views (
  invite_id text primary key,
  views int not null default 0,
  visitors int not null default 0,
  last_at timestamptz not null default now()
);
alter table public.invite_views enable row level security;

create or replace function public.bump_invite_view(p_id text, p_fresh boolean) returns void
language sql security definer set search_path = public as $$
  insert into public.invite_views (invite_id, views, visitors, last_at)
  select p_id, 1, case when p_fresh then 1 else 0 end, now()
  where exists (select 1 from public.invites where id = p_id)
  on conflict (invite_id) do update
    set views = invite_views.views + 1,
        visitors = invite_views.visitors + case when p_fresh then 1 else 0 end,
        last_at = now();
$$;
revoke all on function public.bump_invite_view(text, boolean) from public, anon, authenticated;
grant execute on function public.bump_invite_view(text, boolean) to service_role;
