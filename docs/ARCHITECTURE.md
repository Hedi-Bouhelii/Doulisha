# Architecture

This repository is the Doulisha **web application**: a TypeScript monorepo with one Next.js app (which also serves the API) and internal packages for the database, the API, auth, validation, translations, design tokens, templates, payments and notifications. Decisions and their reasons are recorded in [`decisions/`](decisions/README.md).

The mobile app is a **separate project**, to be created later in its own repository (ADR 0006). It will call this app's API over HTTPS.

> Status: Phase 1. Database, auth, i18n, design system, tRPC skeleton and the web shell exist. `payments` and `notifications` real providers, and the booking engine, arrive in later phases (see [`BUILD_PROMPT.md`](BUILD_PROMPT.md) section 8).
>
> Details: [DATABASE.md](DATABASE.md), [API.md](API.md), [UX_GUIDELINES.md](UX_GUIDELINES.md), [DEPLOYMENT.md](DEPLOYMENT.md).

## 1. System context

```mermaid
flowchart LR
  subgraph Users
    V[Visitor / guest<br/>browser, WhatsApp link]
    P[Participant / host<br/>mobile browser]
    O[Organizer<br/>desktop]
    A[Admin<br/>/admin]
  end

  subgraph Vercel
    WEB[apps/web<br/>Next.js: pages, SSR/SEO,<br/>tRPC server, webhooks, OG images]
  end

  MOB[Mobile app<br/>separate repository, later]

  V --> WEB
  P --> WEB
  O --> WEB
  A --> WEB
  MOB -. API over HTTPS .-> WEB

  WEB --> NEON[(Neon PostgreSQL<br/>PostGIS, pg_trgm)]
  WEB --> MEDIA[(Cloudinary<br/>images + private payment proofs)]
  WEB --> JOBS[Inngest<br/>reminders, holds, waitlist]
  JOBS --> WEB
  WEB --> PAY[Konnect / Flouci<br/>D17, manual proofs]
  PAY -- signed webhooks --> WEB
  WEB --> NOTIF[Expo push, Resend email,<br/>SMS provider]
  WEB --> OBS[Sentry, PostHog]
```

## 2. Monorepo layout and dependencies

```mermaid
flowchart TD
  web[apps/web] --> api[packages/api]
  web --> auth[packages/auth]
  web --> i18n[packages/i18n]
  web --> tokens[packages/ui-tokens]

  api --> db[packages/db]
  api --> validators[packages/validators]
  api --> templates[packages/templates]
  api --> payments[packages/payments]
  api --> ai[packages/ai]
  api --> notifications[packages/notifications]
  api --> auth
  auth --> db
  templates --> validators

  config[packages/config<br/>tsconfig + ESLint presets] -. dev .-> web & api & db
```

| Path                     | Responsibility                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| `apps/web`               | Public site, event pages (SSR), guest RSVP, organizer dashboard, `/admin`, tRPC server, webhooks |
| `packages/db`            | Drizzle schema, SQL migrations, seed, query helpers                                              |
| `packages/api`           | tRPC routers (thin), services (business rules), permissions                                      |
| `packages/api-types`     | The API types (`AppRouter`) bundled into one committed file for the mobile app (ADR 0024)        |
| `packages/auth`          | Better Auth server configuration (the future mobile app signs in through this API)               |
| `packages/validators`    | Zod schemas used on client and server                                                            |
| `packages/i18n`          | `ar` / `fr` / `en` messages, locale helpers, TND and date formatters                             |
| `packages/ui-tokens`     | Colours, spacing, radii and typography for Tailwind (framework-free, reusable by the mobile app) |
| `packages/templates`     | Category templates (model, wizard fields, brief, policy, modules)                                |
| `packages/payments`      | `PaymentProvider` interface: `mock`, `manual`, `konnect`, `flouci`                               |
| `packages/ai`            | AI gateway: provider adapters, validated answers, daily limit (ADR 0032)                         |
| `packages/notifications` | Push, email and SMS adapters                                                                     |
| `packages/config`        | Shared `tsconfig` bases and ESLint presets (`base`, `next`)                                      |

Internal packages are published as TypeScript source (`exports: ./src/index.ts`), and Next.js compiles them (see ADR 0001).

