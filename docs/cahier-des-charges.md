# Cahier des charges — Doulisha · v2.2 (B2C / B2B edition)

- **Date:** 29 December 2026 · **Replaces:** v2.1 of 8 October 2026 · **Owner:** Hedi Bouheli, founder
- **Live product:** doulisha.vercel.app
- **Source of truth:** this Markdown file is the text of `cahier-des-charges-v2.2.pdf`. Decisions taken after it are in `docs/decisions.md` and take precedence.

**Doulisha in one sentence**

- B2C: people plan their own trip or join one, guided by an AI Planner.
- B2B: organizers publish, sell and run their trips and events with Doulisha.
- One platform, two doors, one loop: organizers' trips are what travelers find and share.

## Contents

| #   | Section                                                   |
| --- | --------------------------------------------------------- |
| 0   | What changed in version 2.2                               |
| 1   | Product structure: B2C and B2B                            |
| 2   | Where to start: state and next steps                      |
| 3   | B2C core: the AI Planner (recommendation tool)            |
| 4   | Places catalog (OpenStreetMap)                            |
| 5   | B2B core: organizer platform, content studio and WhatsApp |
| 6   | Images and media (MED) — mandatory quality rules          |
| 7   | Context, vision and target customers                      |
| 8   | Benchmark                                                 |
| 9   | Actors and roles                                          |
| 10  | Trip and event model                                      |
| 11  | Functional requirements by group                          |
| 12  | Non-functional requirements                               |
| 13  | Technical architecture                                    |
| 14  | Business model and pricing                                |
| 15  | Roadmap, KPIs and risks                                   |
| 16  | Open questions and deliverables                           |

**Labels.** Each feature carries a **group** and a **priority**. Groups: **B2C** (travelers and participants), **B2B** (organizers, then places and providers), **Shared** (foundations both use).

| Priority | Meaning                                                                                        | When (target)         |
| -------- | ---------------------------------------------------------------------------------------------- | --------------------- |
| P        | Organizer pilot: what B2B needs to run real trips end to end, plus the places catalog          | January–February 2027 |
| MVP      | Public launch: B2C opens (join a trip, plan my own trip, AI Planner v1), Android app           | March–May 2027        |
| V1       | Growth: places and providers as paying customers, online payments, widget/API, personalization | June–December 2027    |
| V2       | Scale: multi-day AI itineraries, rewards, seated ticketing, Maghreb                            | 2028                  |

## 0. What changed in version 2.2

Version 2.1 (8 October 2026) turned the specification into an execution plan for an organizer preview. Since then the product vision has settled into **two groups**, B2C and B2B, and an **AI recommendation tool** has become the core of the consumer side. Version 2.2 reorganizes the whole specification around that structure.

| Topic             | v2.1 (8 Oct 2026)                                                      | v2.2 (29 Dec 2026)                                                                                                                                                |
| ----------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Structure         | One platform, organizers first; consumers "come through events"        | **Two groups**: B2C (plan or join a trip) and B2B (organizer platform), one shared foundation, one loop (section 1)                                               |
| Consumer core     | Discovery feed and search; AI assistant "later, when inventory exists" | **The AI Planner**: a guided, form-like recommendation flow that opens first on the site (section 3)                                                              |
| Places            | Provider marketplace in V1                                             | **Places catalog** imported from OpenStreetMap now (feeds private trips and the Planner); places and providers become a second B2B customer in V1 (sections 4, 6) |
| Organizer content | Simple poster generator idea                                           | **AI content studio** module (STU): posters, stories, captions, photo library (section 5)                                                                         |
| Private events    | Private invitations (birthdays, dinners)                               | Widened to **private trips**: anyone builds their own outing from the Planner and invites friends                                                                 |
| Wording           | "Book a trip"                                                          | "**Plan or join a trip**": covers both B2C flows and avoids sounding like a travel agency                                                                         |
| Organizer channel | Web dashboard only                                                     | **WhatsApp assistant** (WAP): organizers check trips, participants and payments, and act, from WhatsApp (section 5.2)                                             |
| Modules           | 19 modules                                                             | 23 modules grouped B2C / B2B / Shared: new REC (Planner), PLC (places catalog), STU (content studio), WAP (WhatsApp assistant) (section 11)                       |
| Roadmap           | Preview Oct–Nov 2026, decision gate early December                     | Organizer pilot Jan–Feb 2027, B2C public launch Mar–May 2027 (section 15)                                                                                         |
| Positioning       | "The tool behind the organizer's Instagram link"                       | Kept for B2B; B2C adds "tell us what you feel like doing, we build the plan"                                                                                      |

> **What did not change.** Organizers still come first: a Planner with nothing to recommend is worse than no Planner. Payments still start offline (D17, transfer, at the door) until the money-collection question is settled. The image-quality rules (MED) remain mandatory.

_The November 2026 preview planned in v2.1 is not documented here. Its results (organizers onboarded, events run, interviews) should be recorded in section 16.2 and used to confirm the pilot scope._

## 1. Product structure: B2C and B2B

Doulisha is **one platform with two doors**. Both doors use the same accounts, the same catalog of trips, events and places, the same payments and the same notifications. A person can be a traveler on Saturday and an organizer on Sunday.

|                | B2C — travelers and participants                                                                                               | B2B — organizers (then places and providers)                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Main feature   | **Plan or join a trip**: join an organizer's trip, or create a private trip, guided by the AI Planner, a shared link or search | **Organizer platform**: create, publish, promote, sell and run trips and events through Doulisha                          |
| Other features | Private trips and invitations, RSVP without account, tickets and QR, favorites, reviews, friends going, sharing                | Attendee management, payment-proof validation, check-in, exports, broadcast, AI content studio, organizer page, analytics |
| Who pays       | Free                                                                                                                           | Organizers (per event or Pro subscription); places and providers from V1                                                  |
| Front door     | doulisha.tn — the Planner opens first                                                                                          | doulisha.tn/organizers — "Doulisha for Organizers" space                                                                  |
| Success means  | People find something to do and actually go (join, create, share)                                                              | Organizers fill their trips with less work and come back for the next one                                                 |

### 1.1 The loop that connects them

