# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is Bun (`bun.lock`); npm/pnpm also work.

```bash
bun install
bun dev        # next dev on :3000
bun run build  # next build (also type-checks)
bun run lint   # eslint
```

There is no test runner configured. Verify changes with `bun run lint` and `bun run build`, and by exercising the UI.

Copy `.env.example` to `.env.local`. `OPENROUTER_KEY`/`OPENROUTER_MODEL` power AI features; `UPSTASH_REDIS_REST_*` back rate limiting. Manual logging and everything else works without them.

## Architecture

Next.js 16 App Router, React 19 with the React Compiler enabled (`next.config.ts`), Tailwind v4, shadcn/ui, next-intl. Path alias `@/*` -> `src/*`.

**Local-first data.** All health data lives in the browser's IndexedDB via Dexie (`src/shared/db`). There is no server-side database. The server only runs AI calls and rate limiting.
- `types.ts`: the single flat `LogEntry` interface (all log types share it; fields are optional per `type`: `bowel_movement | meal | symptom | medication`), plus label maps used by both UI and the voice-parse schema.
- `database.ts`: Dexie schema. Only `type, timestamp, bristolType, painLevel, createdAt` are indexed, so adding a new *non-indexed* optional field to `LogEntry` needs no schema version bump. Only bump `this.version(n)` when changing indexes/tables.
- `operations.ts` (imperative CRUD, import/export, throws on the server) and `hooks.ts` (`useLiveQuery` hooks). Components read via the hooks so the UI updates live.

**Feature-sliced layout** under `src/features/*` (`logging`, `history`, `dashboard`, `settings`, `flare`), with `src/shared` for cross-cutting code, `src/sections` for marketing, `src/widgets` for headers/footers. The README's mention of `src/app/api` is stale: there are no API routes, AI work uses **Server Actions** (`"use server"`) in `src/features/logging/actions/`.

**Logging flow.** `useLogForm` (`features/logging/hooks/use-log-form.ts`) holds all form state and is hand-wired in several places per field (anorectal symptoms are one nested `anorectal` object to avoid this): `useState`, `resetForm`, the edit-prefill block (`initialLog`), `handleSave`, the return object, and props threaded through `log-form-sections/log-details-form.tsx`. Adding a field means touching all of them. Display lives in `features/history/ui/log-item.tsx`; PDF export in `shared/lib/pdf-generator.ts`; correlations/stats in `features/dashboard` and `features/history/hooks`.

**AI voice/food parsing.** `parse-voice-log.ts` and `analyze-food.ts` call OpenRouter through the Vercel AI SDK with a Zod schema (`logEntrySchema`) built from the same label maps in `types.ts`. Transcripts are sent to a third party. Each call is rate-limited per device ID via Upstash Redis (`logging/lib/rate-limit*.ts`).

**App lock.** Optional PIN/WebAuthn lock: `shared/providers/lock-provider.tsx`, `shared/components/route-guard.tsx`, `shared/lib/auth.ts`.

**i18n.** Locales `en` and `el`, `localePrefix: "always"`. Routing is in `src/i18n/routing.ts`; middleware is `src/proxy.ts`. `src/i18n/request.ts` deep-merges `messages/en.json` under the active locale, so keys missing from `el.json` fall back to English. New strings only need to go in `en.json`.

**PWA.** Service worker at `public/sw.js`, manifest at `public/site.webmanifest`.

## Notes

- License is PolyForm Noncommercial 1.0.0.
- This repo is a fork (`JoeDotCom/gutvault` of `eliac7/GutVault`). Don't open PRs against upstream unless asked.
