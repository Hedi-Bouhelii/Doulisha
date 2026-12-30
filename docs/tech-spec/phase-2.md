# Phase 2 tech spec: B2C launch

Covers every item marked MVP in cahier v2.2, on top of [phase 1](phase-1.md). `docs/decisions.md` wins over the cahier. Conventions do not change: page → tRPC router → service → Drizzle, Zod in `packages/validators`, three languages, 390 px and right-to-left.

## Out of scope, and why

| Item                                | Reason                                                                                               |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| PAY-02 online payment               | D1: payments stay offline. Subscriptions (ORG-04) are paid offline too                               |
| SOC-02 friends, DSC-05 with friends | Postponed by the founder (question 2). DSC-05 keeps its count and the people who chose to be visible |
| Android app                         | A separate project (ADR 0006). The API it needs is this one                                          |
| WAP-04, WAP-05, WAP-07, WAP-08      | V1 or V2: the assistant reads, it does not act                                                       |
| Claiming a place                    | D5: not before V1                                                                                    |

## The Planner

### Principle

The question bank, the filters and the ranking are plain code and data: the same answers always give the same questions and results, with or without an AI key (D3). The AI does two things only: turn a typed sentence into answers, and reword a reason. Both have a deterministic fallback, and neither can add a place, price or time.

### Answers

One Zod schema, `plannerAnswersSchema`, shared by the page, the API, the shared link and the AI output:

`intent` · `activities[]` · `when` (`today`, `tomorrow`, `weekend`, a date) · `who` · `level` · `budget` (`free`, `under30`, `under100`, `any`) · `area` (a town of `packages/i18n`, or `here`) · `radiusKm` · `refine[]`

- They live in the address bar (`/plan?do=hiking&when=weekend`). This gives pre-filled links, the Back button, reload and test R6 for free.
- Precise coordinates are never put in the address, a log or an event: `area=here` is in the address and the position stays in the browser's memory, sent only with the search.
- Unknown values are ignored, not refused.

### Question bank (REC-01, REC-03)

- Table `planner_questions`: key, order, text in three languages, choices (key, text, icon, the answers they set), condition (answers that make it useful), active. Seeded from code like event templates (`ensureReferenceData`), edited at `/admin/planner`.
- `nextQuestion(answers, bank)` is a pure function: first active question whose condition holds and whose answer is missing or not skipped; at most 5, the intent included. Unit tests cover every intent.
- A choice maps to `INTENT_ACTIVITIES` and `ACTIVITIES` in `packages/templates` (EVT-08) and to the categories and kinds of the places catalog (PLC-01).

### Results (REC-04, REC-05)

`planner.results(answers, point?)` answers three blocks, empty ones left out:

1. **Trips to join:** `publicListingConditions`, then the answers.
2. **Places to go:** `places` that are not hidden, by category, kind and distance (GiST index).
3. **A ready plan:** at most three stops from the two blocks above, close to each other, in a sensible order. Times are proposed only from the trip's own times.

`score(item, answers)` is a pure function: intent, date, distance, quality (verified organizer, photos, completeness, reviews), availability, minus a penalty for similar neighbours. Each part gives its reason, so the line under a card is made of facts that were really used.

Nothing found: widen the radius, then the dates, and say so; then propose "Make it my trip". There is always something to tap (R4).

Refinements are answers too (`refine=closer,free`), so they re-rank without a new question.

### Map

MapLibre GL (new dependency, BSD licence; there is no map library in the repository) loaded only on pages with a map. Tiles come from the style in `NEXT_PUBLIC_MAP_STYLE_URL`; the default is OpenFreeMap, which needs no key or account. Without WebGL or tiles the list of cards is complete by itself: the map never carries information the cards do not. Attribution is always shown.

### Outcomes (REC-06)

| Outcome         | How                                                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Join            | The existing booking flow, `utm_source=planner` (J9)                                                                                             |
| Make it my trip | The existing quick invitation (`/host/new`), pre-filled with date, place and stops (J10, INV-04)                                                 |
| Save            | Table `plans`: owner, answers, place ids, trip, a random public id, `shared_at`. Sign-in is asked at this moment, and the plan survives it       |
| Share           | `/plan/<id>`, readable by anyone who has the link, never indexed; preview image from `/api/og/plan`; "Plan something similar" reuses the answers |
| Notify me       | Table `demand_alerts`: the answers, without a position. The message itself is V1; until then it feeds the no-supply report, and the page says so |

A plan stores ids and is read again from the database each time: a cancelled trip shows as cancelled, and a hidden one disappears.

### Analytics (REC-07)

Events through the existing `track()`: opened, answered or skipped (question key only), results (counts), refined, outcome. Table `planner_searches` keeps intent, activities, town, counts and date, with no user and no position, for the no-supply report at `/admin/planner`. It works without PostHog.

## Places

