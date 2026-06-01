# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Vekalet / MezarBakım** — A marketplace connecting people in Istanbul whose loved ones are buried elsewhere with local grave care providers. Seekers create orders; providers accept jobs, visit graves, and upload photo/video proof.

## Commands

```bash
# Install (root — runs all workspaces)
npm install

# Dev servers (run each in its own terminal)
npm run dev -w @mezarbakim/website   # Ana web sitesi on :5175  ← aktif
npm run dev -w @mezarbakim/api       # Fastify API on :4000
npm run dev -w @mezarbakim/admin     # Admin panel on :5173
npm run dev -w @mezarbakim/web       # Eski landing on :5174
npm run dev -w @mezarbakim/mobile    # Expo mobile (interactive CLI)

# Type check all workspaces
npm run typecheck --workspaces --if-present

# Type check a single workspace
npm run typecheck -w @mezarbakim/api

# Format all files
npm run format

# Database (requires Supabase CLI)
supabase db push      # Apply migrations
supabase db reset     # Reset + re-seed
```

## Architecture

### Monorepo layout

```
apps/api/           Fastify + TypeScript REST API (ESM, port 4000)
apps/website/       Vite + React + Tailwind — main public website (port 5175) ← aktif geliştirme
apps/web/           Vite + React + Tailwind — eski landing page prototipi (askıda)
apps/admin/         Vite + React + Tailwind — interactive mobile prototype/admin UI (askıda)
apps/mobile/        Expo React Native — the actual mobile app (askıda)
packages/shared-types/  Shared TypeScript types + calculatePrice() utility
supabase/           Migrations and seed data
```

### apps/api — Fastify API

- Entry: `src/server.ts` — registers plugins and mounts all route modules under `/auth`, `/graves`, `/services`, `/orders`, `/payments`, `/reviews`, `/push-tokens`. Note: both `orderRoutes` and `proofRoutes` are registered under the `/orders` prefix (proof endpoints are namespaced as order sub-routes)
- Config: `src/config.ts` — Zod-validated env schema. Reads `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, optional iyzico keys
- Auth: `src/plugins/auth.ts` — `app.authenticate` preHandler: validates Bearer token via Supabase, fetches `profiles.role`, sets `request.userContext = { id, role }`
- All routes use `app.addHook('preHandler', app.authenticate)` and access `request.userContext.role` for RBAC
- Validation uses Zod inline; errors thrown via `@fastify/sensible` helpers (`app.httpErrors.*`)
- All DB access goes through `supabaseAdmin` (service role client, bypasses RLS)

### packages/shared-types

Single source of truth for types shared between API and mobile: `UserRole`, `OrderStatus`, `Grave`, `OrderSummary`, `CreateOrderInput`, `PriceBreakdown`, and `calculatePrice()`. Prices are always in **kurus** (1 TL = 100 kurus).

### Database schema (Supabase / PostgreSQL)

Core tables: `profiles` → `provider_profiles` → `provider_service_areas`; `graves`; `services` + `service_addons`; `orders` → `order_items` + `order_proofs`; `payments` + `payouts`; `reviews`; `notifications` + `push_tokens`.

RLS is enabled on all tables. The API uses the service role key to bypass RLS for data access. Two private storage buckets: `proofs` and `kyc-documents`.

Order lifecycle: `pending_payment` → `open` → `accepted` → `in_progress` → `completed` → `confirmed` (or `cancelled`). Auto-confirm fires 72 hours after `completed` via `confirm_expired_orders()` SQL function.

Platform fee is 20% (`PLATFORM_FEE_RATE = 0.2` in shared-types). Provider payout = subtotal (no fee deducted from provider side).

### apps/website (active)

The main public site under active development. `src/App.tsx` composes section components from `src/components/` (`Navbar`, `Hero`, `HowItWorks`, `Services`, `Trust`, `Testimonials`, `RequestForm`, `Footer`).

**Important architectural note:** unlike `apps/mobile`, the website does NOT call the Fastify API. It talks to Supabase directly from the browser via the anon-key client in `src/lib/supabase.ts` (env vars `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`). `RequestForm` captures leads by inserting into a `lead_requests` table — which is **not defined in `supabase/migrations/`**; that table (and its RLS insert policy for anonymous users) must be created out-of-band before the form works.

### apps/web (askıda)

Single-page React marketing site (`src/App.tsx`). Static with no API calls — for landing/SEO. Color palette is warm earth tones with a dark green (`#315d26`) as primary.

### apps/admin

A complete interactive mobile prototype (`src/App.tsx`) rendered inside a `PhoneFrame` component. All screens are defined inline in a single file — this is intentional as a prototype. Supports toggling between `seeker` and `provider` role modes at runtime. No API calls; all data is hardcoded.

### apps/mobile

Expo React Native app with React Navigation bottom tabs. Auth state and role (seeker vs. provider) determines which tabs are shown. Uses Zustand for state, Supabase client for auth/data, Expo for device APIs.

## Environment

Copy `.env.example` to `apps/api/.env` and populate:
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` — required for API startup
- `JWT_SECRET` — min 16 chars (defaults to an insecure dev value if omitted)
- `IYZICO_*` — optional; payment integration is a stub for now

Mobile needs `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `apps/mobile/.env`.

Website needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `apps/website/.env` (Vite only exposes `VITE_`-prefixed vars to the client).

## Integration stubs

iyzico checkout, Netgsm OTP, real file upload flow, and admin auth are intentionally left as integration-point stubs. The schema and route placeholders exist but the third-party calls are not wired up.
