-- Allow administrators to revoke a single invitation without cancelling its whole order.
alter table public.invites add column if not exists revoked_at timestamptz;
create index if not exists invites_revoked_at_idx on public.invites (revoked_at) where revoked_at is not null;
