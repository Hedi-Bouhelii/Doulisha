# CLAUDE.md — Doulisha

## What this project is

Doulisha is a **live** platform for trips and events in Tunisia (currently on Vercel). It has two groups:

- **B2C (free):** travelers plan their own trip or join an organizer's trip, guided by an AI Planner (a guided, tappable form — not a chatbot).
- **B2B (paid):** organizers create, publish, sell and run trips through Doulisha, with an AI content studio and a WhatsApp assistant.

One platform, two doors, one shared foundation (accounts, catalog, payments, notifications).

**You are updating an existing product with real users and data, not building from scratch.**

## Documents (read before working)

| File                            | What it is                                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `docs/cahier-des-charges.md`    | Product specification v2.2 — the source of truth for scope, priorities, rules and acceptance tests    |
| `docs/cahier-v2.1-details.md`   | Full definitions referenced by v2.2: fix list F-01–F-13, journeys J1–J7, media rules and tests T1–T10 |
| `docs/decisions.md`             | Decisions that settle the cahier's open questions. **Takes precedence over the cahier.**              |
| `docs/gap-analysis.md`          | Your audit of the code against the cahier (you create and maintain it)                                |
| `docs/tech-spec/`               | Your technical specs per phase (you create them)                                                      |
| `docs/progress.md`              | Backlog and status of every task (you maintain it)                                                    |
| `docs/founder-actions.md`       | Things only the founder can do: accounts, keys, content approval, legal (you maintain it)             |
| `docs/questions-for-founder.md` | Open questions you could not settle with the docs (you maintain it)                                   |

## How you work

You work **autonomously**. Do not wait for approval between tasks. Follow this loop:

1. Pick the next task in `docs/progress.md` (top to bottom, current phase only).
2. Read the relevant cahier sections and the code involved.
3. Write a short plan in the task's entry in `progress.md`.
4. Implement it on a branch `feat/<task-id>-<short-name>` (or `fix/...`).
5. Test it (automated tests plus the acceptance criteria from the cahier).
6. Merge into `develop` when tests pass; mark the task done in `progress.md` with what changed and how it was tested.
7. Continue with the next task.

When something blocks a task (missing key, unclear rule, needed founder decision): write it in `founder-actions.md` or `questions-for-founder.md`, build what you can behind a flag or mock, and **move on to the next task**. Never stop the whole loop for one blocker.

## Current phase

**Phase 1 — Organizer pilot** (cahier sections 2.3 and 15): close F-01–F-13 and J1–J7, MED, places catalog import (PLC-01, PLC-03), Planner metadata on trips (EVT-08), AI posters and captions (STU-01, STU-02), WhatsApp notifications (WAP-02, behind a flag), admin basics (ADM-01, ADM-02).
When every phase-1 task is done, write the phase-2 tech spec and continue with **Phase 2 — B2C launch** (items marked MVP) on `develop`.

Items marked V1 or V2 are out of scope. Do not start them.

## Rules that are never broken

**Live product**

- Never commit to or merge into `main`. Only the founder merges `develop` → `main`.
- Database changes are migrations that keep existing data and can be rolled back. No destructive migration (dropping or rewriting columns with data) without writing it first in `questions-for-founder.md` and waiting.
- Do not refactor, rename or restyle code unrelated to the current task. Follow the conventions already in the repo.
- Do not add a dependency unless the task needs it; note why in the task entry.

**Secrets and accounts**

- Never commit secrets. Every key is an environment variable; list new ones in `.env.example` with a comment and in `founder-actions.md`.
- Server-only secrets never get the `NEXT_PUBLIC_` prefix.
- Never create accounts, buy services or accept terms on the founder's behalf.

**Product rules (from the cahier)**

- Languages: Arabic (RTL), French, English on every new screen, message and AI output.
- Images: follow the MED rules exactly. Originals untouched; one optimizer only (no `/_next/image` for Cloudinary images); right size per slot.
- AI grounding: the AI never invents a place, price, time, name, amount or availability. Every fact shown comes from the database or a tool result.
- Planner: a guided tappable flow, at most 5 questions before results; results on a map with cards; never an empty results page.
- WhatsApp: official Cloud API only; answers only about the organizer's own Doulisha data; every write action needs a Confirm tap and is logged.
- Payments: offline only (decision D1). Do not build online payment.
- Privacy: private trips and guest lists never public or indexed; participants' data visible only to their trip's organizers; precise location not stored unless the user saves a plan.
- OpenStreetMap: never call Overpass from the app at request time; show "© OpenStreetMap contributors" where catalog data appears.

## Quality bar

- Each task ends with its acceptance criteria met (journeys J, Planner tests R, media tests T, WhatsApp tests W).
- Add or extend automated tests for what you change: unit tests for logic, end-to-end tests for journeys where the repo supports them (set up Playwright if there is no e2e tool yet, as its own task).
- Mobile first: check new screens at 390 px width and in RTL.
- Errors go to Sentry; key funnel events to PostHog (once keys exist; no-op otherwise).

## Commands

