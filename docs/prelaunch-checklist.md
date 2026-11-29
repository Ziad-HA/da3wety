# Da3wety pre-launch checklist

Use a deployed Preview environment with test data before enabling real customer orders. Mark an item complete only after observing the real flow; a successful TypeScript build is not an end-to-end test.

## Automated checks

- [x] TypeScript check for the React app.
- [x] TypeScript check for Vercel API routes.
- [x] Production Vite build.
- [x] Verify statically referenced public assets and generated envelope/opening/OG asset paths in CI.

## Customer journey

- [ ] Open the homepage on a narrow mobile viewport and desktop.
- [ ] Open every active template preview and complete each opening animation.
- [ ] Edit names, date, time, venue, map, RSVP number, photos, and audio; refresh and confirm the draft behaves as expected.
- [ ] Confirm date validation matches the advertised three-month booking window.
- [ ] Apply `supabase/migrations/20261129_invite_opens.sql` in Supabase before testing open analytics.
- [ ] Complete a test manual-payment order; verify the pending order and invitation are created exactly once.
- [ ] Approve and reject test orders from the admin page; verify status and invitation access.
- [ ] Open the customer dashboard from its private token link on a second browser/device.
- [ ] Create guest-specific links with Arabic and English names; verify the greeting and RSVP prefill.
- [ ] Submit attending and declining RSVP responses, including a message and guest count; verify dashboard totals and export.
- [ ] Open a database-backed invitation from a fresh browser session; verify the opens counter and last-opened time update. Reopen it and confirm repeat visits are counted.
- [ ] Verify expired and pending invitations do not accept RSVPs or expose the invitation draft.

## Authentication and account ownership

- [ ] Test Google OAuth from a deployed HTTPS URL, including callback, refresh persistence, and sign-out.
- [ ] Test Facebook OAuth from a deployed HTTPS URL, including callback, refresh persistence, and sign-out.
- [ ] Decide and implement how a Supabase auth user is linked to an order. At present, the private dashboard `owner_token` is separate from the Supabase auth session.

## Uploads, privacy, and operations

- [ ] Upload allowed image/audio types at the size limit and confirm rejected types/sizes fail safely.
- [ ] Verify the Supabase Storage bucket enforces its 12 MiB maximum and allowed MIME types independently of client validation.
- [ ] Confirm public invitation media contains only material the customer intends to share with invite recipients.
- [ ] Confirm Vercel server-only Supabase credentials and `ADMIN_KEY` are configured for Production/Preview and never exposed as `VITE_*` variables.
- [ ] Verify the database RLS and Storage policies in the live Supabase project.
- [ ] Confirm the Telegram notification destination and test one notification without exposing bot credentials.
- [ ] Review privacy, terms, and data-deletion wording against actual data handling.
- [ ] Verify social previews for the homepage and a real invitation link in WhatsApp after deployment.
- [ ] Check keyboard focus, labels, reduced-motion behavior, and mobile safe-area layout.
- [ ] Confirm customer-facing prices, Vodafone Cash / InstaPay recipient details, and the 30-day-after-event validity rule.

## Known limitations to resolve or consciously accept

- Invitation open/view analytics are not implemented; the dashboard currently reports RSVP responses and attendance only.
- Google/Facebook sign-in is not yet linked to order ownership.
- InstaPay is unavailable while its configured value remains a placeholder. Current order creation supports Vodafone Cash and InstaPay only; Paymob code is not wired into order creation.
- The app currently uses a one-week-after-event validity rule. Confirm that policy before publishing prices and terms.
