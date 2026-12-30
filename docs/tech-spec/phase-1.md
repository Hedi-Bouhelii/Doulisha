# Technical spec: phase 1, organizer pilot

Changes to the existing code only. Status of each item: [gap-analysis.md](../gap-analysis.md). Order of work: [progress.md](../progress.md).

## Principles

- Keep the layers: page → router → service → Drizzle. New rules get unit tests; stock and money get integration tests.
- Migrations only add tables, columns and enum values. Each has a rollback note in its task. Enum values cannot be removed in Postgres; an unused value is harmless.
- Every outside service sits behind an interface with a mock or a no-op, chosen by environment variables. Missing keys never break a page.

## Database

| Migration                | Change                                                                                                                                                                                                     | For          |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `event_planner_metadata` | `events.activity`, `level`, `moods` (text array). No budget column: the Planner reads the price, which cannot disagree with itself                                                                         | EVT-08       |
| `places`                 | `places` (OSM type and id unique, category, subcategory, names ar/fr/en, `location` geography with GiST, governorate, tags, status, imported and last-seen dates) and `place_imports` (run log and counts) | PLC-01       |
| `event_place`            | `events.place_id`, optional, set to null if the place goes                                                                                                                                                 | EVT-02       |
| `broadcasts`             | Message, author, event, recipient count                                                                                                                                                                    | COM-02       |
| `whatsapp_group_url`     | `events.whatsapp_group_url`, shown only on a confirmed booking                                                                                                                                             | COM-02       |
| `feedback`               | Author, kind, message, page, status                                                                                                                                                                        | F-10         |
| `organizer_agreements`   | Who accepted which version and when; per person, because a free event needs no organizer profile                                                                                                           | F-09         |
| `notification_log`       | Unique key per message, so a repeated job never sends twice                                                                                                                                                | F-05, WAP-02 |
| `whatsapp_links`         | Organizer number, verification and opt-in dates, alert choices                                                                                                                                             | WAP-02       |
| `event_featured`         | `events.featured_at`                                                                                                                                                                                       | ADM-01       |

Media needs no new table: `media` exists (ADR 0026).

## Services and routes

| Item                   | Design                                                                                                                                                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Payments (D1)          | `allowedPayments()` takes the providers that are switched on. `ONLINE_PAYMENTS_ENABLED` is off by default and refused in production while the only gateway is the mock. The server enforces it, not only the screen                      |
| E-mail (F-05)          | `EmailSender` gains a real provider, chosen by `EMAIL_PROVIDER`. Without a key the mock stays. A buyer notice goes to every channel that is really available, so e-mail is used even when a phone is given                               |
| Notices                | `BuyerNotice.kind` gains: booking received, waitlist offer, reminder, event changed, event cancelled, broadcast                                                                                                                          |
| Jobs                   | `GET /api/cron/{job}`, protected by `CRON_SECRET`, scheduled by Vercel Cron: release expired holds and offers, D-1 reminders, evening summary. The weekly places import runs in GitHub Actions because it outlasts a serverless function |
| Monitoring (F-04)      | One `track()` and one `reportError()` helper, no-op without keys. Events: created, published, link opened, booking started, booking confirmed, proof validated, ticket scanned. No personal data in events                               |
| Scanner (J5)           | Keep `BarcodeDetector`; load a JavaScript QR decoder only where it is missing. Add check-in by name, through the same service                                                                                                            |
| Cities (F-12)          | A list of Tunisian governorates and main cities with ar, fr and en names in `packages/i18n`; unknown names are shown as typed                                                                                                            |
| Home (F-07)            | Each event appears in one section only; a section with fewer than 3 events is hidden                                                                                                                                                     |
| Places (PLC-01)        | Script in `packages/db`: Overpass → normalise → upsert by OSM id. Places missing from a run are flagged, never deleted. Writes `docs/places-coverage.md`, by category and governorate                                                    |
| Posters (STU-01)       | Extend `api/og/event` with templates and edited text. Text is drawn by us, never by an AI image                                                                                                                                          |
| Captions (STU-02)      | Pure functions from event fields to ar, fr and en text, per network. AI rewording waits for a key                                                                                                                                        |
| WhatsApp (WAP-02)      | `WhatsAppSender` with a Cloud API provider and a mock, behind `WHATSAPP_ENABLED`; approved templates only; opt-in per alert                                                                                                              |
| Admin (ADM-01, ADM-02) | Verification queue, moderation queue, featured trips and KPI page under `/admin`, all through `roleProcedure('admin')`                                                                                                                   |

## Environment variables

`ONLINE_PAYMENTS_ENABLED`, `EMAIL_PROVIDER`, `EMAIL_FROM`, `RESEND_API_KEY`, `CRON_SECRET`, `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`, `WHATSAPP_ENABLED`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_APP_SECRET`, `NEXT_PUBLIC_SUPPORT_EMAIL`.

Each goes in `env.ts`, `.env.example`, `turbo.json` and `docs/founder-actions.md`. The site address keeps its existing name, `NEXT_PUBLIC_APP_URL` (D6 calls it `NEXT_PUBLIC_SITE_URL`).

## How each criterion is tested

| Criterion      | Automated                                                                  | By a person                        |
| -------------- | -------------------------------------------------------------------------- | ---------------------------------- |
| J1–J7          | Playwright, desktop and mobile, French, plus Arabic for the main path      | Android Chrome and iPhone Safari   |
| T1, T2, T10    | Script and test, run when Cloudinary keys exist                            | —                                  |
| T3, T4, T6, T7 | Playwright                                                                 | —                                  |
| T5, T8, T9     | —                                                                          | Real phones and WhatsApp           |
| D1             | Unit and integration tests: an online booking is refused when switched off | —                                  |
| Messages       | Outbox tests per notice; repeated job sends once                           | Real inbox: SPF, DKIM, spam folder |
| Places         | Unit tests on normalising; import twice gives the same rows                | Coverage report review             |
| WAP-02         | Contract tests against the mock; nothing sent without opt-in               | Test number                        |
| Admin          | Permission tests for every procedure                                       | —                                  |
