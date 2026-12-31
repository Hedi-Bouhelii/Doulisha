# Progress

Work happens on `develop`. Newest session first. Statuses: todo · doing · parked · done · blocked.

## Where things stand (2026-12-30)

The founder tested `develop` and asked for the changes of D12, done below. The rest is paused until they say so.

- **Done, on `develop`:** all of phase 1, and phase 2 up to P2-16. The live site gets it when the founder merges `develop` into `main`.
- **Parked:** P2-17, half written on the local branch `feat/P2-17-confirm-gpx-weekly`. It has never been tested and must not be merged as it is.
- **Not started:** P2-18, P2-19.
- **Waiting for the founder:** [founder-actions.md](founder-actions.md), starting with the review of `develop`.

## Phase 1 backlog

| Task  | What                                                                        | Status |
| ----- | --------------------------------------------------------------------------- | ------ |
| P1-01 | CI green again: typecheck without secrets, formatting                       | done   |
| P1-02 | D1: switch online payment off, on the server and on screen                  | done   |
| P1-03 | F-01 + MED: T10 test, provider check script for T1 and T2, crop screen (T7) | done   |
| P1-04 | F-02: guard so demo data can never reach production                         | done   |
| P1-05 | F-04: Sentry and PostHog helpers, no-op without keys                        | done   |
| P1-06 | F-05: real e-mail provider, all booking messages, scheduled jobs            | done   |
| P1-07 | F-06: share previews for events, invitations and organizers                 | done   |
| P1-08 | J1: hide sign-in methods that cannot deliver a code                         | done   |
| P1-09 | J4: message to all attendees, WhatsApp group link (COM-02)                  | done   |
| P1-10 | J5: QR scanning on iPhone, check-in by name                                 | done   |
| P1-11 | J6: tell people about waitlist offers                                       | done   |
| P1-12 | J2, J3, J7: remaining journey fixes, Arabic run                             | done   |
| P1-13 | F-07: no repeated events, short sections hidden                             | done   |
| P1-14 | F-08: support address from configuration                                    | done   |
| P1-15 | F-09: organizer terms and agreement at first publish                        | done   |
| P1-16 | F-10: feedback button (ORG-03)                                              | done   |
| P1-17 | F-12: city names in Arabic                                                  | done   |
| P1-18 | EVT-08: Planner metadata                                                    | done   |
| P1-19 | PLC-01, PLC-03: places import, coverage report, attribution                 | done   |
| P1-20 | EVT-02: pick a catalog place, which gives the event coordinates             | done   |
| P1-21 | STU-01: poster and story templates, editable text                           | done   |
| P1-22 | STU-02: captions in three languages                                         | done   |
| P1-23 | WAP-02: WhatsApp alerts behind `WHATSAPP_ENABLED`                           | done   |
| P1-24 | ACC-03, ADM-01: verification, moderation, featured trips                    | done   |
| P1-25 | ADM-02: KPI page                                                            | done   |

## Phase 2 backlog

Design in [tech-spec/phase-2.md](tech-spec/phase-2.md).