- **Place page (DSC-04):** `/places/[id]-[slug]`: names, category, practical info, photos, nearby trips, directions, "Plan around this", attribution. Only useful pages are indexed: those with a photo or a description.
- **Enrichment (PLC-02):** table `place_details` (access, parking, season, difficulty, shade, family, fee, description in three languages, verified date), kept apart from `places` so that a weekly import never overwrites it. Photos go through MED with a new purpose, `place`. Edited by admins.
- **Reports:** `reports` gains the target `place`, answered in the moderation page of P1-24.
- **Favorites (DSC-06):** table `favorites` (user, kind: event, place or plan, id).

## Home (DSC-02)

The Planner's intent tiles come first, then this weekend, near you, popular trips. The rules of F-07 stay.

## Organizers

- **Reviews (TRS-02):** table `reviews`, one per checked-in attendee with an account, from the end of the trip; stars and text; one public answer from the organizer; reportable. They feed the organizer page and the score.
- **Followers told of new trips (SOC-01):** through the existing notices, with a switch, at most one message a day.
- **History and re-invite (PRT-06):** past attendees across trips, no-shows, and a message to those who accepted to be contacted.
- **Staff:** table `event_staff` with one right, check-in and lists, by invitation link.
- **Weekly classes and minimum to confirm (EVT-07, EVT-04):** repeat creates dated copies; `min_to_confirm` exists already and gets its rule and message. **GPX (EVT-06):** a file on the programme, checked and offered for download.
- **Subscriptions (ORG-04):** `subscriptions` exists. The page shows plan and trial; asking for Pro sends a request; an admin records the offline payment and the end date. Limits are read from one place, `planLimits()`, and stay switched off (`SUBSCRIPTIONS_ENABLED`) until the founder sets prices.
- **Studio (STU-03, STU-04):** photo library from the organizer's own uploads, sorted by event. Background removal is a Cloudinary add-on the founder must accept; generated backgrounds need an image provider. Both hide without a key.

## AI gateway (AI-01)

`packages/ai`: `complete({ task, schema, input, locale })` → validated value or `null`. Provider, model and key from `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY`. No SDK in the services. It never throws at its callers: no key, a timeout, an invalid answer or a spent budget all give `null`, and the caller uses its fallback. Table `ai_calls`: task, model, tokens, cost, duration, outcome, without the text. Daily cap per task in `AI_DAILY_BUDGET_USD`.

Free text (REC-02) works without AI for common words: a parser in three languages and Darija, from the same lists as the question bank.

## WhatsApp questions (WAP-01, WAP-03, WAP-06)

- `POST /api/whatsapp` with Meta's signature checked (`WHATSAPP_APP_SECRET`), `GET` for its verification (`WHATSAPP_VERIFY_TOKEN`), each message id handled once.
- The number is matched to `whatsapp_links` (P1-23). Unknown: one line with a link, nothing else (W1).
- Tools: `trip_summary`, `list_unpaid`, `pickup_list`, `help`. They call the services of the dashboard with that member as the actor, so rights are the same (W7) and figures match (W3). There is no writing tool in this phase, so W4 holds by construction.
- Choice of the tool: buttons and keywords first, then the AI gateway. The numbers in the answer come from the tool, never from the model. Anything else is declined in one line (W6).
- Phone numbers of participants are not sent.

## Database

All additive, one migration per task: `planner_questions`, `plans`, `planner_searches`, `demand_alerts`, `place_details`, `favorites`, `reviews`, `event_staff`, `ai_calls`, `whatsapp_inbound`; a value `place` in `report_target` and `media_purpose`.

## Environment variables

`NEXT_PUBLIC_MAP_STYLE_URL`, `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY`, `AI_DAILY_BUDGET_USD`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`, `SUBSCRIPTIONS_ENABLED`. All are optional: without them the product works, with less.

## How each criterion is tested

| Criterion      | Automated                                                                                                    | By a person                     |
| -------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------- |
| J8, R1         | Playwright: 5 questions at most, results under 2 s on the seeded catalog                                     | Under 60 s on a real phone, 4G  |
| J9, J10, J11   | Playwright, desktop and mobile                                                                               | WhatsApp invitation, real phone |
| R2             | Unit tests: 30 sentences in Arabic, French, English and Darija, without AI; the same set with a key          | —                               |
| R3             | Unit and integration: 50 random sessions; every id, price, time and name shown is compared with the database | —                               |
| R4             | Every intent in a governorate without trips                                                                  | —                               |
| R5, R6         | Playwright in Arabic and French; change an early answer                                                      | Arabic wording                  |
| R7             | Playwright in a second browser; preview tags and image                                                       | WhatsApp preview                |
| W1, W3, W6, W7 | Signed webhook calls against the mock sender                                                                 | Test number from Meta           |
| W2             | Darija test set                                                                                              | Organizers of the pilot         |

## Order of work

The Planner first, because J8 to J11 are the launch criteria; then what makes its results better; then the organizer items. See the phase 2 backlog in [progress.md](../progress.md).