**1. Organizers publish** (Trips and events in the B2B space, with AI posters) → **2. Travelers find** (Through the Planner, search, or the organizer's shared link) → **3. They join or plan** (Join a trip, or build a private trip around places) → **4. They share** (WhatsApp, Instagram: friends discover Doulisha) → **5. Organizers grow** (More bookings and visibility: they publish more)

Every B2C share brings new participants to organizers; every organizer trip enriches what B2C can recommend. This is a two-sided marketplace, and its classic risk (an empty side) is handled by launching B2B first and by giving B2C a feature that works on day one without organizers: **private trips built on the places catalog**.

### 1.2 The two B2C flows

|                | Join a trip                                                   | Plan my own trip                                                            |
| -------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------- |
| What it is     | The user joins a trip or event published by an organizer      | The user builds a private outing (places, time, friends) and invites people |
| Depends on     | B2B inventory, payments (offline proofs first)                | Places catalog, invitations; no money at first                              |
| Outcome        | Booking with ticket/QR, payment status                        | Private trip page, guest list, RSVP, WhatsApp link                          |
| Measured by    | Bookings per trip, share-to-booking rate                      | Private trips created, invitations sent, guests who RSVP                    |
| Available from | MVP (pilot participants already book through organizer links) | MVP (private invitations already live; trip planning added)                 |

### 1.3 Places and providers sit in B2B

Maisons d'hôtes, campsites, venues, guides, transport and gear rental publish offers and pay for visibility, exactly like organizers. They are the second B2B customer, from V1. Before that, places exist in the catalog as public OpenStreetMap data that Doulisha enriches; an owner can later **claim** their place and turn it into a managed listing.

## 2. Where to start: state and next steps

### 2.1 Carried over from v2.1

The v2.1 fix list and journeys stay valid. Their status must be checked by the team: the column below is to be filled in, not assumed.

| ID        | Item (v2.1)                                                                              | Status on 29 Dec 2026 |
| --------- | ---------------------------------------------------------------------------------------- | --------------------- |
| F-01      | Images pixelated: implement MED with Cloudinary (section 6)                              | to confirm            |
| F-02      | Demo events shown as real                                                                | to confirm            |
| F-03      | Seven organizer journeys J1–J7 tested on Android and iPhone                              | to confirm            |
| F-04      | Sentry and PostHog                                                                       | to confirm            |
| F-05      | Transactional e-mails (domain, SPF/DKIM)                                                 | to confirm            |
| F-06      | Share previews (Open Graph) on WhatsApp, Instagram, Facebook                             | to confirm            |
| F-07–F-13 | Empty sections, domain, Terms, feedback button, /providers, AR details, server rendering | to confirm            |

### 2.2 Journeys that define "ready"

B2B pilot (P) is ready when J1–J7 pass. The B2C launch (MVP) adds J8–J11. All on a mid-range Android phone and an iPhone, in French and Arabic, over 4G.

| #     | Group | Journey                                                                                                                          | Passes when                                                                                                                                      |
| ----- | ----- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| J1–J7 | B2B   | Organizer sign-up, create and publish, participant books from link, manage attendees, check-in, cancellation, private invitation | As defined in v2.1 section 1.3                                                                                                                   |
| J8    | B2C   | Planner to a result                                                                                                              | A first-time visitor answers ≤ 5 questions and sees relevant results on a map in under 60 seconds, without an account                            |
| J9    | B2C   | Planner to joining a trip                                                                                                        | From a Planner result, the visitor books an organizer's trip (offline payment) and receives the ticket                                           |
| J10   | B2C   | Planner to a private trip                                                                                                        | From a Planner result, the visitor creates a private trip pre-filled with the place and time, and sends a WhatsApp invitation in under 2 minutes |
| J11   | B2C   | Shared plan link                                                                                                                 | A friend opens a shared plan link, sees the same plan, can RSVP or start their own Planner session from it                                       |

### 2.3 Order of work

| Step               | Content                                                                                               | Exit criterion                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1. Close v2.1      | Finish any open F-items; MED tests T1–T10 pass                                                        | J1–J7 pass                                                   |
| 2. Places catalog  | Run the OpenStreetMap import for Tunisia, measure coverage per category, store in PostGIS (section 4) | Coverage report; catalog searchable by category and distance |
| 3. Organizer pilot | 10–15 organizers run real trips; AI posters and captions (STU-01/02)                                  | Pilot criteria of 15.2                                       |
| 4. Planner v1      | Question bank, intent parser, ranking, results map, refinements, outcomes (section 3)                 | J8–J11 pass; Planner tests 3.8                               |
| 5. Public launch   | B2C opens on web and Android                                                                          | Launch KPIs of 15.2                                          |

## 3. B2C core: the AI Planner (recommendation tool)

> **Principle.** The Planner is not a chatbot. It is a short guided form that feels like a conversation: one question at a time, answered by tapping, adapted to previous answers, ending on real results on a map. Typing a free sentence is always possible, and the AI turns it into the same answers. Research on AI interfaces (Nielsen Norman Group, 2026) found tappable follow-ups faster and easier than text-only replies, and guided-selling quizzes (Sephora, Warby Parker) show the same pattern converts well.

### 3.1 Entry points

| Entry               | Behaviour                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Home page (default) | The Planner is the first thing a visitor sees on doulisha.tn                                                                        |
| Shared plan link    | doulisha.tn/plan/<id> opens a friend's plan; "Plan something similar" starts the Planner pre-filled                                 |
| Pre-filled link     | doulisha.tn/plan?do=hiking&when=weekend — for campaigns, organizers' posts and partners                                             |
| Event or place page | "Plan around this": starts the Planner with that trip or place as an anchor                                                         |
| Search bar          | A typed sentence ("a cheap hike near Tunis on Saturday with friends") is parsed into answers; the Planner asks only what is missing |

### 3.2 The flow

**1. Intent** (What do you feel like doing? Picture tiles or a sentence) → **2. Refine** (Adaptive sub-questions, 2–4 max, skippable) → **3. Where** (Use my location or pick a city, only now) → **4. Results** (Map + cards: trips to join, places, a ready plan) → **5. Refine more** (One-tap chips: closer, easier, free...) → **6. Act** (Join, create a private trip, save, share)

#### Step 1 — Intent

Eight large picture tiles: **Sport, Nature, Food, Culture, Relax, Night out, With kids, Surprise me**, plus a text field "or describe it in your words". The screen states in one line what the Planner can do (trips to join, places to go, plans to share).

#### Step 2 — Refine (adaptive)

The next questions depend on the answers. They come from a question bank (3.4), not from free AI generation, so they are fast, translated and testable. Rules:

- At most **5 questions in total** before results; stop as soon as results can be useful.
- Every question is answered by tapping: tiles, chips, a slider (budget, distance) or a date chip (today, tomorrow, this weekend, pick a date).
- Every question has **Skip**; previous answers stay visible at the top as chips that can be tapped to change.
- Back and Start over are always available; progress shown as dots, not a percentage.
- Ask in the user's terms ("How active?" → Easy / Moderate / Challenging), never in data terms (tags, categories).

#### Step 3 — Where

Location is asked only when results need it: **Use my location** (one tap, browser permission) or a city picker, plus a radius chip (walking, 15 km, 50 km, anywhere in Tunisia). Location is never required to start.

#### Step 4 — Results

Results appear on a **map with cards** (not as chat text), in three blocks, shown only when non-empty:

| Block         | Content                                                                                        | Source                       |
| ------------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| Trips to join | Organizers' trips and events matching intent, date and area, with places left and price        | Doulisha events (B2B)        |
| Places to go  | Parks, trails, beaches, outdoor gyms, maisons d'hôtes... with distance and practical info      | Places catalog (section 4)   |
| A ready plan  | One suggested combination: e.g. sunrise hike at a trail + breakfast spot + viewpoint; editable | Assembled from the two above |

Each card shows **why** it was chosen in one line ("12 min away · free · beginner-friendly · 6 places left"). One **"make it better"** suggestion is added when relevant (a viewpoint on the way back, a weather note, a group run next Saturday).

#### Step 5 — Refine more

One-tap chips re-rank without new questions: **Closer, Easier, Cheaper / Free, More scenic, Indoor (bad weather), Family-friendly, Another day**.

#### Step 6 — Act

| Action          | Result                                                                                       | Group link            |
| --------------- | -------------------------------------------------------------------------------------------- | --------------------- |
| Join this trip  | Booking flow of the organizer's trip (offline payment, ticket, QR)                           | B2C → B2B revenue     |
| Make it my trip | Creates a private trip pre-filled with place, date and plan; invite friends by WhatsApp link | B2C growth            |
| Save            | Stores the plan (account asked only now, magic link)                                         | B2C retention         |
| Share the plan  | Public plan link with preview image; friends can RSVP or plan their own                      | B2C growth            |
| Notify me       | When no trip matches: alert when an organizer publishes one                                  | Demand signal for B2B |

### 3.3 What the AI does — and does not do

| Task                       | How                                                                                                       | Guardrail                                                                                 |
| -------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Understand a free sentence | LLM converts text into a structured intent (JSON: activity, sub-activity, when, who, budget, level, area) | Output validated against the schema; unknown values ignored                               |
| Choose the next question   | Question bank decision tree; AI only breaks ties when several questions are possible                      | Max 5 questions; deterministic for the same answers                                       |
| Rank results               | Scoring (3.5) on catalog and events retrieved from the database                                           | Only retrieved items can be shown                                                         |
| Explain and combine        | LLM writes the one-line reasons and the ready-plan text in AR / FR / EN                                   | **Never invents a place, price, time or availability**; every fact comes from data fields |
| Empty results              | Widen radius or dates automatically, then offer "Make it my trip" or "Notify me"                          | Never an empty page                                                                       |

### 3.4 Question bank and intent map (excerpt)

The question bank is data, editable by admins without code, like event templates. Each answer maps to Doulisha categories and OpenStreetMap tags.

| Intent    | Sub-options (examples)                                                | Doulisha events                   | Places (OSM tags)                                                                                                               |
| --------- | --------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Sport     | Running, Hiking, Outdoor workout, Cycling, Padel / football, Swimming | Sport classes, runs, hiking trips | leisure=fitness_station, leisure=pitch, route=hiking, leisure=sports_centre                                                     |
| Nature    | Hike, Beach, Forest walk, Camping, Waterfall, Viewpoint               | Outdoor trips                     | natural=beach, natural=wood / landuse=forest, tourism=camp_site, waterway=waterfall, tourism=viewpoint, boundary=protected_area |
| Food      | Cooking class, Street food tour, Brunch spot, Picnic                  | Workshops                         | tourism=picnic_site, amenity=restaurant (V1)                                                                                    |
| Culture   | Museum, Medina walk, Archaeological site, Workshop                    | Culture events                    | tourism=museum, historic=archaeological_site, tourism=attraction                                                                |
| Relax     | Spa / hammam, Quiet beach, Maison d'hôte weekend                      | Wellness events                   | amenity=public_bath, tourism=guest_house                                                                                        |
| With kids | Park, Animals, Easy outdoor, Workshop                                 | Family events                     | leisure=park, leisure=playground, tourism=zoo                                                                                   |

_Common follow-up questions: When (today, tomorrow, weekend, date) · With whom (solo, couple, friends, family with kids) · How active (easy, moderate, challenging) · Budget (free, under 30 DT, under 100 DT, any) · Getting there (walking, car, public transport, organizer transport)._

### 3.5 Ranking

Score = intent match + date fit + distance + quality + availability, with diversity so the list does not show five similar items. Quality uses verification, reviews from attendees and data completeness. Organizers' trips that match are shown first in their block; any paid promotion (V1) is labelled "Sponsored".

### 3.6 Privacy and accounts

- No account needed to use the Planner; an account (phone OTP or magic link) is asked only to join, save or create.
- Precise location is used for the session only and not stored unless the user saves a plan.
- Answers are stored anonymously for analytics (which questions lose people, which intents have no supply).

### 3.7 Analytics

Funnel per step: Planner opened → intent chosen → each question answered or skipped → results shown → refinement used → action (join, create, save, share). The "no supply" report (intents and areas with no matching trips) is shared with B2B growth: it tells which organizers to recruit.

### 3.8 Acceptance tests

| #   | Test                  | Pass condition                                                                                                                    |
| --- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| R1  | First visit, tap-only | Results in ≤ 5 questions and < 60 s; results load < 2 s after the last answer                                                     |
| R2  | Free sentence         | "cheap hike near Tunis saturday with friends" pre-fills intent, sub-activity, date, who and budget; asks only for what is missing |
| R3  | Grounding             | On 50 test sessions, zero places, prices or times that are not in the database                                                    |
| R4  | Empty case            | An intent with no supply still shows places or a widened result, plus Make it my trip / Notify me                                 |
| R5  | Languages             | Whole flow in AR (RTL), FR, EN; explanations in the chosen language                                                               |
| R6  | Back and edit         | Changing an earlier answer updates later questions and results without losing other answers                                       |
| R7  | Share                 | A shared plan link shows the same plan on another phone with a correct WhatsApp preview                                           |

### 3.9 Phasing

| Version    | Content                                                                                          | Prio |
| ---------- | ------------------------------------------------------------------------------------------------ | ---- |
| Planner v1 | Question bank, intent parsing, ranking, map results, refinements, join / make it my trip / share | MVP  |
| Planner v2 | Personalization from history, favorites and friends; weather-aware; Notify me alerts             | V1   |
| Planner v3 | Multi-day itineraries with stays and transport; group planning with votes                        | V2   |

## 4. Places catalog (OpenStreetMap)

Private trips and the Planner need places from day one, before places sign up as customers. Doulisha builds its own catalog of Tunisian places from **OpenStreetMap**, which is free, allows commercial use and allows storing and enriching the data (Open Database License: attribution "© OpenStreetMap contributors" required; improvements to the shared data stay open).

### 4.1 Import

- Source: Overpass API queries for Tunisia, or the Geofabrik Tunisia extract; refreshed weekly by a scheduled job.
- **Never query the public Overpass servers live from the app**: they are rate-limited and can refuse or time out. The app reads only Doulisha's database.
- Stored in PostgreSQL + PostGIS: table Place with OSM id, category, names (ar, fr, en), geometry (point or area centre), tags, and Doulisha enrichment fields.
- First task: run the import and publish a coverage report per category and governorate before designing around any category.

### 4.2 Categories in scope

| Category                  | OSM tags                                                                                                             | Expected coverage                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Nature                    | natural=beach, natural=wood, landuse=forest, waterway=waterfall, natural=spring, natural=cave_entrance, natural=peak | Good for named sites; verify         |
| Outdoor and camping       | tourism=camp_site, tourism=picnic_site, tourism=viewpoint, route=hiking                                              | Uneven                               |
| Parks and protected areas | leisure=park, leisure=nature_reserve, boundary=protected_area / national_park                                        | Good for major parks                 |
| Sport                     | leisure=fitness_station, leisure=pitch, leisure=sports_centre                                                        | Likely sparse                        |
| Stays                     | tourism=guest_house, tourism=hotel, tourism=hostel, tourism=chalet                                                   | Hotels good; maisons d'hôtes partial |
| Culture                   | tourism=museum, historic=*, tourism=attraction                                                                       | Good in cities and major sites       |

### 4.3 Enrichment and quality

| Field          | Filled by                                                                           |
| -------------- | ----------------------------------------------------------------------------------- |
| Photos         | Doulisha team, organizers, place owners (through MED); never copied from Google     |
| Practical info | Access, parking, best season, difficulty, shade, family-friendly, entrance fee      |
| Status         | Imported / verified by Doulisha / claimed by owner / hidden (closed, wrong, unsafe) |
| Reports        | Users report a wrong or closed place; admins review                                 |

### 4.4 Claim a place (bridge to B2B)

An owner (maison d'hôte, campsite, venue) claims their place, proves ownership and completes it: photos, prices, contact, availability. A claimed place becomes a listing that can later pay for visibility and bookings (PRV module, V1). Hotels and businesses not in OSM can be added by their owners directly.

### 4.5 Optional: Google Places for display

For hotels and businesses, Google Places can show live photos, ratings and hours at display time. Google's terms do not allow building a database from its content (only place IDs may be stored), so it is an optional display layer, never the catalog. Cost is per call after monthly free usage; decide in V1.

## 5. B2B core: organizer platform, content studio and WhatsApp

The B2B main feature is unchanged from v2.1: organizers create, publish, sell and run trips and events through Doulisha, keeping Instagram and WhatsApp for discovery. v2.2 adds the **AI content studio** as the main reason to choose Doulisha and to upgrade to Pro.

| Organizer need   | Doulisha answer                                                                              | Module             | Prio |
| ---------------- | -------------------------------------------------------------------------------------------- | ------------------ | ---- |
| Publish fast     | Templates (hike, workshop, generic, private), drafts, duplicate                              | EVT                | P    |
| Promote          | AI poster, story and captions from the event data; organizer link page for the Instagram bio | STU, SHR           | P    |
| Collect          | Bookings, deposits and balances, D17 / transfer proofs validated in one tap, pay at the door | TKT, PAY, PRT      | P    |
| Run the day      | Meeting points, QR check-in, exports, broadcast                                              | LOG, TKT, PRT, COM | P    |
| Stay in WhatsApp | Ask about trips, participants and payments, validate proofs and send reminders from WhatsApp | WAP                | MVP  |
| Grow             | Visibility in the Planner, reviews, followers, analytics, re-invite past attendees           | REC, TRS, ORG      | MVP  |

### 5.1 AI content studio (STU)

| ID     | Feature          | Description                                                                                                                                                                                      | Prio |
| ------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| STU-01 | Poster and story | Generate a 1080×1080 post and a 1080×1920 story from the event data (title, date, place, price, cover) with designed templates; editable text; Arabic set as real text, never inside an AI image | P    |
| STU-02 | Captions         | Instagram / Facebook / WhatsApp captions in AR, FR and EN, with hashtags and the booking link                                                                                                    | P    |
| STU-03 | AI backgrounds   | Generated or enhanced background images behind template text; background removal for organizer photos                                                                                            | MVP  |
| STU-04 | Photo library    | Organizer's photos sorted by event, best-shot picks, reuse across posts; all through MED quality rules                                                                                           | MVP  |
| STU-05 | Brand kit        | Organizer colours, logo, fonts applied to every generated visual                                                                                                                                 | V1   |
| STU-06 | Post-event recap | Recap post and thank-you message from check-in data and photos                                                                                                                                   | V1   |

_Lesson from tests: AI image models render Arabic text poorly. Text is always typeset by Doulisha over the image._

### 5.2 WhatsApp assistant for organizers (WAP)

> **Principle.** Organizers already run their trips in WhatsApp. The WhatsApp assistant brings Doulisha into that habit: after creating a trip, the organizer can see everything about it (participants, payments, pick-up lists) and act on it by chatting with Doulisha's official WhatsApp number. The web dashboard stays the full tool; WhatsApp is the quick one.

#### How it works

It is an **agentic** assistant: the AI understands the organizer's message, calls Doulisha's own API through a fixed set of tools, and answers from the results. It does not search documents (trips and payments are structured data); retrieval over help articles is used only for "how do I..." questions.

```
Organizer (WhatsApp)  ->  WhatsApp Cloud API  ->  Doulisha webhook
  -> identify organizer by verified phone number
  -> LLM picks a tool: get_trip_summary | list_participants | list_unpaid |
     get_pickup_list | read_payment_proof | validate_payment | add_participant |
     send_reminder | broadcast | close_registrations
  -> write actions wait for a Confirm button tap
  -> short answer + buttons back to the organizer; every action logged
```

| ID     | Feature                 | Description                                                                                                                                     | Prio |
| ------ | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| WAP-01 | Link the number         | Organizer links a WhatsApp number to their account (OTP); co-organizers link theirs with their role                                             | MVP  |
| WAP-02 | Notifications           | Opt-in alerts: new booking, proof uploaded, trip full, cancellation, evening summary before the trip                                            | P    |
| WAP-03 | Ask about trips         | "How many confirmed for Saturday?", "Who hasn't paid the balance?", "Pick-up list at Bab Saadoun": short answers with buttons and list messages | MVP  |
| WAP-04 | Forward a payment proof | Organizer forwards a D17 or transfer screenshot; the AI reads amount, name and reference, matches the booking and asks to confirm               | V1   |
| WAP-05 | Actions                 | Validate a payment, add a participant, remind unpaid participants, broadcast a message, close registrations — each after a Confirm tap          | V1   |
| WAP-06 | Help                    | Answers on how to use Doulisha from help articles, with a link to the right dashboard page                                                      | MVP  |
| WAP-07 | Voice notes             | Voice messages transcribed and handled like text                                                                                                | V1   |
| WAP-08 | Participant side        | Booking status, ticket, reminders and RSVP for participants, kept narrow                                                                        | V2   |

#### Rules

- **Official channel only.** WhatsApp Business Platform (Cloud API) or a Meta partner built on it, with a verified Meta business account and approved message templates. Unofficial gateways are forbidden (the number can be banned).
- **Doulisha-only scope.** Meta has banned general-purpose AI chatbots on the Business API since 15 January 2026; business-specific bots for support, bookings and notifications remain allowed. The assistant answers only about the organizer's Doulisha account and politely declines anything else.
- **Access.** A message is accepted only from a verified, linked number; the assistant sees only that organizer's trips, with co-organizer roles applied.
- **Confirm before acting.** Every write action shows a summary and a Confirm / Cancel button; nothing changes without the tap. Every action is logged (who, what, when, from WhatsApp).
- **Grounding.** Numbers, names and amounts come only from tool results, never from the model.
- **Privacy.** Participants' data is shown only to their trip's organizers; no participant phone list is sent in bulk; data handling follows law 2004-63.
- **Language.** Arabic, French, English and **Tunisian Darija in Arabic or Latin letters** ("chkoun ma khallasch?"); test sets must include Darija before launch.
- **Cost control.** Since 1 October 2026 Meta charges per delivered message, including service replies after 1,000 free per month per number, and utility templates inside the 24-hour window. Replies are short and grouped; alerts are opt-in; the feature belongs to Organizer Pro; Tunisia rates checked before pricing.

#### Acceptance tests

| #   | Test                  | Pass condition                                                                                                             |
| --- | --------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| W1  | Unknown number        | A message from an unlinked number gets only a link to sign up; no data shown                                               |
| W2  | Trip summary          | "chhal confirmé samedi?" returns the correct confirmed / paid / pending counts for the right trip                          |
| W3  | Unpaid list           | Matches the dashboard exactly                                                                                              |
| W4  | Confirm rule          | No write action happens without the Confirm tap; Cancel leaves data unchanged                                              |
| W5  | Proof forwarding (V1) | On 30 real D17 screenshots, the amount and booking are matched correctly or the assistant asks; never a wrong silent match |
| W6  | Out of scope          | A general question ("write me a poem") is declined in one line                                                             |
| W7  | Isolation             | Organizer A can never get data about organizer B's trips, whatever the wording                                             |

## 6. Images and media (MED) — mandatory quality rules

Unchanged from v2.1 and still mandatory; summarized here. Provider: **Cloudinary** (fallback ImageKit), signed direct uploads, keys in environment variables set by the founder, separate dev and prod folders.

```
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=...   # public
NEXT_PUBLIC_CLOUDINARY_API_KEY=...      # public, signed upload widget
CLOUDINARY_API_SECRET=...               # SERVER ONLY, never NEXT_PUBLIC_
CLOUDINARY_UPLOAD_FOLDER=doulisha/prod
```

| Rule                        | Requirement                                                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Q1 Original untouched       | No client-side compression, resize or re-encoding before upload; no incoming transformation; stored size equals source |
| Q2 Crop without re-encoding | Crop stored as coordinates and applied at delivery                                                                     |
| Q3 Right size per slot      | Width = CSS width × device pixel ratio (≥ 2×); never reuse a thumbnail in a larger slot; never upscale                 |
| Q4 Quality level            | Covers q_auto:best or 90; thumbnails at least q_auto:good; text-heavy posters without chroma subsampling or PNG        |
| Q5 One optimizer only       | Cloudinary images never pass through the Next.js image optimizer (/_next/image?q=75)                                   |
| Q6 Responsive sources       | srcset 320–2560 capped at original width, correct sizes attribute                                                      |
| Q7 Formats                  | f_auto (AVIF/WebP, JPEG fallback); HEIC accepted                                                                       |
| Q8 Input limits             | JPEG, PNG, WebP, HEIC, max 15 MB; warn below 1,200 px for covers                                                       |
| Q9 Orientation and privacy  | Auto-rotate; strip GPS from delivered files; payment proofs in a private folder                                        |
| Q10 Share visuals           | Posters, stories and Open Graph images built from originals (applies to STU)                                           |

Acceptance tests T1–T10 of v2.1 (checksum identical on download, natural width ≥ 2× rendered width, no /_next/image request for Cloudinary images, sharp WhatsApp preview, private proofs inaccessible to others) must pass before every release.

## 7. Context, vision and target customers

Doulisha's vision: the place where people in Tunisia decide what to do, plan it with friends or join a group, and where the organizers, places and providers who make it happen find their customers. The order stays **supply first**: organizers and places create what travelers can find.

### 7.1 Problem

| Side                 | Today                                                                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Travelers            | Plans are scattered across Instagram stories, Facebook pages and WhatsApp groups; no single place to ask "what can we do this weekend, with whom, for my budget?" |
| Organizers           | Registrations, D17 screenshots, deposits and lists managed by hand; hours spent on posters and captions; marketing alone                                          |
| Places and providers | Maisons d'hôtes, venues and guides depend on word of mouth and are invisible when people decide                                                                   |

### 7.2 Target customers

| Segment                                                                                               | Group | Fit          | Why                                                                     |
| ----------------------------------------------------------------------------------------------------- | ----- | ------------ | ----------------------------------------------------------------------- |
| Mid-size recurring organizers (20–200 people): outdoor clubs, guides, trainers, coaches, associations | B2B   | Primary      | Real operational pain; too small for Teskerti's managed service         |
| Young adults planning outings with friends (18–35), Greater Tunis, Sousse, Sfax first                 | B2C   | Primary      | Decide in groups, share on WhatsApp; respond to private trips and plans |
| Participants of organizers' trips                                                                     | B2C   | Primary      | Arrive through organizers' links; first B2C users                       |
| Places: maisons d'hôtes, campsites, venues                                                            | B2B   | Second (V1)  | Need visibility and bookings; enrich plans                              |
| Providers: guides, transport, gear, caterers                                                          | B2B   | Second (V1)  | Bookable inside trips and plans                                         |
| Large promoters (concerts, festivals)                                                                 | —     | Not targeted | Served by Teskerti (online and physical counters)                       |

### 7.3 Event and trip universe

| Category                         | Examples                                               | Model                     | Phase |
| -------------------------------- | ------------------------------------------------------ | ------------------------- | ----- |
| Outdoor and trips                | Hiking, camping, cycling, beach days, excursions       | Group trip / private trip | P     |
| Learning and workshops           | Cooking, pottery, photography, dance                   | Ticketed                  | P     |
| Sport                            | Running groups, yoga, surf, climbing, outdoor workouts | Ticketed / private trip   | P     |
| Private celebrations and outings | Birthdays, dinners, weekends with friends              | Private trip              | MVP   |
| Entertainment                    | Small parties, stand-up, exhibitions                   | Ticketed                  | MVP   |
| Venues and stays                 | Padel, football, maisons d'hôtes, camps                | Slot booking / listing    | V1    |
| Corporate, kids, weddings        | Team building, kids' parties                           | Private or trip on quote  | V2    |

Platforms: responsive web app first, Android (Expo) at MVP, iOS in V1. Languages: Arabic (RTL), French, English.

## 8. Benchmark

### 8.1 B2B — local competitors (verified October 2026)

|                  | Teskerti                                                                                     | IJA / IJA PRO                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| What it is       | Online ticketing, founded 2014; big shows and festivals; physical counters in about 8 cities | Outings app for venues (restaurants, fields, hammams) and events; IJA PRO for establishments; founded 2020 |
| Organizer side   | Managed service, no public sign-up                                                           | Venue-centric reservation automation (Messenger)                                                           |
| Gap for Doulisha | No self-service, trips, deposits, D17 proofs, private events or Arabic                       | Rated 3.4★ (307 reviews); weak organizer tooling and trip features                                         |

### 8.2 B2C — recommendation and planning references

| Product                         | What to borrow                                                                                     | What to avoid                                        |
| ------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Mindtrip                        | Short persona quiz, then results with maps and visuals; start from a photo or link                 | Long open chat as the main path                      |
| Booking.com AI Trip Planner     | The conversation changes the real result list; deep links to details                               | Results only inside chat bubbles                     |
| Airbnb (fall 2026)              | Natural-language search across stays, experiences and services; neighbourhood overviews on the map | US-first features with no local depth                |
| Sephora, Warby Parker quizzes   | Picture answers, Skip, one clear recommendation at the end                                         | Too many questions                                   |
| Spotify, Apple Music onboarding | A few visual picks to avoid an empty first experience                                              | Unexplained recommendations                          |
| AllTrails Peak                  | One-tap refinements: shorter, less elevation, more scenic                                          | Suggestions that silently add distance or difficulty |

_Facebook Events, WhatsApp and Instagram remain the main alternatives on both sides: Doulisha plugs into them through links and sharing rather than replacing them._

## 9. Actors and roles

| Role                   | Group  | Main goals                                                                     | Phase |
| ---------------------- | ------ | ------------------------------------------------------------------------------ | ----- |
| Visitor                | B2C    | Use the Planner, browse trips and places, share                                | MVP   |
| Guest                  | B2C    | Open an invitation or plan link, RSVP without account                          | P     |
| Traveler / participant | B2C    | Join trips, create private trips, save plans, review                           | P     |
| Host                   | B2C    | Create a private trip, invite, track RSVPs                                     | P     |
| Organizer              | B2B    | Publish trips, manage attendees and payments, check-in, content studio         | P     |
| Co-organizer / staff   | B2B    | Check-in, manage lists (limited rights)                                        | MVP   |
| Place owner            | B2B    | Claim and manage a place listing                                               | V1    |
| Provider               | B2B    | Offer services, packages, availability                                         | V1    |
| Admin                  | Shared | Verify organizers and places, moderate, edit templates and question bank, KPIs | P     |

## 10. Trip and event model

One engine, admin-managed templates. v2.2 renames model C from "private event" to **private trip**: it can now start from the Planner with places and a plan attached.

| Model             | Created by      | What it is                                                          | Money                                         | Phase   |
| ----------------- | --------------- | ------------------------------------------------------------------- | --------------------------------------------- | ------- |
| A. Ticketed event | Organizer (B2B) | Places or tickets, public listing                                   | Paid to organizer (proof or at door), or free | P       |
| B. Group trip     | Organizer (B2B) | A + itinerary and meeting points                                    | Deposit + balance                             | P       |
| C. Private trip   | Anyone (B2C)    | A private outing with places, plan and invited guests; never listed | None at first; cost split in V1               | P / MVP |
| D. Slot booking   | Venue (B2B)     | Resources and time slots                                            | Customer pays venue                           | V1      |

| Flow               | States                                                                                                |
| ------------------ | ----------------------------------------------------------------------------------------------------- |
| Public trip (A, B) | Draft → Published → Full (waitlist) → Closed → Ongoing → Completed (reviews) · or Cancelled           |
| Booking            | Requested → Pending payment → Deposit paid → Paid → Checked in · or Cancelled → Refunded · or No-show |
| Private trip (C)   | Draft (from Planner or blank) → Invitations sent → Happening → Completed (album) · or Cancelled       |
| RSVP               | Invited → Seen → Going / Maybe / Not going; +1; reminder to Maybe at D-3                              |
| Plan (Planner)     | Session → Results → Saved / Shared / Converted (joined a trip or became a private trip)               |

## 11. Functional requirements by group

23 modules. IDs from v2.1 are kept; REC, PLC, STU and WAP are new.

| Group  | Modules                                                                                                                                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B2C    | REC Planner · DSC Discovery and search · INV Private trips and invitations · SOC Social · GAM Gamification                                                                                                                 |
| B2B    | EVT Trip and event creation · PRT Attendee management · LOG Logistics · ORG Organizer tools and subscription · STU AI content studio · WAP WhatsApp assistant · PRV Places and providers · SLT Venues and slot booking     |
| Shared | ACC Accounts · TKT Tickets and registration · PAY Booking and payments · COM Notifications · SHR Sharing and integration · TRS Trust and safety · MED Images · PLC Places catalog · ADM Administration · AI Smart features |

## B2C modules

### 11.1 Planner (REC) — new

| ID     | Feature               | Description                                                                  | Prio |
| ------ | --------------------- | ---------------------------------------------------------------------------- | ---- |
| REC-01 | Guided flow           | Intent tiles, adaptive questions (≤ 5), skip, back, answer chips (section 3) | MVP  |
| REC-02 | Free-text intent      | Sentence → structured intent with schema validation                          | MVP  |
| REC-03 | Question bank         | Admin-editable questions, answers and mappings to categories and OSM tags    | MVP  |
| REC-04 | Results               | Map + cards in three blocks, one-line reasons, make-it-better suggestion     | MVP  |
| REC-05 | Refinements           | One-tap re-ranking chips                                                     | MVP  |
| REC-06 | Outcomes              | Join, make it my trip, save, share plan link, notify me                      | MVP  |
| REC-07 | Planner analytics     | Funnel and no-supply report                                                  | MVP  |
| REC-08 | Personalization       | History, favorites, friends, weather                                         | V1   |
| REC-09 | Multi-day itineraries | Stays, transport, group votes                                                | V2   |

### 11.2 Discovery and search (DSC)

| ID     | Feature           | Description                                                                           | Prio      |
| ------ | ----------------- | ------------------------------------------------------------------------------------- | --------- |
| DSC-01 | Search            | What, where, when, category, price, for whom, places left                             | P (basic) |
| DSC-02 | Home              | Planner first; below it: this weekend, near you, popular trips; empty sections hidden | MVP       |
| DSC-03 | Trip page         | Details, organizer card, places left, share, join, "plan around this"                 | P         |
| DSC-04 | Place page        | Catalog place with photos, practical info, nearby trips, "plan around this"           | MVP       |
| DSC-05 | Friends going     | Avatars and count                                                                     | MVP       |
| DSC-06 | Favorites         | Trips, places and plans                                                               | MVP       |
| DSC-07 | Map and SEO pages | Map view; city × category pages                                                       | V1        |

### 11.3 Private trips and invitations (INV)

| ID     | Feature                                     | Description                                                                  | Prio |
| ------ | ------------------------------------------- | ---------------------------------------------------------------------------- | ---- |
| INV-01 | Quick private trip                          | Title, date, place, cover in under 2 minutes; or pre-filled from the Planner | P    |
| INV-02 | Invitations                                 | WhatsApp link and contacts; RSVP on the web without the app                  | P    |
| INV-03 | RSVP                                        | Going / maybe / not going, +1, notes, reminders, guest list                  | P    |
| INV-04 | Plan attached                               | Places, timeline and meeting point from the Planner, editable                | MVP  |
| INV-05 | Polls                                       | Guests vote on date or place                                                 | V1   |
| INV-06 | Cost split and gift pool                    | Needs online payment                                                         | V1   |
| INV-07 | Shared album                                | Guests upload photos (MED)                                                   | V1   |
| INV-08 | Surprise mode, wishlist, birthday reminders |                                                                              | V2   |

### 11.4 Social (SOC) and gamification (GAM)

| ID     | Feature               | Description                                | Prio |
| ------ | --------------------- | ------------------------------------------ | ---- |
| SOC-01 | Follow organizers     | Notified of new trips                      | MVP  |
| SOC-02 | Friends               | Mutual friendship, contacts with consent   | MVP  |
| SOC-03 | Feed, wall, reactions | Only once content exists; needs moderation | V1   |
| GAM-01 | Doulisha passport     | XP and badges for attended trips           | V1   |
| GAM-02 | Rewards               | Partner discounts for active members       | V2   |

## B2B modules

### 11.5 Trip and event creation (EVT)

| ID     | Feature                 | Description                                                                                                            | Prio |
| ------ | ----------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---- |
| EVT-01 | Create wizard           | Choose template; mobile-first steps; auto-saved drafts                                                                 | P    |
| EVT-02 | Core fields             | Title, category, dates, place (from catalog or custom) or meeting point, cover (MED), description, language, age limit | P    |
| EVT-03 | Visibility              | Public (also in the Planner), unlisted, private                                                                        | P    |
| EVT-04 | Capacity and waitlist   | Max places, waitlist; minimum to confirm at MVP                                                                        | P    |
| EVT-05 | Trip brief              | What to bring, rules, safety, cancellation policy                                                                      | P    |
| EVT-06 | Programme               | Timeline, day-by-day itinerary; GPX at MVP                                                                             | P    |
| EVT-07 | Duplicate and recurring | Copy a past trip; weekly classes at MVP                                                                                | P    |
| EVT-08 | Planner metadata        | Activity type, level, audience, budget, mood — required so the Planner can recommend the trip                          | P    |
| EVT-09 | Templates               | Admin-managed: hike/outdoor trip, workshop, generic, private trip                                                      | P    |
| EVT-10 | Co-hosting              | Several organizers on one trip                                                                                         | V1   |

### 11.6 Attendee management (PRT) and logistics (LOG)

| ID     | Feature                     | Description                                                 | Prio |
| ------ | --------------------------- | ----------------------------------------------------------- | ---- |
| PRT-01 | Attendee list               | Name, phone, ticket, payment status, answers, notes         | P    |
| PRT-02 | Manual add                  | People who booked by phone or WhatsApp                      | P    |
| PRT-03 | Payment validation          | Approve proof or mark cash in one tap; issues the QR ticket | P    |
| PRT-04 | Waitlist                    | Auto-offer freed places                                     | P    |
| PRT-05 | Export                      | Excel and PDF                                               | P    |
| PRT-06 | History and re-invite       | Past attendees, no-shows, invite to new trip                | MVP  |
| LOG-01 | Meeting points              | Several pick-up points with times                           | P    |
| LOG-02 | Vehicles, checklist, budget |                                                             | V1   |

### 11.7 Organizer tools (ORG), content studio (STU), WhatsApp (WAP), places and providers (PRV), slots (SLT)

| ID        | Feature                        | Description                                                             | Prio              |
| --------- | ------------------------------ | ----------------------------------------------------------------------- | ----------------- |
| ORG-01    | Dashboard                      | Upcoming trips, fill rate, pending proofs, amounts collected (declared) | P                 |
| ORG-02    | Organizer link page            | doulisha.tn/<club> listing upcoming trips — the Instagram bio link      | P                 |
| ORG-03    | Feedback button                | Report a problem / suggest                                              | P                 |
| ORG-04    | Subscription and billing       | Trial, per event, Pro                                                   | MVP               |
| ORG-05    | Analytics                      | Views, shares, Planner impressions, conversion, repeat attendees        | V1                |
| STU-01–06 | AI content studio              | See section 5.1                                                         | P / MVP / V1      |
| WAP-01–08 | WhatsApp assistant             | See section 5.2                                                         | P / MVP / V1 / V2 |
| PRV-01    | Claim a place                  | Owner claims a catalog place (section 4.4)                              | V1                |
| PRV-02    | Provider profiles and packages | Guides, transport, gear, caterers; quotes and booking                   | V1                |
| SLT-01    | Slot booking                   | Resources, availability, open matches (padel, fields)                   | V1                |

## Shared modules

### 11.8 Accounts, tickets, payments, notifications

| ID     | Feature                           | Description                                                           | Prio |
| ------ | --------------------------------- | --------------------------------------------------------------------- | ---- |
| ACC-01 | Sign-up / login                   | Phone OTP and e-mail; Google; magic link for guests and Planner saves | P    |
| ACC-02 | Profiles                          | Personal; organizer (public page); multi-role                         | P    |
| ACC-03 | Verification                      | Manual admin verification of organizers; verified badge               | P    |
| TKT-01 | Registration types                | Free RSVP, paid ticket, deposit + balance, pay at the door            | P    |
| TKT-02 | E-ticket and QR check-in          | Reference, QR, calendar; scanner in organizer web app                 | P    |
| PAY-01 | Offline payments                  | D17, bank transfer with proof (private, MED), cash                    | P    |
| PAY-02 | Online payments                   | Card and e-Dinar via Konnect or Flouci — after the legal decision     | MVP  |
| PAY-03 | Refunds and policy                | Policy applied; organizer marks refund                                | P    |
| COM-01 | E-mail and SMS                    | Booking, proof validated, reminders, changes; push with the app       | P    |
| COM-02 | Broadcast and WhatsApp group link | Organizer messages; group link after booking                          | P    |

### 11.9 Sharing, trust, catalog, administration, AI

| ID     | Feature                   | Description                                                                                       | Prio |
| ------ | ------------------------- | ------------------------------------------------------------------------------------------------- | ---- |
| SHR-01 | Share and Open Graph      | One tap to WhatsApp, Instagram, Facebook; sharp previews; plan links                              | P    |
| SHR-02 | UTM tracking              | Which channel brought bookings                                                                    | P    |
| SHR-03 | Widget and public API     | Booking button and trip list for websites; API with webhooks                                      | V1   |
| TRS-01 | Report, block, moderation | Trips, places, images; manual review                                                              | P    |
| TRS-02 | Verified reviews          | Only checked-in attendees                                                                         | MVP  |
| TRS-03 | Private-trip privacy      | Never indexed; guest lists for host and guests only                                               | P    |
| PLC-01 | OSM import                | Weekly import into PostGIS; coverage report (section 4)                                           | P    |
| PLC-02 | Enrichment and status     | Photos, practical info, verified / hidden status, user reports                                    | MVP  |
| PLC-03 | Attribution               | "© OpenStreetMap contributors" wherever catalog data shows                                        | P    |
| ADM-01 | Admin console             | Verification queue, moderation, templates, question bank, featured trips                          | P    |
| ADM-02 | KPIs                      | B2B and B2C dashboards                                                                            | P    |
| AI-01  | LLM gateway               | One server-side service for intent parsing, explanations, captions; logging, cost caps, fallbacks | MVP  |

## 12. Non-functional requirements

| Area              | Requirement                                                                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Languages         | Arabic (RTL), French, English everywhere, including Planner questions and AI outputs                                                                         |
| Performance       | Pages < 2–3 s on 4G; Planner results < 2 s after the last answer; AI text may stream in after the cards                                                      |
| AI grounding      | **New.** No generated place, price, time or availability that is not in the database (Planner test R3)                                                       |
| AI cost           | **New.** Per-session token budget; cache explanations; deterministic question bank keeps most steps free of AI calls                                         |
| AI safety         | **New.** Filter unsafe requests; no recommendations of closed or reported places; safety notes for outdoor activities                                        |
| Messaging channel | **New.** WhatsApp only through the official Business Platform; webhook signature checked; messages processed within 5 s; WhatsApp cost tracked per organizer |
| Image quality     | All MED tests pass before each release                                                                                                                       |
| Data freshness    | **New.** Places catalog refreshed weekly; trips and availability in real time                                                                                |
| Privacy           | Location for the session only unless saved; private trips and guest lists never public; INPDP declaration (law 2004-63) before public launch                 |
| Observability     | Sentry, PostHog funnels (B2B and Planner), uptime monitor                                                                                                    |
| Security          | HTTPS, OTP, role-based access, secrets server-side, rate limiting on sign-up, booking, upload and AI endpoints                                               |
| Licences          | **New.** OpenStreetMap ODbL attribution; Google Places content never stored                                                                                  |
| Accessibility     | Contrast, 44 px touch targets, alt text, Planner fully usable without typing                                                                                 |

## 13. Technical architecture

| Layer          | Choice                                                        | Note for v2.2                                                                         |
| -------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Web            | Next.js on Vercel                                             | Planner as the home route; server-rendered trip and place pages                       |
| Mobile         | React Native (Expo)                                           | MVP                                                                                   |
| Backend        | Supabase (Postgres, auth, realtime); services added as needed | Unchanged                                                                             |
| Database       | PostgreSQL + PostGIS                                          | New tables: Place, PlaceEnrichment, PlannerSession, Plan, QuestionBank                |
| Catalog import | Scheduled job (weekly) pulling Overpass / Geofabrik           | Never called from the app at request time                                             |
| Planner engine | Question-bank state machine + SQL/PostGIS retrieval + scoring | Deterministic core; AI only where listed in 3.3                                       |
| LLM            | One provider behind an internal gateway (AI-01)               | Choice open (cost, Arabic quality); structured outputs with schema validation         |
| Media          | Cloudinary (fallback ImageKit)                                | MED rules; STU templates rendered server-side                                         |
| Payments       | Offline proofs; Konnect / Flouci later                        | Ledger designed now                                                                   |
| Messaging      | WhatsApp Cloud API (or a Meta partner on it)                  | Webhook → organizer identification → tool-calling agent on Doulisha API (section 5.2) |
| Monitoring     | Sentry + PostHog                                              | Planner funnel events                                                                 |

```
Planner request (simplified)
1. answers -> intent {activity, sub, when, who, level, budget, area}
2. retrieve: trips (events table) + places (Place, PostGIS ST_DWithin) matching intent
3. score + diversify -> top N per block
4. LLM: write one-line reasons + optional ready plan FROM the retrieved fields only
5. return cards + map; log session for analytics
```

## 14. Business model and pricing

**B2B pays, B2C is free.** Prices are hypotheses in TND excluding VAT, to validate with pilot organizers.

| Plan                     | Group | Price                            | Includes                                                                                |
| ------------------------ | ----- | -------------------------------- | --------------------------------------------------------------------------------------- |
| Travelers                | B2C   | Free                             | Planner, private trips, invitations, joining trips                                      |
| Organizer per event      | B2B   | 15–25 DT per published paid trip | All organizer features for that trip, basic posters                                     |
| Organizer Pro            | B2B   | 49–79 DT / month                 | Unlimited trips, full content studio, WhatsApp assistant, team, analytics, branded page |
| Places and providers Pro | B2B   | 39–99 DT / month (V1)            | Claimed listing, availability, Planner visibility, bookings                             |
| Sponsored placement      | B2B   | Per campaign (V1)                | Labelled promotion in the Planner and home                                              |
| Transactions             | B2B   | Commission (later)               | Only once Doulisha collects payments legally                                            |
| API / widget             | B2B   | On quote (V1+)                   | For organizers, venues and partners with their own channels                             |

## 15. Roadmap, KPIs and risks

| Phase                | Period       | Scope                                                                                                                  | Exit criteria                   |
| -------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| 0. Foundations       | Done in 2026 | Repositioning, AR/FR/EN, legal pages, organizer creation, private invitations, QR tickets                              | —                               |
| 1. Organizer pilot   | Jan–Feb 2027 | Close v2.1 fix list; places catalog import; STU-01/02; WhatsApp notifications (WAP-02); 10–15 organizers on real trips | Pilot KPIs below; decision gate |
| 2. B2C public launch | Mar–May 2027 | Planner v1, join a trip, plan my own trip, place pages, Android app, subscriptions, WhatsApp questions (WAP-03)        | Launch KPIs below               |
| 3. Growth (V1)       | Jun–Dec 2027 | Places and providers as customers, online payments, widget/API, Planner v2, iOS, WhatsApp actions and proof forwarding | Paying B2B customers            |
| 4. Scale (V2)        | 2028         | Multi-day itineraries, rewards and sponsors, seated ticketing, Maghreb study                                           | Positive unit economics         |

### 15.1 Why this order

B2C recommendations need B2B inventory, so the organizer pilot comes first. The places catalog is built in parallel so that the Planner and private trips are useful on launch day even where few organizers are active.

### 15.2 KPIs (hypotheses to revise with pilot data)

| Group  | Indicator                                                | Pilot (end Feb 2027) | 6 months after launch |
| ------ | -------------------------------------------------------- | -------------------- | --------------------- |
| B2B    | Active organizers                                        | ≥ 10                 | 80                    |
| B2B    | Trips published per month                                | ≥ 15                 | 400                   |
| B2B    | Share of bookings handled on Doulisha (vs WhatsApp only) | ≥ 50%                | ≥ 70%                 |
| B2B    | Organizers paying or ready to pay                        | ≥ 3                  | 30% trial-to-paid     |
| B2C    | Planner completion (opened → results)                    | —                    | ≥ 60%                 |
| B2C    | Results → action (join, create, save, share)             | —                    | ≥ 25%                 |
| B2C    | Private trips created per month                          | —                    | 1,500                 |
| B2C    | Bookings per month                                       | ≥ 150 in total       | 3,000                 |
| Shared | Catalog places with at least one photo                   | —                    | ≥ 2,000               |

### 15.3 Risks

| Risk                                          | Mitigation                                                                                                    |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Empty side of the marketplace                 | B2B first; places catalog so B2C works without organizers; "no supply" report drives organizer recruitment    |
| Building two products at once                 | Shared foundation; strict P / MVP labels; B2C starts only after the pilot gate                                |
| Planner recommends wrong or invented places   | Grounding rule and test R3; status and reports on places; human review of top places                          |
| OpenStreetMap coverage gaps in Tunisia        | Coverage report first; enrichment by team, organizers and owners; claim a place                               |
| AI cost and latency                           | Deterministic question bank; AI only for parsing and wording; caching and per-session budget                  |
| Organizers stay on Instagram / WhatsApp       | Be the link behind their posts; content studio saves visible time                                             |
| Legal status of money flows and trips         | Offline proofs first; licensed gateways; lawyer review including the travel-agency licence question           |
| Image quality hurts trust                     | MED rules and tests every release                                                                             |
| WhatsApp cost, policy or Darija understanding | Opt-in, short replies, Pro-only; Doulisha-only scope; Darija test set; dashboard always available as fallback |

## 16. Open questions and deliverables

1. **Money:** does Doulisha collect payments (marketplace) or only connect and charge subscriptions? Blocks PAY-02, commissions and cost split.
2. **Legal:** does "join a trip" with commercial organizers require a travel-agency licence for the organizer, for Doulisha, or neither?
3. **LLM provider:** which model for Arabic, French and English at acceptable cost; budget per Planner session.
4. **Names of the two doors:** "Doulisha" and "Doulisha for Organizers" (or "Doulisha Pro")?
5. **Places as customers:** start claims and paid listings in V1, or earlier in one city as a test?
6. **Domain:** doulisha.tn or doulisha.com.
7. **WhatsApp:** direct Cloud API or a Meta partner (BSP); Tunisia message rates; which alerts are on by default.

### 16.1 Deliverables for the next phase

- v2.1 fix list closed; J1–J7 pass; MED tests pass.
- Places catalog imported, with a coverage report per category and governorate.
- STU-01 and STU-02 (posters, stories, captions) in organizers' hands.
- Planner question bank v1 (intents, questions, mappings) written and reviewed.
- Clickable prototype of the Planner tested with 10 target users before development.
- Pilot report for the decision gate at the end of February 2027.

### 16.2 Preview / pilot results (to fill in)

| Indicator                        | Result |
| -------------------------------- | ------ |
| Organizers onboarded             | …      |
| Trips run end to end on Doulisha | …      |
| Participant bookings             | …      |
| Organizers ready to pay          | …      |
| Main feedback                    | …      |

### Sources

_Carried over from v2.1: doulisha.vercel.app review; Teskerti and IJA public pages (October 2026); Cloudinary and ImageKit pricing; OpenStreetMap / Overpass documentation. Added in v2.2 (checked December 2026): Nielsen Norman Group articles on wizards, progressive disclosure, prompt controls and generative UI; Mindtrip; Booking.com AI Trip Planner coverage; Meta WhatsApp Business Platform pricing and the January 2026 AI chatbot policy (with TechCrunch, 9to5Mac, respond.io coverage); Airbnb fall 2026 update coverage; Spotify taste onboarding; AllTrails Peak reviews; guided-selling quiz studies (vendor data, directional)._