| Task  | What                                                                           | Status |
| ----- | ------------------------------------------------------------------------------ | ------ |
| P2-01 | REC-03: answers schema, question bank, choice of the next question             | done   |
| P2-02 | REC-04, REC-05: search, ranking, reasons, widening, refinements                | done   |
| P2-03 | REC-01: the flow at `/plan`, in the address bar, with location asked last (J8) | done   |
| P2-04 | REC-04: results on a map with cards                                            | done   |
| P2-05 | REC-06: join and "make it my trip", with the plan attached (J9, J10, INV-04)   | done   |
| P2-06 | REC-06: save, share and "plan something similar", preview image (J11)          | done   |
| P2-07 | REC-02: a typed sentence becomes answers, without AI                           | done   |
| P2-08 | AI-01: gateway, budget, log; used by REC-02 and the captions                   | done   |
| P2-09 | DSC-02: Planner first on the home page                                         | done   |
| P2-10 | REC-07: funnel, no-supply report, question bank editor                         | done   |
| P2-11 | DSC-04, PLC-02: place pages, enrichment, photos, reports                       | done   |
| P2-12 | DSC-06: favorites                                                              | done   |
| P2-13 | WAP-01, WAP-03, WAP-06: questions on WhatsApp, read only                       | done   |
| P2-14 | TRS-02: reviews by people who were there                                       | done   |
| P2-15 | SOC-01: followers hear about new trips                                         | done   |
| P2-16 | PRT-06: past attendees and re-invite; staff who check in                       | done   |
| P2-20 | D12: Google Maps, split Planner, places by activity, autofill, organizer role  | done   |
| P2-21 | D13: Travel Advisor as a source of places in the Where step, behind a flag     | done   |
| P2-17 | EVT-04, EVT-06, EVT-07: minimum to confirm, GPX, weekly classes                | parked |
| P2-18 | ORG-04: plans and trial, paid offline, off until prices are set                | todo   |
| P2-19 | STU-03, STU-04: photo library, backgrounds                                     | todo   |

## Task notes

### P1-03 Images: T1, T2, T7, T10 (done 2026-12-30)

- Plan: a crop dialog that stores coordinates only, for logos (square) and event covers (16:9); the receipt permission test; a test against the real Cloudinary account that skips without keys.
- Tested with `media.spec.ts` and `payments.spec.ts`, and by hand in Arabic at 390 px.
- The organizer page banner keeps the whole image, so it has no crop.
- Left for the founder: the Cloudinary keys in `.env.local` (founder action 6), then `pnpm --filter @doulisha/web exec playwright test media-provider`.

### P1-04 Demo-data guard (done 2026-12-29)

The seed erased any database when `NEON_BRANCH` was missing, and production with `--force`. Both are refused now (`packages/db/src/seed/guard.ts`). Unit tests, plus the command run against refused settings.

### P1-01 CI green (done 2026-12-29)

`next typegen` loads `next.config.ts`, which checks secrets the job does not have: the typecheck step now sets `SKIP_ENV_VALIDATION`. Tested by running every CI step in a clean checkout without `.env.local`.

### P1-02 Offline payments (D1, done 2026-12-30)

- Plan: one switch (`ONLINE_PAYMENTS_ENABLED`, off, ignored in production) that removes the gateway from the server; checkout and the ticket page follow what the server allows. Waitlist offers and deposit balances only worked through online payment, so both get an offline path.
- Found on the way: an expired waitlist offer was released against whichever event was booked next, which could oversell that event. Fixed, with a test. Check for the founder in `founder-actions.md`.
- Found on the way: the ticket page asked deposit buyers to send the full price. Fixed.
- Tests: `offline-payment.int.test.ts` (offers, deposit then balance, gateway off); the `phase2.spec.ts` journey now pays by D17. Full end-to-end suite: 60 passed, 4 skipped (social sign-in needs keys), as before the change.

### P1-05 Errors and statistics (done 2026-12-30)

- New dependency: `@sentry/nextjs`, loaded only when its address is set. PostHog needs none (one HTTP call from the server).
- Tested by pointing the app at a receiver on this computer, causing a database-style error with planted names, phone and tokens, and running the booking journey: every funnel step arrived and none of the planted data did.

### P1-06 Messages to buyers (done 2026-12-30)

- Plan: a Resend sender without a new dependency, one notice per booking step, one daily job (the free Vercel plan allows no more), and a "Tell participants" button for changes, because the editor saves while typing.
- Tests: `messages.int.test.ts` (each message once, retry after a failure, hidden address, unreachable guests), `email.test.ts`, `announce.test.ts`, `jobs.test.ts`, and the browser journey `messages.spec.ts`.
- Not tested against Resend itself: it needs the founder's account (founder action 3).
- Until SMS works, guests who gave only a phone number hear nothing about a cancellation either: fixed in P1-09.

