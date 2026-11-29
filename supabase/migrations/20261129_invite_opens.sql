-- Invitation open analytics. Safe to run more than once.
create table if not exists public.invite_opens (
  id bigint generated always as identity primary key,
  invite_id text not null references public.invites(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists invite_opens_invite_id_created_at_idx
  on public.invite_opens (invite_id, created_at desc);

alter table public.invite_opens enable row level security;
revoke all on table public.invite_opens from anon, authenticated;
grant all on table public.invite_opens to service_role;
grant usage, select on sequence public.invite_opens_id_seq to service_role;
