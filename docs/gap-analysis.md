# Gap analysis

Audit of the code on `develop` against cahier v2.2, 29 December 2026. Method: reading the code, read-only requests to the live site, unit and integration tests, and the existing Playwright suite on a local database.

**Status:** done · partial · missing · broken (present, but does not work on the live site). "Not checked" means it needs a real phone, a real inbox or a provider account.

## Codebase in short

| Area                | What is there                                                                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stack               | pnpm and Turborepo monorepo, TypeScript strict, Next.js 16 (App Router), Tailwind 4, tRPC 11, Better Auth, Drizzle, Neon Postgres 18 with PostGIS and pg_trgm, next-intl (ar, fr, en), Vercel |
| Layers              | page → tRPC router (thin) → service (`packages/api/src/services`) → Drizzle. Validation in `packages/validators`                                                                              |
| Trips and events    | One `events` table for every model; category fields in `events.details` (JSON) driven by `templates`; `ticket_types`, `meeting_points`, `itinerary_steps`, `booking_questions`                |
| Booking             | `services/booking.ts`: one transaction locks the event row, prices, then holds, confirms or waitlists. Holds are released lazily, at the next locked transaction                              |
| Payments            | D17, transfer (proof, reviewed by the organizer), cash, and a simulated online gateway; double-entry ledger                                                                                   |
| Tickets             | One `attendees` row per person with a code; QR, PDF and calendar file                                                                                                                         |
| Private invitations | `/host/new` creates a private event and a link; guests answer at `/invite/{token}` with an anonymous session                                                                                  |
| Images              | `media` table, signed direct upload to Cloudinary, delivery URLs built at render time (`packages/storage`), local disk without keys                                                           |
| Messages            | `packages/notifications`: mock SMS and e-mail senders only                                                                                                                                    |
| Background jobs     | None                                                                                                                                                                                          |
| Tests               | Vitest unit tests, 22 integration tests on a real database, 32 Playwright tests run on desktop and mobile                                                                                     |

## Cross-cutting findings

1. **No message leaves the live site.** Both senders are mocks in every environment (`apps/web/src/server/auth.ts`, `deps.ts`). Phone and e-mail codes never arrive, so only Google and Facebook sign-in work; no booking message is delivered.
2. **"Pay online" is a dead end on the live site.** `allowedPayments()` (`services/booking.ts`) offers `online` first for paid events, but the simulated payment page returns 404 in production. It also contradicts decision D1 (offline only).
3. **CI has been red since November.** `next typegen` loads `next.config.ts`, which validates secrets the typecheck step does not have.
4. **No scheduled jobs**, so no reminders, no expiry of holds or waitlist offers unless somebody else books, and nothing to run the weekly places import.
5. **Events created in the app have no coordinates** (OPEN_QUESTIONS Q15), so "near me", and later the Planner's distance ranking, cannot find them.

## Fix list F-01 to F-13

| ID   | Status  | Files                                                                          | Note                                                                                                                                                                                                                        |
| ---- | ------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-01 | partial | `packages/storage`, `components/doulisha/media-image.tsx`, `services/media.ts` | Cause found and fixed in code for uploaded images (below). Real-provider and phone tests remain                                                                                                                             |
| F-02 | done    | `packages/db/src/deploy.ts`, `seed/index.ts`                                   | The live sitemap lists no event. Demo data exists only in the seed, which refuses production                                                                                                                                |
| F-03 | partial | `apps/web/e2e`                                                                 | Automated tests cover much of J1–J7 in Chromium; never run on real phones or in Safari                                                                                                                                      |
| F-04 | missing | —                                                                              | No Sentry, no PostHog                                                                                                                                                                                                       |
| F-05 | broken  | `packages/notifications`, `services/notices.ts`                                | Mock sender. Texts exist for payment confirmed, receipt refused and reservation cancelled; missing: booking received, reminder, event changed or cancelled, waitlist offer. A buyer who gives a phone never gets the e-mail |
| F-06 | partial | `api/og/event/route.tsx`, `events/[slug]/page.tsx`                             | Image, title and description per event. No fallback description; invitation and organizer pages to check; real apps not checked                                                                                             |
| F-07 | partial | `(site)/page.tsx`                                                              | "Trending" is simply the next 8 events, repeated in "Tonight" and "This weekend"; short sections still show                                                                                                                 |
| F-08 | partial | `content/legal.ts`, `lib/site.ts`                                              | URLs come from `NEXT_PUBLIC_APP_URL`. A personal address is the contact in the legal pages. Domain: founder                                                                                                                 |
| F-09 | partial | `content/legal.ts`                                                             | Organizer responsibility and private events are covered briefly; no law reference, no organizer agreement at first publish                                                                                                  |
| F-10 | missing | —                                                                              | No feedback button                                                                                                                                                                                                          |
| F-11 | done    | —                                                                              | `/providers` returns 404 and nothing links to it                                                                                                                                                                            |
| F-12 | missing | `event-card.tsx`, `events/[slug]/page.tsx`                                     | City is free text shown as typed, in Latin script on Arabic pages                                                                                                                                                           |
| F-13 | done    | `explore/page.tsx`                                                             | Rendered on the server; filters are URL parameters                                                                                                                                                                          |

### F-01: cause of the pixelation

Checked in the order of `cahier-v2.1-details.md`:

| #   | Suspect                                         | Result                                                                                                                                     |
| --- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Next.js `<Image>` re-compressing, wrong `sizes` | **Main cause.** Every image went through `/_next/image`, which encoded AVIF at an effective quality of about 47 with reduced colour detail |
| 2   | Small image in a large container                | **Second cause.** The full-width header had a minimum height and `object-cover`, so on phones the cover was stretched 1.4 to 1.7 times     |
| 3   | Crop exported at screen size                    | No: there is no crop tool                                                                                                                  |
| 4   | Storage transform with a low default            | No. But uploads went to local disk, which Vercel does not keep                                                                             |
| 5   | Upload library compressing                      | No: original bytes are sent                                                                                                                |
| 6   | Stored URL already transformed                  | No for covers. Share images were drawn from a 1080 px, quality 80 copy                                                                     |

