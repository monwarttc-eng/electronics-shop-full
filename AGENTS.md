<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Architecture (not obvious from filenames)

- Next.js 16 (App Router, Turbopack) + React 19 + Mongoose shell around **one static HTML file**: the real UI is `private/shop.html` (~1,300 lines, inline CSS/JS, no build step), served raw by the route handler `src/app/shop/route.ts` at `/shop`. React exists only for `/login` (server action in `src/lib/actions.ts`) and `/` (redirects to `/shop`). Don't look for components — there are none. Tailwind 4 (`globals.css` via `postcss.config.mjs`) styles only those React pages; `shop.html` has its own inline CSS — restyle the shop there, not in Tailwind.
- All shop data is a **single MongoDB document** (collection `state`, `_id: "shop"`), 16 MB ceiling. `data` is a JSON *string* whose shape is validated in `src/app/api/state/route.ts` (`app === "shop-manager"` plus `P/T/C/S/claims` arrays).
- `PUT /api/state` uses optimistic concurrency on `version` and returns **409 Conflict** on mismatch (the page alerts and reloads on 409). First write sends `version: 0` and creates the doc (duplicate key → 409). `DELETE /api/state` logs the user out (no auth check — just clears the cookie). Calculations run in the browser; the server only persists.
- Path alias `@/*` → `src/*`.
- Inventory tab is gated by its own credentials (`INVENTORY_USER`/`INVENTORY_PASSWORD` in env): clicking the tab in `private/shop.html` opens a popup that POSTs to `/api/inventory`; on success the server sets a signed `inventory` cookie (12 h) and `GET /api/state` reports `canInventory`. Without it, `draw()` bounces `page='Inventory'` back to Dashboard; `logout()` clears the cookie. UI-level only — stock data still rides in the shared state doc and Backup export.

## Commands

- Node 22+ required (README, `engines`, and `--experimental-strip-types` in the test script).
- `npm run dev` — dev server; Next loads `.env` and `.env.local` automatically.
- `npm test` — `node --experimental-strip-types --test tests/*.test.ts`; needs **no DB and no env files**. Single file: `node --experimental-strip-types --test tests/logic.test.ts`.
- `npm run create-admin` — upserts the admin user; loads **only** `.env.local` (`node --env-file=.env.local`), requires `MONGODB_URI`, `ADMIN_USER`, `ADMIN_PASSWORD` (8+ chars).
- Verify with `npx tsc --noEmit` then `npm test`; `npm run build` typechecks too. There is **no lint, format, or CI config** — don't add tooling unless asked.

## Environment

- `.env.example` is the template — copy it to `.env.local`. Four required keys: `MONGODB_URI`, `AUTH_SECRET` (≥32 chars, enforced at runtime in `src/lib/auth.ts`), `ADMIN_USER`, `ADMIN_PASSWORD`. Plus `INVENTORY_USER`/`INVENTORY_PASSWORD` for the Inventory-tab popup (see Architecture); either missing → popup says "not configured".
- `.env*` is gitignored (`.env.example` whitelisted). A stray `.env` exists with keys no code reads (`MONGODB_USER`, `MONGODB_PASSWORD`, `CLIENT_URL`; its `ADMIN_*` copies are ignored too since `create-admin` loads only `.env.local`) — ignore it; env files are not deployed.

## Deployment (Vercel)

- Standard Next.js project. Set the four env keys in Project → Settings → Environment Variables (plus `INVENTORY_USER`/`INVENTORY_PASSWORD` for the Inventory popup). The build needs no env files (verified with zero env files present).
- `private/shop.html` is read at runtime via `process.cwd()`; `outputFileTracingIncludes` in `next.config.mjs` ships it to the `/shop` function — don't remove that config (verify in `.next/server/app/shop/route.js.nft.json` after builds).
- `PUT /api/state` sends the entire shop as one request body: Vercel caps bodies at **4.5 MB** by default (413 past that), while Mongo's doc cap is 16 MB — data between those sizes cannot save.
- After the first deploy, run `npm run create-admin` with `MONGODB_URI` pointing at the production database to create the admin login.

## Gotchas

- Call `requireUser()` from `src/lib/auth.ts` in every page, route handler, and server action that needs a signed-in user (it redirects to `/login`). Optional rest args enforce roles: `requireUser("admin")` throws (does not redirect) on mismatch.
- `next-env.d.ts` and `tsconfig.tsbuildinfo` are **tracked** and rewritten by `next dev` / `next build` / `tsc` (dev vs build flips `next-env.d.ts` between `.next/dev/types` and `.next/types`). Expect them dirty after any command — don't revert or "fix" them.
- `scripts/seed.mjs` is **orphaned**: not registered in `package.json` scripts and writes `products`/`invoices` collections the app never reads (app state lives only in the one `state` doc). Running it won't show data in the UI.
- Tests cover only `src/lib/token.ts` (password hash + HMAC session token). Test imports use explicit `.ts` extensions — required by `--experimental-strip-types`.
- The two blocks at the top of this file are rewritten by the Next.js CLI on `next dev`; keep them and commit them with your changes.
