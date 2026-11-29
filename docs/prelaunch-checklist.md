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
- [x] Create the `invite_opens` table with RLS enabled and service-role-only access in the connected Supabase project.
- [ ] Confirm the migration is applied in any separate Preview/Staging Supabase project before testing analytics.
- [ ] Complete a test manual-payment order; verify the pending order and invitation are created exactly once.
- [ ] Approve and reject test orders from the admin page; verify status and invitation access.
- [ ] Open the customer dashboard from its private token link on a second browser/device.
- [ ] After activation, verify the customer sees the four-step onboarding panel and can follow its dashboard/guest-management links.
- [ ] Save a design to an authenticated account, edit it, sign in on another device, and confirm the latest draft syncs correctly.
- [ ] Upload a receipt from checkout and the pending dashboard; confirm the admin can open the private signed link and that guests cannot access it.
- [ ] Change an active invitation date; verify the public invitation updates, expiry recalculates, and couple names remain unchanged.
- [ ] Submit attending and declining RSVP responses, including a message and guest count; verify dashboard totals and export.
- [ ] Open a database-backed invitation from a fresh browser session; verify the opens counter and last-opened time update. Reopen it and confirm repeat visits are counted.
- [ ] Verify expired and pending invitations do not accept RSVPs or expose the invitation draft.

## Authentication and account ownership

- [ ] Test Google OAuth from a deployed HTTPS URL, including callback, refresh persistence, and sign-out.
- [ ] Test Facebook OAuth from a deployed HTTPS URL, including callback, refresh persistence, and sign-out.
- [ ] Test linking an existing order to a Supabase auth user with the private owner token, including a second account attempting to claim an already-linked order.
- [ ] Verify saved-design ownership: another account cannot read, overwrite, or delete a design it does not own.

## Uploads, privacy, and operations

- [ ] Upload allowed image/audio types at the size limit and confirm rejected types/sizes fail safely.
- [ ] Verify invitation media storage enforces its 12 MiB maximum and allowed MIME types independently of client validation.
- [x] Create the private `payment-receipts` bucket with a 5 MiB limit and JPEG/PNG/WebP/PDF allowlist in the connected Supabase project.
- [ ] Confirm public invitation media contains only material the customer intends to share with invite recipients.
- [ ] Confirm Vercel server-only Supabase credentials and `ADMIN_KEY` are configured for Production/Preview and never exposed as `VITE_*` variables.
- [ ] Verify the database RLS and Storage policies in the live Supabase project.
- [ ] Confirm the Telegram notification destination and test one notification without exposing bot credentials.
- [ ] Review privacy, terms, and data-deletion wording against actual data handling.
- [ ] Verify social previews for the homepage and a real invitation link in WhatsApp after deployment.
- [ ] Check keyboard focus, labels, reduced-motion behavior, and mobile safe-area layout.
- [ ] Confirm customer-facing prices, Vodafone Cash / InstaPay recipient details, and the 30-day-after-event validity rule.

## Known limitations to resolve or consciously accept

- Open analytics are implemented for database-backed invitations; verify the counter and last-opened timestamp in an end-to-end test. Legacy self-contained links do not report opens.
- Google/Facebook OAuth and the new account-to-order linking flow still need a real HTTPS callback/refresh test.
- Receipt upload, after-activation onboarding, and cross-device design sync are implemented in the branch but still need end-to-end browser verification.
- Current order creation supports Vodafone Cash and InstaPay manual transfers only; confirm the displayed InstaPay recipient and Vodafone Cash number before accepting live transfers. Paymob code is not wired into order creation.
- The app now uses 30 days after the event date (or 30 days after activation if the event date has already passed); verify this rule with a real test order before launch.