Fixed in code on 28 November 2026 (ADR 0026). Demo covers and the home photo still use `next/image`, which the rules allow because they are not Cloudinary images.

### Media tests T1 to T10

| Test       | Status      | Note                                                                                                        |
| ---------- | ----------- | ----------------------------------------------------------------------------------------------------------- |
| T1, T2     | partial     | Size and SHA-256 are recorded and the size is compared; no end-to-end check against Cloudinary (needs keys) |
| T3, T4, T6 | partial     | Automated on local storage; to repeat with Cloudinary keys                                                  |
| T5, T9     | not checked | Needs a person and real apps                                                                                |
| T7         | missing     | The crop is stored and delivered, but there is no crop screen                                               |
| T8         | partial     | HEIC accepted up to 10 MB; the 12 MB case is excluded by OPEN_QUESTIONS Q30                                 |
| T10        | partial     | Permission check exists; needs an automated test and a check with Cloudinary                                |

## Journeys

| #      | Status  | What blocks it                                                                                       |
| ------ | ------- | ---------------------------------------------------------------------------------------------------- |
| J1     | broken  | Codes are not delivered on the live site. Profile and public page work                               |
| J2     | partial | Wizard, tickets, deposit, policy and link work; no coordinates or place picker                       |
| J3     | broken  | "Pay online" offered first and dead; no e-mail confirmation                                          |
| J4     | partial | List, proof review, manual add, Excel and print work; no message to all attendees                    |
| J5     | partial | Scanner uses `BarcodeDetector`, absent from Safari: iPhones can only type codes. No check-in by name |
| J6     | partial | Cancellation, refund and waitlist offer work; nobody is told about the offer                         |
| J7     | done    | To confirm on real phones                                                                            |
| J8–J11 | missing | The Planner does not exist                                                                           |

## Modules, items marked P

| ID                 | Status  | Files and note                                                                                   |
| ------------------ | ------- | ------------------------------------------------------------------------------------------------ |
| EVT-01 to EVT-05   | done    | `services/event-editor.ts`, wizard. Place comes from free text, not the catalog (part of EVT-02) |
| EVT-06             | done    | Programme by day (GPX is MVP)                                                                    |
| EVT-07             | done    | Duplicate (recurring is MVP)                                                                     |
| EVT-08             | missing | Only `audience` exists; no activity, level, budget or mood                                       |
| EVT-09             | done    | `/admin/templates`, edited as JSON                                                               |
| PRT-01, 02, 03, 05 | done    | `services/organizer-tools.ts`, `payment-review.ts`, export route                                 |
| PRT-04             | partial | Places are offered in order, but silently                                                        |
| LOG-01             | done    | Meeting points with times                                                                        |
| ORG-01             | done    | `organizerDashboard`                                                                             |
| ORG-02             | partial | `/organizers/{slug}`; no short address                                                           |
| ORG-03             | missing | Same as F-10                                                                                     |
| STU-01             | partial | `api/og/event` draws a post and a story from one layout; no template choice, no editable text    |
| STU-02             | missing | —                                                                                                |
| WAP-02             | missing | —                                                                                                |
| INV-01 to INV-03   | done    | `services/invitations.ts`; no reminder to "maybe" guests                                         |
| DSC-01, DSC-03     | done    | Filters and event page                                                                           |
| ACC-01             | broken  | See finding 1; magic link missing                                                                |
| ACC-02             | done    | Profiles and roles                                                                               |
| ACC-03             | missing | `verified_at` and `verifications` exist in the database; no request form, no review              |
| TKT-01, TKT-02     | done    | iPhone scanning: see J5                                                                          |
| PAY-01             | partial | Works; online must be switched off (finding 2)                                                   |
| PAY-03             | done    | `services/refunds.ts`                                                                            |
| COM-01             | broken  | See F-05                                                                                         |
| COM-02             | missing | No broadcast, no WhatsApp group link                                                             |
| SHR-01, SHR-02     | done    | `share-bar.tsx`, UTM on orders                                                                   |
| TRS-01             | partial | Reports and blocks are stored; no moderation queue                                               |
| TRS-03             | done    | Covered by tests                                                                                 |
| PLC-01, PLC-03     | missing | —                                                                                                |
| ADM-01             | partial | Templates and a read-only data explorer; no verification, moderation or featured trips           |
| ADM-02             | missing | —                                                                                                |

## Modules, items marked MVP

| ID               | Status       | Note                                              |
| ---------------- | ------------ | ------------------------------------------------- |
| REC-01 to REC-07 | missing      | —                                                 |
| DSC-02           | partial      | Home sections exist, without the Planner          |
| DSC-04, DSC-06   | missing      | —                                                 |
| DSC-05           | partial      | `friends-going.tsx` is a component without data   |
| INV-04           | missing      | —                                                 |
| SOC-01           | partial      | Follow and feed exist; followers are not notified |
| SOC-02           | missing      | Table only; postponed by OPEN_QUESTIONS Q27       |
| PRT-06           | missing      | —                                                 |
| ORG-04           | missing      | Tables only                                       |
| STU-03, STU-04   | missing      | —                                                 |
| WAP-01, 03, 06   | missing      | —                                                 |
| PAY-02           | out of scope | Decision D1                                       |
| TRS-02           | missing      | —                                                 |
| PLC-02           | missing      | —                                                 |
| AI-01            | missing      | —                                                 |