### P1-07 Share previews (F-06, done 2026-12-30)

- Plan: one helper for the preview of every public page, with an image for the site, organizers and invitations, which had none.
- Descriptions start with the date and city, so events without a text have one too. Link images stay under 280 KB, because WhatsApp drops heavier ones. An invitation shows its title only, never its date or place.
- The images named doulisha.tn, which is not bought yet: they now show the site's own address.
- Tests: `share-metadata.test.ts`, `share-preview.spec.ts`. The apps themselves can only be checked on the live address (founder action 5).

### P1-08 Sign-in methods that work (J1, done 2026-12-30)

- Plan: the server says which channels deliver codes; the forms offer only those. A password still works with a phone number or an e-mail.
- Today on the live site that leaves Google and Facebook. E-mail codes appear by themselves once Resend is set (founder action 3).
- Checked on a production build without providers.

### P1-09 Message to attendees and WhatsApp group (J4, COM-02, done 2026-12-30)

- Plan: one message to everyone who has a place, the last ones kept, five a day at most; a group link in the event form, shown on confirmed tickets only.
- While SMS does not work, most guests cannot be reached by us: after a message, a change or a cancellation, the organizer gets the list of those people with a WhatsApp button for each, the message already written.
- Found on the way: messages about a person the organizer added went to the organizer, whose account holds that booking. They now go to the contact typed for the person, or to nobody.
- Migration `0009_broadcasts.sql`, additive. To undo: `drop table broadcasts; alter table events drop column whatsapp_group_url;`.
- Tests: `messages.int.test.ts`, `events.test.ts` (accepted links), `messages.spec.ts`.

### P1-10 Check-in on iPhone and by name (J5, done 2026-12-30)

- Plan: keep the browser's own QR reader where it exists, and load a JavaScript one elsewhere; add the list of people with a search.
- New dependency: `jsqr` (no dependencies of its own), downloaded only when the camera starts on a browser without a reader. Safari on iPhone has none.
- The count of present and absent people follows other phones at the door every 20 seconds.
- Found on the way: two phones scanning the same ticket at the same moment both let it in. Only the first does now.
- Tests: `check-in.spec.ts` films a real QR code with a simulated camera, in a browser without its own reader; `messages.int.test.ts` scans one ticket three times at once. A real iPhone still has to be tried (founder action 5).

### P1-11 Waitlist offers (J6, done 2026-12-30)

- Plan: after anything that can free a place, tell the people now offered one; the message log of P1-06 keeps it to one message per offer, and the daily job retries failures.
- The organizer's waitlist shows who has an offer and until when, with a WhatsApp button for people we cannot reach.
- Tests: `messages.int.test.ts` (next person only, once, retry).

### P1-12 Remaining journey fixes (J2, J3, J7, done 2026-12-30)

- J3: a visitor without an account could book without any contact. A phone number or an e-mail is now required, on the screen and on the server. The e-mail field says that the ticket arrives there, where e-mail works.
- J2: a place from the catalog, with coordinates, is P1-20. J7 had nothing left to fix.
- The Arabic run of the main journey is `phase2.spec.ts` (ar), on desktop and mobile.

### P1-13 Home sections (F-07, done 2026-12-30)

- Plan: one function chooses the events of every section. "Tonight" and "This weekend" choose first, "Trending" shows the most booked of the rest; a section with fewer than 3 events is hidden, and its events move to "Trending".
- With only one or two events in all, they stay visible. With none, the page invites to create one.
- Tests: `home-sections.test.ts`.

### P1-14 Support address (F-08, done 2026-12-30)

- `NEXT_PUBLIC_SUPPORT_EMAIL` replaces the founder's own address on the legal pages. It stays as it is until the variable is set.

### P1-15 Terms and organizer agreement (F-09, done 2026-12-30)

