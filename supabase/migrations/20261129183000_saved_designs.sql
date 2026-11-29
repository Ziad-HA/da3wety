-- Private, account-owned invitation drafts that can sync across devices.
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

create index if not exists saved_designs_user_updated_idx
  on public.saved_designs (user_id, updated_at desc);

alter table public.saved_designs enable row level security;
revoke all on table public.saved_designs from anon, authenticated;
grant all on table public.saved_designs to service_role;
