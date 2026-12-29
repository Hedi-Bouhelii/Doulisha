# First prompt for Claude Code

Copy everything below the line into Claude Code (VS Code extension), at the root of the Doulisha repository, after adding the files of this kit.

---

You are taking over the development of Doulisha, a live product. Read `CLAUDE.md` first, then `docs/cahier-des-charges.md`, `docs/cahier-v2.1-details.md` and `docs/decisions.md` completely. Work autonomously as `CLAUDE.md` describes; do not wait for my approval between steps.

**Step 1 — Audit (no code changes).**
Map the codebase: stack, folder structure, data model, auth, i18n, how trips/events, bookings, payments, tickets and private invitations work, and how images are uploaded, stored and displayed. Fill the "Commands" section of `CLAUDE.md` with the real commands of this repo.
Then write `docs/gap-analysis.md`: for every item of phase 1 and phase 2 (fix list F-01–F-13, journeys J1–J11, and every module item marked P or MVP), give its status — done / partial / missing / broken — with the files involved and a one-line note. For F-01, identify the actual cause of the image pixelation using the checklist in `cahier-v2.1-details.md`.

**Step 2 — Phase 1 tech spec.**
Write `docs/tech-spec/phase-1.md`: the changes needed to the existing code only (schema migrations, new tables such as Place and Media, new fields such as the Planner metadata on trips, new routes and services, environment variables, feature flags), and how each acceptance criterion will be tested. Keep existing conventions.

**Step 3 — Backlog.**
Create `docs/progress.md` with phase 1 split into small, testable tasks in this order: set up tests/e2e if missing; F-01 + MED; F-02; F-04 (Sentry, PostHog, no-op without keys); F-05; F-06; journeys J1–J7 fixes; F-07–F-13; EVT-08 Planner metadata; PLC-01 OpenStreetMap import job + coverage report + PLC-03 attribution; STU-01 posters and STU-02 captions (deterministic templates first, AI when a key exists); WAP-02 WhatsApp notifications behind `WHATSAPP_ENABLED` with mocks; ADM-01/ADM-02. Also create `docs/founder-actions.md` (every account, key, content approval and legal item I must handle) and `docs/questions-for-founder.md`.

**Step 4 — Execute.**
Work through `docs/progress.md` task by task, following the loop and rules in `CLAUDE.md`. When phase 1 is complete, write `docs/tech-spec/phase-2.md` and continue with phase 2 (items marked MVP: the Planner REC-01–REC-07, place pages, join a trip and plan my own trip flows, WhatsApp questions WAP-01/03/06, subscriptions ORG-04, and the rest marked MVP), still on `develop`.

At the end of each working session, update `docs/progress.md` with a short summary at the top: what was done, what is blocked, what is next.
