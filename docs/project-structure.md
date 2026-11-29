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

- `public/cards/`: invitation/card artwork.
- `public/chateau/`: Chateau template artwork and opening animation frames.
- `public/vaux/`: Qasr El Deir template artwork and opening animation frames.
- `public/envelopes/<theme>/`: layered envelope artwork for each envelope theme.
- `public/florals/`: reusable floral decorations.
- `public/og/`: social-preview images selected by `api/invite-page.ts`.
- `public/audio/`: bundled invitation audio.
- `public/favicon.svg`: standalone vector favicon asset.

The remaining image files directly under `public/` are legacy/root-level assets. They are intentionally not moved or deleted in this pass: static source references were checked, but existing shared links, older invitation data, and manual workflows may still depend on those paths. Confirm ownership and usage before archiving them.

## Maintenance safeguards

Run `npm run check:assets` to verify statically referenced public images/audio and dynamically generated envelope, opening-frame, and Open Graph paths. The CI workflow runs this check before the TypeScript checks and production build.

The image-generation scripts under `scripts/` are development utilities, not part of the deployed app. Some currently contain machine-specific Windows paths and source-file locations; update those paths before reusing the scripts on another computer. Do not run them as part of deployment.

## Review notes

- Keep existing public asset URLs stable unless every runtime reference and any previously shared URL has been accounted for.
- Keep service-role / secret credentials server-side; never introduce them into `VITE_*` variables.
- Review package price, validity period, payment methods, privacy wording, and deletion workflow as business/legal launch decisions rather than silently changing them during code cleanup.