- Plan: complete the terms (organizer duties on data, refunds, private events, law 2004-63), a short agreement on its own page, accepted before the first publication.
- The acceptance is kept per person and version (`organizer_agreements`), not on the organizer profile as the tech spec said: a free event can be published without a profile. Organizers who already published are asked at their next event.
- The Privacy page now names Cloudinary, Resend, Sentry and PostHog, so their keys can be set. The texts are still marked as drafts until a lawyer has read them (founder action 10).
- Migration `0010_organizer_agreements.sql`, additive. To undo: `drop table organizer_agreements;`.
- Tests: `messages.int.test.ts` (refused, accepted, asked once); every browser journey that publishes goes through it.

### P1-16 Feedback button (F-10, ORG-03, done 2026-12-30)

- Plan: a button on every organizer page (problem or idea, message, page kept without its query string), and a list for admins at `/admin/feedback` with "handled".
- 10 messages a day per person. Admins see the author's e-mail and phone to answer.
- Migration `0011_feedback.sql`, additive. To undo: `drop table feedback; drop type feedback_kind; drop type feedback_status;`.
- Tests: `wall-safety.int.test.ts`, `feedback.spec.ts`.

### P1-17 City names in Arabic (F-12, done 2026-12-30)

- Plan: a list of governorates and main towns in three languages in `packages/i18n/src/cities.ts`; the database keeps what the organizer typed.
- Shown in the reader's language on cards, event pages, tickets, PDF, share images, messages and organizer pages. A town we do not know stays as typed.
- A search or city filter in one language finds the others ("سوسة" finds "Sousse"), and the city picker lists each town once. The wizard and the account page suggest the names.
- Tests: `cities.test.ts`, `wall-safety.int.test.ts`, `feedback.spec.ts`.

### P1-18 Planner metadata (EVT-08, done 2026-12-30)

