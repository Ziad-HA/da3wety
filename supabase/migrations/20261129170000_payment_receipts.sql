-- Customer-uploaded payment receipts are private and only accessible through short-lived signed URLs.
alter table public.orders
  add column if not exists payment_receipt_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-receipts', 'payment-receipts', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','application/pdf'];

-- No client-side storage policies: all access is mediated by server-side signed URLs.
