# Productr

A product management dashboard for merchants — add, edit, publish/unpublish and delete products with image uploads and OTP-based authentication.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/productr run dev` — run the frontend (port 19705, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `SESSION_SECRET` — Secret for express-session

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui
- API: Express 5 + express-session
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod schemas for server validation
- `lib/db/src/schema/` — Drizzle ORM table definitions
  - `users.ts` — users table
  - `otps.ts` — OTP codes table
  - `products.ts` — products table
- `artifacts/api-server/src/routes/` — Express route handlers
  - `auth.ts` — send-otp, verify-otp, logout, me
  - `products.ts` — full CRUD + publish/unpublish
- `artifacts/productr/src/` — React frontend
  - `pages/` — Login, Home (tabs), Products
  - `components/layout/` — AppLayout with sidebar
  - `components/products/` — ProductCard, ProductDialog, DeleteProductDialog

## Architecture decisions

- OTP-based auth (no passwords) — users enter email/phone, receive a 6-digit OTP, verify it to log in
- Session stored server-side via express-session + cookie
- Images stored as base64 strings in a PostgreSQL text[] column — suitable for prototype/demo scale
- OpenAPI-first: all types, hooks, and validators generated from `openapi.yaml`
- Products are created unpublished by default; publish/unpublish is a separate action

## Product

- OTP login (email or phone → 6-digit code → session)
- Home page with Published / Unpublished tabs
- Products page: grid of product cards with image carousel
- Full CRUD: Add, Edit, Delete products
- Publish / Unpublish toggle per product
- Product fields: name, type (Foods/Electronics/Clothes/Beauty Products/Others), stock, MRP, selling price, brand, images, exchange eligibility

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- In dev mode, the OTP is logged to the server console (not sent by email/SMS). Check server logs to get the OTP.
- After each OpenAPI spec change, run `pnpm --filter @workspace/api-spec run codegen` before using updated types.
- Image uploads convert files to base64 before storing — large images will bloat the DB.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