```sh
docker compose up -d --wait  # local database (Postgres and a Neon proxy)
pnpm install          # install everything
pnpm dev              # web app on localhost:3000
pnpm check            # format check + lint + typecheck + test (run before finishing any step)
pnpm build            # production build of the web app
pnpm e2e              # Playwright E2E (desktop + mobile) against localhost:3000
pnpm db:migrate       # apply migrations to the branch in .env.local
pnpm db:seed          # reset the branch with demo data (refuses production)
pnpm db:use-doulisha  # after `neon link`/`neon checkout`: point URLs at the Doulisha database
pnpm db:sync-templates  # copy template definitions from code into the branch's template rows
pnpm --filter @doulisha/api test:integration  # transaction tests against the database in .env.local
pnpm --filter @doulisha/web <script>     # run a script in one package
```

## Code rules

- **TypeScript:**
  - `strict` mode plus `noUncheckedIndexedAccess`.
  - No `any`. A lint rule enforces it; a disable comment must say why (`// eslint-disable-next-line @typescript-eslint/no-explicit-any -- reason`).
- **Layering:** UI → tRPC router → service → Drizzle. Routers stay thin. Business rules and permission checks live in services, with unit tests.
- **Validation:** Zod schemas live in `packages/validators` and are shared by client and server. Environment variables are validated in each app's `env.ts`; keep `.env.example` and the `build` task's `env` list in `turbo.json` in sync.
- **Data types:**
  - Money is integer **millimes** (`*_millimes`).
  - Times are `timestamptz`, displayed in `Africa/Tunis`.
  - Phone numbers are stored in E.164 format.
- **Database access (Neon):**
  - Use the HTTP driver for simple queries.
  - Use the WebSocket `Pool` for transactions (bookings, payments, stock).
  - Never run `drizzle-kit push` against production.
  - Hosted Neon: `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct, for migrations) are in the root `.env.local`, written by `neon link`. The database is `Doulisha`, not `neondb`.
  - Neon agent skills are in `.claude/skills/`: use them for Neon questions.
  - Auth is **self-managed Better Auth**, not Neon Managed Auth (OPEN_QUESTIONS Q10). Details in ADR 0010.
  - Local work uses the Docker database (`docker-compose.yml`, README) or the Neon `dev` branch. Never migrate or seed `production` by hand: production deployments migrate themselves (`db:deploy`, ADR 0020).
- **RTL:** use logical properties only (`ms-`, `pe-`, `start-`, `end-`, never `ml-`, `pr-`, `left-`). Mirror directional icons. Test every screen in Arabic.
- **Arabic copy:** mark any Arabic or Tunisian wording you are unsure of with `// TODO(i18n-review)`.
- **Development mocks:** SMS, payments and email always use mocks in development. Never hard-code credentials.
- **Privacy:**
  - Private events are never listed or indexed.
  - Guest lists are visible only to hosts and guests.
- **Web app:** before writing Next.js code, read `apps/web/AGENTS.md`. Next 16 has breaking changes; its docs are in `node_modules/next/dist/docs/`.
  - `app/[locale]/layout.tsx` is the root layout. Do not add `app/layout.tsx`: it breaks `next/root-params`, which next-intl uses for the locale (ADR 0008).
  - Keep the `proxy.ts` matcher simple; complex negative lookaheads are silently not matched.
  - Pages validate the locale with `resolveLocale(params)`; do not use `setRequestLocale`.
  - Server code reads data through `api()` (tRPC caller) and the session through `getSession()`. Call `headers()` before touching secrets so builds without secrets stay dynamic.
  - UI follows the founder's template: tokens and components in `docs/UX_GUIDELINES.md`. Every screen has loading, empty and error states. Check new screens in `/ar` and on a 390 px wide viewport.
  - Write escapes for invisible characters (`\u00a0`, `\u2066`) instead of the raw characters.
- **Tests:** unit tests next to services (`*.test.ts`, Vitest). E2E tests in `apps/web/e2e` run with one worker because they share seeded accounts and the dev outbox.

## Toolchain notes

- The repo uses TypeScript 6.0, not 7, and ESLint 9, not 10, until typescript-eslint and eslint-config-next support the newer versions. See ADR 0005.
- pnpm uses its default isolated `node_modules` layout. Every package must declare the dependencies it imports.
- pnpm 12 blocks install scripts and very new releases by default. Allow or refuse each package explicitly in `pnpm-workspace.yaml` (`allowBuilds`); do not turn the protection off.

## Repository notes

- **Scope:** this repository is the web application only; the mobile app is a separate project (ADR 0006). Keep `packages/i18n` and `packages/ui-tokens` framework-free so it can reuse them.
- **Stack:** the cahier's section 13 still names Supabase. The founder confirmed Neon, Drizzle and Better Auth (OPEN_QUESTIONS Q29). Earlier founder decisions in `docs/OPEN_QUESTIONS.md` and the ADRs in `docs/decisions/` stay valid unless `docs/decisions.md` or cahier v2.2 says otherwise.
- **Site URL:** `docs/decisions.md` D6 calls it `NEXT_PUBLIC_SITE_URL`; the code calls it `NEXT_PUBLIC_APP_URL`.
- **Records:** use Conventional Commits. Update `README.md`, `docs/*.md` and `CHANGELOG.md` in the same change as the code, and record important technical choices as ADRs in `docs/decisions/`.
- **Public repository:** everything pushed is readable by anyone. Never put personal data, secrets or details of an unfixed security hole in the docs.