Each package is a module with a clear boundary: payments, notifications, templates and so on. Keeping that boundary means a module can later be extracted into its own deployed service without rewriting its logic (ADR 0006).

## 3. Request layering

```mermaid
sequenceDiagram
  participant UI as Client (web, later mobile)
  participant R as tRPC router
  participant S as Service
  participant D as Drizzle / Neon
  UI->>R: call procedure (input)
  R->>R: validate input with Zod, build auth context
  R->>S: call service(ctx, input)
  S->>S: permission check (role + ownership), business rules
  S->>D: queries / transaction (WebSocket Pool, FOR UPDATE)
  D-->>S: rows
  S-->>R: result
  R-->>UI: typed response
```

Rules:

- **Routers stay thin.** Anything with a business rule (capacity, waitlist, refunds, permissions) goes in a service, and every service is unit-tested.
- **Money** is stored as integer millimes (`*_millimes`). Times are `timestamptz`, displayed in `Africa/Tunis`.
- **Idempotency.** Payment webhooks, booking creation and notifications take idempotency keys.

## 4. Event engine

There is one `events` table for every kind of event. Each event references a **template**, and the template picks one of the four models (A ticketed, B group trip, C private, D slot booking). Fields shared by every template are columns. Fields specific to a category live in `events.details` (JSONB), validated on write by the template's Zod schema from `packages/templates`. Admins edit templates as data at `/admin/templates` (EVT-09).

```mermaid
flowchart LR
  T[Template] -->|editor.create| D[Draft]
  D -->|wizard auto-save| D
  D -->|editor.publish, no problems| P[Published]
  P -->|booking.create| B{Places left?}
  B -->|yes, D17 or transfer| H[Held until the payment deadline] -->|markPaid or proof approved| C[Confirmed + QR]
  B -->|yes, cash| M[Confirmed + QR, payment pending] -->|cash collected at check-in| C
  M -->|organizer.checkIn, flagged unpaid| I
  B -->|no| W[Waitlist] -->|place freed| O[Offered 24 h] -->|booking.acceptOffer| H
  C -->|organizer.checkIn| I[Checked in]
```

- **Stock:** every change locks the event row first (ADR 0011). Expired holds and offers are released at the start of the next locked transaction.
- **Payments:** offline only (decision D1): D17, bank transfer, cash. The simulated gateway needs `ONLINE_PAYMENTS_ENABLED=true` outside production. Providers behind one interface, a double-entry ledger, idempotent webhooks (ADR 0012).
- **Private events** (model C) skip the wizard: `/host/new` creates them with a link invitation; guests answer at `/invite/{token}` without an account.
- **Sharing:** share links carry `utm_source`; the booking stores the first UTM seen in the session, and organizers see bookings by source (SHR-04). Share images are generated per event (ADR 0013).

## 5. Environments

| Environment  | Web                    | Database                   |
| ------------ | ---------------------- | -------------------------- |
| Local        | `pnpm dev` (port 3000) | Neon `dev` branch          |
| Pull request | Vercel preview         | Neon branch per PR, seeded |
| Production   | Vercel                 | Neon `production` branch   |

### Neon project

- **Project:** `Doulisha` (`delicate-brook-47760427`), Postgres 18, region aws-us-east-2 (confirmed, OPEN_QUESTIONS Q9). Vercel functions run in `cle1` (Cleveland) so they sit next to the database.
- **Database:** `Doulisha`. The default branch is `production`.
- **Local link:** `neon link` stores the project and branch in `.neon` (gitignored). It also writes `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct, for migrations) to the root `.env.local` (gitignored).
- **Web app structure:** `apps/web/src/app/[locale]` is the root layout (ADR 0008); `(site)` pages share the header and footer; `(site)/organizer` and `(site)/host` require a member session; `admin` checks the role on the server; `proxy.ts` handles locale redirects.
- **Auth:** self-managed Better Auth, with its tables in our schema. Neon Managed Auth (`neon_auth`) is enabled on the branch but not used (Q10).
- **Extensions:** `postgis`, `pg_trgm` and `unaccent` are available on the branch and are enabled by the first migration in Phase 1.
