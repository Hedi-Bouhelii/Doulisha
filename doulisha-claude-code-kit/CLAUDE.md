# CLAUDE.md — Doulisha

## What this project is
Doulisha is a **live** platform for trips and events in Tunisia (currently on Vercel). It has two groups:
- **B2C (free):** travelers plan their own trip or join an organizer's trip, guided by an AI Planner (a guided, tappable form — not a chatbot).
- **B2B (paid):** organizers create, publish, sell and run trips through Doulisha, with an AI content studio and a WhatsApp assistant.

One platform, two doors, one shared foundation (accounts, catalog, payments, notifications).

**You are updating an existing product with real users and data, not building from scratch.**

## Documents (read before working)
| File | What it is |
|---|---|
| `docs/cahier-des-charges.md` | Product specification v2.2 — the source of truth for scope, priorities, rules and acceptance tests |
| `docs/cahier-v2.1-details.md` | Full definitions referenced by v2.2: fix list F-01–F-13, journeys J1–J7, media rules and tests T1–T10 |
| `docs/decisions.md` | Decisions that settle the cahier's open questions. **Takes precedence over the cahier.** |
| `docs/gap-analysis.md` | Your audit of the code against the cahier (you create and maintain it) |
| `docs/tech-spec/` | Your technical specs per phase (you create them) |
| `docs/progress.md` | Backlog and status of every task (you maintain it) |
| `docs/founder-actions.md` | Things only the founder can do: accounts, keys, content approval, legal (you maintain it) |
| `docs/questions-for-founder.md` | Open questions you could not settle with the docs (you maintain it) |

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
_Fill this section during the audit with the real commands of this repo (install, dev, build, lint, test, e2e, migrations)._
