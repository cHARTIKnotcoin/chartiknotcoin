# Notcoin Escrow Bot

Telegram bot (@GarantNotCoinBot) providing escrow deal management for Notcoin trades: deal creation/tracking, admin panel, multi-language appeals/support, referrals, and automatic channel posting.

## Run & Operate

- Runs via the `API Server` workflow: `PORT=8080 pnpm --filter @workspace/api-server run dev` (builds + runs the Express server and starts the Telegram bot via long-polling in the same process)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- Required secret: `TELEGRAM_BOT_TOKEN` — Telegram bot token from @BotFather (already set)
- Bot state (deals, stats, admins, requisites) currently lives in in-memory modules under `artifacts/api-server/src/bot/` — no database is wired up yet, so all data resets on restart. `@workspace/db` (Postgres + Drizzle) is scaffolded but unused; wire it up if persistence is needed.

## Stack

- pnpm workspaces, Node.js 20, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
