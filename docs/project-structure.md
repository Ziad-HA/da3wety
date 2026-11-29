# Da3wety project structure and asset inventory

This repository is a Vite + React + TypeScript application with Vercel serverless API routes and Supabase-backed persistence.

## Runtime code

- `src/pages/`: route-level screens.
- `src/components/`: reusable UI and invitation/template components.
- `src/lib/`: browser-side API, storage, sanitization, formatting, maps, and Supabase client helpers.
- `src/data.ts` and `src/config.ts`: invitation templates, defaults, packages, and public business configuration.
- `api/`: Vercel serverless endpoints and shared server-only helpers.
- `supabase/schema.sql` and `supabase/migrations/`: database schema, incremental migrations, and access policies.
- `index.html`, `vite.config.ts`, `vercel.json`: app entry, build tooling, and hosting routes.

## Public assets

Assets are intentionally grouped by role/template rather than placed in one flat folder:

- `public/brand/`: current brand logo used by the site header, footer, and sign-in page.
- `public/cards/`: invitation/card artwork.
- `public/chateau/`: Chateau template artwork and opening animation frames.
- `public/vaux/`: Qasr El Deir template artwork and opening animation frames.
- `public/envelopes/<theme>/`: layered envelope artwork for each envelope theme.
- `public/florals/`: reusable floral decorations.
- `public/og/`: social-preview images selected by `api/invite-page.ts`.
- `public/audio/`: bundled invitation audio.
- `public/favicon.svg`: standalone vector favicon asset.

The old `public/logo da3wety.jpg` path is intentionally retained as a compatibility copy while the app uses `public/brand/da3wety-logo.jpg`. Other image files directly under `public/` are legacy/root-level assets. They are not moved or deleted in this pass: static source references were checked, but existing shared links, older invitation data, and manual workflows may still depend on those paths. Confirm ownership and usage before archiving them.

## Maintenance safeguards

Run `npm run check:assets` to verify statically referenced public images/audio and dynamically generated envelope, opening-frame, and Open Graph paths. The CI workflow also syntax-checks the portable Python image-preparation script before the TypeScript checks and production build.

To regenerate the envelope layers, place the four source images in a folder using the theme filenames and run `python scripts/prepare_envelopes.py --source-dir "D:/envelope-sources"` from the repository root. The script writes the `.jpg` and `.webp` files expected by `RealisticEnvelopeOpening`.

`scripts/prepare_envelopes.py` is the single supported envelope-preparation pipeline. It accepts a source directory argument, validates all four input images, and writes the runtime-ready layers to `public/envelopes/<theme>/`. It requires Python, OpenCV, and NumPy; it is not part of deployment. The older one-off scripts with hard-coded workstation paths have been removed. Keep original source images outside the repository and pass their folder with `--source-dir`.

## Pre-launch findings that need an explicit product decision

- **Account ownership:** Google/Facebook Supabase sign-in currently creates an auth session, but orders and guest dashboards are still authorized by a separate private `owner_token`. The database schema has no user ID on orders, so signing in does not automatically connect a social account to an existing order. Decide whether to implement account/order linking or keep the private dashboard-link flow and change the sign-in page wording before launch.
- **Invitation views:** the invitation page records a view event for database-backed invitation links. The dashboard shows total opens and the most recent open time. Opens are visits, not unique people; repeat visits count again, and no visitor IP is stored. Legacy self-contained links do not have open analytics.
- **Payments:** the active order-creation API accepts Vodafone Cash and InstaPay manual transfers only. InstaPay is configured as `@z.nobii99`. Paymob code exists but is not connected to the current order-creation flow.
- **Validity:** package configuration, customer-facing package copy, terms, and server expiry logic now use 30 days after the event date (or 30 days after activation when the event date is already past). For a multi-invitation package, expiry extends to 30 days after the latest event date.
- **Live-service checks:** build success does not verify OAuth provider settings, Supabase production environment variables/storage bucket limits, Telegram notifications, real manual-payment review, or WhatsApp link previews. These require a controlled end-to-end test on a deployed preview/production environment.

## Review notes

- Keep existing public asset URLs stable unless every runtime reference and any previously shared URL has been accounted for.
- Keep service-role / secret credentials server-side; never introduce them into `VITE_*` variables.
- Review package prices, the 30-day validity policy, payment methods, privacy wording, and deletion workflow as business/legal launch decisions before launch. Apply `supabase/migrations/20261129134911_invite_opens_20261129.sql` in the Supabase SQL Editor before enabling open analytics in production.
