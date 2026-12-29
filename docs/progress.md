# Progress

Work happens on `develop`. Newest session first. Statuses: todo · doing · done · blocked.

## Phase 1 backlog

| Task  | What                                                                        | Status |
| ----- | --------------------------------------------------------------------------- | ------ |
| P1-01 | CI green again: typecheck without secrets, formatting                       | todo   |
| P1-02 | D1: switch online payment off, on the server and on screen                  | todo   |
| P1-03 | F-01 + MED: T10 test, provider check script for T1 and T2, crop screen (T7) | doing  |
| P1-04 | F-02: guard so demo data can never reach production                         | todo   |
| P1-05 | F-04: Sentry and PostHog helpers, no-op without keys                        | todo   |
| P1-06 | F-05: real e-mail provider, all booking messages, scheduled jobs            | todo   |
| P1-07 | F-06: share previews for events, invitations and organizers                 | todo   |
| P1-08 | J1: hide sign-in methods that cannot deliver a code                         | todo   |
| P1-09 | J4: message to all attendees, WhatsApp group link (COM-02)                  | todo   |
| P1-10 | J5: QR scanning on iPhone, check-in by name                                 | todo   |
| P1-11 | J6: tell people about waitlist offers                                       | todo   |
| P1-12 | J2, J3, J7: remaining journey fixes, Arabic run                             | todo   |
| P1-13 | F-07: no repeated events, short sections hidden                             | todo   |
| P1-14 | F-08: support address from configuration                                    | todo   |
| P1-15 | F-09: organizer terms and agreement at first publish                        | todo   |
| P1-16 | F-10: feedback button (ORG-03)                                              | todo   |
| P1-17 | F-12: city names in Arabic                                                  | todo   |
| P1-18 | EVT-08: Planner metadata                                                    | todo   |
| P1-19 | PLC-01, PLC-03: places import, coverage report, attribution                 | todo   |
| P1-20 | EVT-02: pick a catalog place, which gives the event coordinates             | todo   |
| P1-21 | STU-01: poster and story templates, editable text                           | todo   |
| P1-22 | STU-02: captions in three languages                                         | todo   |
| P1-23 | WAP-02: WhatsApp alerts behind `WHATSAPP_ENABLED`                           | todo   |
| P1-24 | ACC-03, ADM-01: verification, moderation, featured trips                    | todo   |
| P1-25 | ADM-02: KPI page                                                            | todo   |

## Task notes

### P1-03 Images: T1, T2, T7, T10

- Plan: a crop dialog that stores coordinates only, for logos (square) and event covers (16:9); the receipt permission test; a test against the real Cloudinary account that skips without keys.
- The organizer page banner keeps the whole image, so it has no crop.
- Left for the founder: the Cloudinary keys in `.env.local` (founder action 6), then `pnpm --filter @doulisha/web exec playwright test media-provider`.