- Plan: one activity (from the Planner's question bank, cahier 3.4), one level and up to three moods per event, asked in the wizard's Details step.
- The activity is pre-filled from the template when there is no doubt (hike, concert, workshop, padel) and required to publish a public event. A hike's difficulty or a class's own level sets it, so it is not asked twice.
- Budget is not asked or stored: the Planner reads the lowest price.
- New dependency link: `@doulisha/validators` uses `@doulisha/templates`, where the lists live.
- Migration `0012_planner_metadata.sql`, additive; it fills the new columns of existing events. To undo: `alter table events drop column activity, drop column level, drop column moods;`.
- Tests: `planner.test.ts`, `publish.test.ts`, `wizard-form.test.ts`, `messages.int.test.ts` (publishing).

### P1-19 Places catalog (PLC-01, PLC-03, done 2026-12-30)

- Plan: import script in `packages/db/src/places`, one Overpass request per governorate, saved in one transaction; weekly GitHub Action; coverage report (ADR 0029).
- First import: 4,186 places in 24 governorates (`docs/places-coverage.md`). Strong: heritage, hotels, beaches. Weak: waterfalls, picnic sites, outdoor gyms, and no hiking route at all; the Planner needs organizers' trips there.
- The attribution shows with the first screen that uses the catalog (P1-20).
- Waiting for the founder: action 11b, to run it on production.
- Migration `0013_places.sql`, additive. To undo: `drop table place_imports, places; drop type place_status, place_category, osm_type;`.
- Tests: `osm.test.ts`, `places.int.test.ts` (rolled back), and two real imports, the second one with a restricted database role.

### P1-20 A catalog place for an event (EVT-02, PLC-03, J2, done 2026-12-30)

- Plan: the wizard's place field proposes catalog places while the organizer types; choosing one links the event to it, and the server copies its position. Typing something else goes back to a place of one's own.
- The event page and the ticket get a "Directions" link when the position is known. A position kept for participants shows on confirmed tickets only.
- "© OpenStreetMap contributors" shows under the suggestions, the chosen place and the directions.
- With a position, "near me" finds the event.
- Migration `0014_event_place.sql`, additive. To undo: `alter table events drop column place_id;`.
- Tests: `places.int.test.ts`, `places.spec.ts`.

### P1-21 Posters and stories (STU-01, done 2026-12-30)

- Plan: a studio page per event (`/organizer/events/<id>/studio`): three designs, two formats, three languages, every text editable, a live preview of the real file, then share or download.
- Drawn on the server from the event's photo and texts, with real Arabic type; stories keep clear of Instagram's buttons. Only people who manage the event can ask for one, because the words are free.
- Fixed on the way: the share images of events had lost the dark fade behind their text, which made it hard to read on busy photos.
- Tests: `studio.test.ts`, `studio.spec.ts`; the twelve French and Arabic variants were looked at.

### P1-22 Captions (STU-02, done 2026-12-30)

- Plan: a caption for Instagram, Facebook and WhatsApp in Arabic, French and English, made from the event's fields only, editable, with copy and WhatsApp buttons.
- The booking link carries the network, so bookings are traced (SHR-04). The description is used only in the language it was written in. "Only N places left" shows from ten places down.
- AI rewording comes with the AI gateway (AI-01, phase 2). Arabic wording to be read by a native speaker (founder action 11).
- Tests: `studio.test.ts`, `studio.spec.ts`.

### P1-23 WhatsApp alerts (WAP-02, done 2026-12-30)

- Plan: a client for the official Cloud API behind `WHATSAPP_ENABLED`; a number proved with a code; one switch per alert on the organizer's profile page; five approved templates in three languages; an evening job for the summary before a trip.
- Alerts reach the event's creator and the owner of its organizer profile, only with a proved number and the alert on. 40 a day at most each. A failed message never makes a booking fail.
- Without keys, development sends to `/dev/outbox`, and a live site shows nothing.
- Fixed on the way: `offline-payment.int.test.ts` failed at times because the daily job of another test file released its expired offer.
- Tests: `whatsapp.test.ts`, `whatsapp.int.test.ts`, `whatsapp.spec.ts`. Not tried against Meta: it needs founder actions 12 to 12c. Group messages, questions and answers (WAP-01, WAP-03) are phase 2.

### P1-24 Verification, moderation, featured trips (ACC-03, ADM-01, TRS-01, done 2026-12-30)

- Plan: a request button for organizers and three admin pages (organizers, reports, events), with counts of what waits on the back office's first page.
- Verification is done by phone: no identity papers are collected (question for the founder). A refusal needs a reason, which the organizer reads. Every decision keeps its author and date.
- Taking an event off the site hides it from lists, its page, bookings and its wall. Bookings and tickets stay valid and the organizer sees a notice. Everything an admin removes can be put back, except what its author deleted.
- Featured trips lead "Trending" on the home page, with a label. Reports about people are only marked as handled; there is no account suspension yet.
- The question bank named in ADM-01 belongs to the Planner (phase 2).
- Tests: `admin.int.test.ts`, `home-sections.test.ts`, `admin.spec.ts`.

### P1-25 Key figures (ADM-02, done 2026-12-30)

- Plan: one admin page with the pilot's four measurable goals (cahier 15.2) and a table of the last six months.
- An order is one booking, whatever its number of tickets; only confirmed ones count. "Booked on Doulisha" is the share participants made themselves, against bookings the organizer added.
- Not measured yet: organizers ready to pay (ask them), and the Planner's figures (phase 2). Numbers are too small for charts; the table is enough.
- Tests: `kpis.test.ts`, `admin.int.test.ts`, `admin.spec.ts`.

### P2-21 Travel Advisor (D13, ADR 0034, done 2026-12-31)

- Plan approved by the founder: a typed client, a monthly count of requests, the mapping in `activity-places.ts`, places without a position listed without a pin.
- Found in live answers: a `type` filter narrows a category (beaches, bowling, cinemas), so no label is compared; "nearby" gives a place its own position; places the service cannot locate all sit on one default spot, refused.
- 14 live requests: 9 to learn the answers, 5 through the app (restaurants of Tunis in French, one restaurant, one cinema in Arabic at 390 px).
- Tests: `travel-advisor.test.ts`, `tripadvisor.int.test.ts`, `activity-places.test.ts`, `discovery.spec.ts`. None calls the service.
- Left out: reviews, the place search of the event form, keeping such a place in a private trip.

### P2-20 Founder's test feedback (D12, done 2026-12-30)

- Causes: activities without kinds of their own fell back to their theme; the import skipped most indoor places; the wizard ignored the category; picking a place only set the region; the organizer space only checked that someone was signed in.
- One table for activity → places and category → activities, used by the Planner, the wizard and the server.
- Not verified: real calls to Google, which need the founder's keys. Without them the catalog and MapLibre answer.
- Photos of 17 activities come from Wikimedia Commons, with their author and licence (`public/images/CREDITS.md`). Bowling, camping, picnic, medina walk, kids, animals and wellness show their icon until a fitting photo is chosen: a picture of something else would mislead.
- Tests: `activity-places.test.ts`, `google-maps.test.ts`, `discovery.int.test.ts`, `discovery.spec.ts`.

### P2-16 Helpers at the door, past participants (PRT-06, done 2026-12-30)

- Plan: one table for helpers with a link per person and one right; one page for past participants, computed from the bookings; consent asked at checkout, because the law asks for it and nothing recorded it before.
- Nobody who booked before this version can be invited: they were never asked. The list says who agreed.
- The organizer agreement is unchanged; it already forbids mailing lists without consent. The new lines of the privacy page and terms are for the lawyer (founder action 10).
- Tests: `staff.int.test.ts` (rights, one person per link, end of access, cash), `past-people.int.test.ts` (one line per person, consent, one e-mail for two clicks, blocks), and the browser journeys `staff.spec.ts` and `past-people.spec.ts`.

### P2-15 Followers hear about new trips (SOC-01, done 2026-12-30)

- Plan: the daily job sends one e-mail per member with everything new; a row per member and trip keeps each told once; the choice goes in `notification_preferences`, which existed.
- E-mail only: an SMS costs the founder money for each follower. Members with a phone number alone see the trips in their feed.
- Only trips published in the last three days count, so turning e-mail on does not send old news.
- Tests: `follow-news.int.test.ts`, `email.test.ts`, `follow-news.spec.ts`.

### P2-14 Reviews (TRS-02, done 2026-12-30)

- Plan: one table; the right to write read from the check-in itself; the average per organizer, so a trip to come shows what people said of the earlier ones.
- Reviews of trips opened by a link only count, without naming the trip. Private trips have none.
- An admin cannot answer in the organizer's place. A review taken off by an admin cannot be written again.
- Tests: `reviews.int.test.ts`, `planner-rank.test.ts`, `reviews.spec.ts`.

### P2-13 Questions on WhatsApp (WAP-01, WAP-03, WAP-06, done 2026-12-30)

- Plan: a signed webhook, word lists in four languages, answers from the dashboard's own services, the model only for sentences the lists miss. No tool that writes: that is phase 3.
- With several trips the organizer taps one; when nothing is on the day asked, the answer says so.
- Tests: `whatsapp-question.test.ts` (W2, W6), `whatsapp-questions.int.test.ts` (W1, W3, W4, W6, W7), `whatsapp-webhook.test.ts`, `whatsapp-answer.test.ts`, `whatsapp.spec.ts` (signed calls).
- Not tested: a real message from Meta (founder action 12d); Tunisian words by a native speaker (11).

### P2-12 Favorites (DSC-06, done 2026-12-30)

- Plan: one table with a real reference to each kind, so a favorite disappears with what it points at; one button for the three pages; one list read from today's data.
- Your own plans are in "My plans"; the heart is for plans someone shared with you. Hearts are on pages, not on cards: a card is one link.
- Tests: `favorites.int.test.ts` (private trips, unshared plans, hidden places), `favorites.spec.ts` (a visitor signing in on the way).

### P2-11 Place pages (DSC-04, PLC-02, done 2026-12-30)

- Plan: a table of our own beside the imported one; one page that leaves out what is unknown; "around this" as a third kind of area in the Planner's answers, so links, steps and refinements work unchanged.
- A saved plan or a wish keeps the closest town instead of the place or trip, so it still means something when that one is gone.
- Photos: uploaded by admins through MED with the purpose `place`. The page asks for the author and says never to use photos from Google.
- `claimed` (a place run by its owner) is V1: the status exists, nothing sets it.
- Found and fixed on the way: distance filters used the exact position of trips whose address is given after booking; saving the organizer profile during an upload lost the new logo (T7).
- Tests: `place-page.int.test.ts`, `place-path.test.ts`, and the whole round (complete, read in another language, plan around, report, hide, restore) in `places.spec.ts`. By a person: the Arabic wording, and real photos.

### P2-10 Planner report and questions (REC-07, REC-03, done 2026-12-30)

- Plan: the steps are worked out from how the answers change (`plannerMoves`, a pure function), counted once per tab, and added to a daily total. The report reads our own database, so it works without PostHog.
- "Left there" is asked minus answered minus skipped, so someone still on the question counts as left until they answer.
- A search is kept with its intent, activity, town and number of trips; a town we do not know is dropped, because the address bar can hold anything. Refining is not a new search.
- Questions cannot be added or deleted, only changed or switched off: the search has to understand every value.
- Tests: `planner-funnel.test.ts`, `planner-report.int.test.ts`, and an admin's round trip in `planner.spec.ts`.

### P2-09 Planner first on the home page (DSC-02, done 2026-12-30)

- Plan: the eight tiles take the place of the category tiles, the search bar reads a sentence, and the sections follow the cahier's order. The rules of F-07 stay (no repeats, no short section).
- Found and fixed on the way: "near me" wrote the exact position in addresses, so in server logs. It is now rounded to a tenth of a degree there; the Planner still sends the exact one outside the address.
- Tests: `home.spec.ts`, in Arabic and French, desktop and mobile: tiles on the first screen, a sentence, a plain search, no exact position in any address.

### P2-08 AI gateway (AI-01, REC-02, STU-02, done 2026-12-30)

- Plan: one function that returns a checked value or nothing, two providers over HTTP, a log of costs, and each feature keeping its own way without AI (ADR 0032). New package `packages/ai`, no new library.
- Reasons shown on Planner results stay built from the data; rewording them with AI adds a wait and a cost to every search for little, so it is left out.
- Tests: `packages/ai` (both providers with recorded answers, limit, timeout, failures); `ai.int.test.ts` (invented town, past day, someone else's event, no key).
- Not verified: a real provider, for want of a key. With the three variables set, `ai.int.test.ts` also reads the 30 sentences of R2 with the real model.

### P2-07 A sentence instead of taps (REC-02, R2, done 2026-12-30)

- Plan: word lists for the Planner's own answers in `packages/templates/src/sentence.ts`, read in the browser. What is not recognized is left out and asked, never guessed; what was understood shows as answers the visitor can change.
- Towns are recognized first and taken out of the sentence, so "Hammam Lif" is not a hammam. An amount gives the widest budget choice that stays within it: 50 DT gives "under 30 DT".
- Not covered, on purpose: negations ("pas de plage"), and words with two meanings such as "المدينة" (the city or the medina). The AI of P2-08 can take these when there is a key.
- Tests: `sentence.test.ts`, 30 sentences in the three languages and Tunisian, dates, towns; `planner.spec.ts`. By a person: a Tunisian speaker reads the word lists (founder action 11).

### P2-06 Save, share, plan something similar (REC-06, J11, R7, done 2026-12-30)

- Plan: a plan keeps the answers and ids only, and is read again each time, so a price or a date is never out of date. A cancelled trip says so; a hidden one disappears.
- Private until its owner shares it; then anyone with the unguessable link, never indexed. "Around me" is not kept: it would mean another place for the reader. The title is made from the answers, in the reader's language, so there is no title to store.
- What needs an account waits in the tab (`sessionStorage`) while the visitor signs in, then finishes. A link cannot start it.
- "Notify me" is offered as "I'm interested", because the message itself is V1 and the page must not promise it.
- Tests: `planner.int.test.ts` (who can open a plan, position never kept, trip cancelled or hidden, one wish per member); J11 and R7 in `planner.spec.ts` with a second browser and the preview image. By a person: the preview in WhatsApp.

### P2-05 Join, or make it my trip (REC-06, INV-04, J9, J10, done 2026-12-30)

- Plan: joining is the existing booking; a private trip is the existing quick invitation, opened with places and a date in its address, so nothing is stored before the host decides.
- The plan uses the existing programme table (`itinerary_steps`) with a link to the catalog. The place and time of the invitation are the meeting point. Suggested date: the answer given, else next Saturday at 9:00; evenings at 20:00.
- `/host` pages now check the member themselves: a layout does not know the full address, so what the Planner had filled was lost at sign-in.
- Tests: `private-plan.int.test.ts`, `plan-stops.test.ts`, J9 and J10 in `planner.spec.ts` (desktop, mobile). By a person: the WhatsApp message on a phone, and the two minutes.

### P2-04 Map of the results (REC-04, done 2026-12-30)

- Plan: one component that receives numbered points; the library loaded only when a map is drawn; the cards complete without it.
- New dependency `maplibre-gl`: the repository had no map library (ADR 0031). Trips of one town share a pin. Trips outside what was asked are drawn without zooming the map out.
- Checked by eye with the real map in Arabic at 390 px and in French at 1280 px.
- Tests: `planner.spec.ts` with a blank style, so they do not depend on OpenFreeMap: a pin leads to its card; without the map the cards stay.

### P2-03 The flow at `/plan` (REC-01, J8, done 2026-12-30)

- Plan: one page; the answers in the address decide the step. Choices are links that change the address without asking the server, so a tap is immediate and Back, reload and a new tab work.
- The position stays in the tab's memory. After a reload it is read again only if the browser already allows it; a link shared with "around me" asks its reader.
- Tiles use the demo photos already in the repository. There is none for "With kids", which has an icon until a photo is chosen (founder action 11c).
- Not here yet: the sentence field (P2-07), the map (P2-04), saving and alerts (P2-06), the menu entry (P2-09).
- Tests: `question-bank.test.ts` (moving back, changing, skipping); `planner.spec.ts` on desktop and mobile: five taps in Arabic and French, R6, refinements, the position asked last and never in an address, no position.

### P2-02 Search and ranking (REC-04, REC-05, done 2026-12-30)

- Plan: the choice and the order as pure functions (`domain/planner-rank.ts`), one read for trips, one for places, one for what is close to the first choice.
- Each part of the score gives its reason, so a card only says what the database says. The budget and full trips are never relaxed.
- Distances are straight lines from the town (positions of the towns come from OpenStreetMap, in `packages/i18n`) or from the visitor's position, which is used for the search and not stored.
- A trip whose address is hidden until booking is placed at its town.
- The plan proposes no times: none of them would come from the data. Reviews join the score with P2-14.
- Tests: `planner-rank.test.ts`; `planner.int.test.ts` compares 50 sessions with the database (R3), under 2 s each (R1), and asks every intent far from everything (R4).

### P2-01 Question bank (REC-01, REC-03, done 2026-12-30)

- Plan: the answers as one schema shared by the address bar, links and the AI; the questions as data; the next question as a pure function.
- At most four questions after the intent, one per answer, the place always last. Changing an answer keeps the others; only an activity of another intent is asked again.
- Admins may change words, order, choices and intents, never the values, which the search has to understand. The editor comes with P2-10.
- Tests: `question-bank.test.ts` goes through every intent.
