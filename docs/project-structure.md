# Da3wety project structure and asset inventory

This repository is a Vite + React + TypeScript application with Vercel serverless API routes and Supabase-backed persistence.

## Runtime code

- `src/pages/`: route-level screens.
- `src/components/`: reusable UI and invitation/template components.
- `src/lib/`: browser-side API, storage, sanitization, formatting, maps, and Supabase client helpers.
- `src/data.ts` and `src/config.ts`: invitation templates, defaults, packages, and public business configuration.
- `api/`: Vercel serverless endpoints and shared server-only helpers.
- `supabase/schema.sql`: database schema and access policies.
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

Run `npm run check:assets` to verify statically referenced public images/audio and dynamically generated envelope, opening-frame, and Open Graph paths. The CI workflow runs this check before the TypeScript checks and production build.

The image-generation scripts under `scripts/` are development utilities, not part of the deployed app. Some currently contain machine-specific Windows paths and source-file locations; update those paths before reusing the scripts on another computer. Do not run them as part of deployment.

## Pre-launch findings that need an explicit product decision

- **Account ownership:** Google/Facebook Supabase sign-in currently creates an auth session, but orders and guest dashboards are still authorized by a separate private `owner_token`. The database schema has no user ID on orders, so signing in does not automatically connect a social account to an existing order. Decide whether to implement account/order linking or keep the private dashboard-link flow and change the sign-in page wording before launch.
- **Invitation views:** the dashboard currently counts RSVP responses, attendance, and guest totals. It does not record invitation opens. Homepage copy was adjusted so it no longer promises view tracking; the small hero metrics are explicitly marked as an illustrative preview.
- **Payments:** the active order-creation API currently accepts Vodafone Cash and InstaPay only. InstaPay is configured with a placeholder value and is therefore unavailable until a real account ID is entered. Paymob code exists but is not connected to the current order-creation flow.
- **Validity:** the current package config and expiry helper use a one-week-after-event validity rule. Confirm that this is the intended customer-facing policy before launch.
- **Live-service checks:** build success does not verify OAuth provider settings, Supabase production environment variables/storage bucket limits, Telegram notifications, real manual-payment review, or WhatsApp link previews. These require a controlled end-to-end test on a deployed preview/production environment.

## Review notes

- Keep existing public asset URLs stable unless every runtime reference and any previously shared URL has been accounted for.
- Keep service-role / secret credentials server-side; never introduce them into `VITE_*` variables.
- Review package price, validity period, payment methods, privacy wording, and deletion workflow as business/legal launch decisions rather than silently changing them during code cleanup.
