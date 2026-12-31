# Changelog

All notable changes to this project are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added: places of Tripadvisor in the Planner, as a test (D13, 2026-12-31)

- With `TRAVEL_ADVISOR_ENABLED` and `RAPIDAPI_KEY`, the Where step shows places of Tripadvisor with photos and ratings, after Google and before our catalog. Off by default; keep it off on the live site for now (ADR 0034).
- A monthly count stops it before the quota. Places whose position is unknown are listed without a pin, and the page says so.
- Migration `0030_travel_advisor.sql`, additive.

### Changed: places on a map, events that fill themselves in, organizer access (D12, 2026-12-30)

- **Planner.** The questions share the screen with a picture that follows the choices, the dates and the trips that match. The Where step shows the places of the chosen activity as a list and on a map that light each other up; the position is asked for on arrival and fills the town in. "How far?" is gone.
- **Places suit the activity.** Eight activities showed the places of their whole theme (parks for a brunch), and the import never read restaurants, cafés, cinemas, pools, theatres or gyms. Both fixed; `restaurant`, `cinema` and `bowling` are new activities.
- **Google Maps** (places, photos, ratings, reviews, addresses, map) behind two keys and a daily budget; our catalog answers without them (ADR 0033).
- **Creating an event.** Picking a place fills the address and the town in, still editable. Only activities of the event's category are offered, and the server refuses others.
- **Organizer space.** Only members with the organizer role see it, open it or call its API; others are led to `/organizers`. Helpers find the trips they help with in "My tickets".
- Migration `0029_places_discovery_roles.sql`, additive. Run the places import after it.

### Fixed: money on the organizer dashboard (2026-12-30)

- "Collected" and "Payments pending" always showed 0, for each trip and in total, since the dashboard exists: the query compared orders with themselves. Payments, tickets and the page of each trip were right. Fixed, with a test.

### Added: past participants, and inviting them again (PRT-06, 2026-12-30)

- "Past participants" in the organizer space: everyone who had a confirmed place on a finished trip, how many trips, how many no-shows. An absence counts only when check-in was used that day.
- A box at checkout, never ticked in advance, lets the organizer invite the buyer to their next trips. Those who agreed get one e-mail per trip and one a week at most, with a link that stops them; the organizer writes on WhatsApp to those who left only a phone. "My account" lists the organizers who may write.
- The privacy page and the terms say so.
- Migration `0028_past_people.sql`, additive: tables `organizer_contacts` and `trip_invites`.

### Added: help at the door (2026-12-30)

- An organizer makes a link for each person who helps. They see names, phones and tickets of that trip and check people in, cash included, and nothing else; access ends the day after, or when the organizer removes them.
- Migration `0027_event_staff.sql`, additive: table `event_staff`.

### Fixed: Arabic inside tabs (2026-12-30)

- On trip pages, on an event's organizer page and in the payments inbox, everything inside the tabs was laid out left to right in Arabic, dates included. The whole site now tells its components the reading direction.

### Added: followers hear about new trips (SOC-01, 2026-12-30)

- Members who follow an organizer get an e-mail with their new public trips: one a day at most, each trip once, only at an address they proved. A switch in "My account", a link in each e-mail and the mail app's own button stop them, without signing in.
- Part of the daily job; nothing is sent until e-mail is set up.
- Migration `0026_follow_notices.sql`, additive: table `follow_notices`.

### Added: reviews by people who were there (TRS-02, 2026-12-30)

- Once a trip is over, participants who were checked in give 1 to 5 stars and a few words; their ticket invites them to. They can change or delete their review.
- The average and the reviews show on the organizer's page and on all their trips. The organizer answers each once, in public. Reviews can be reported and taken off like posts.
- The Planner's ranking counts them, with little weight while there are few.
- Migration `0025_reviews.sql`, additive: table `reviews`, and `review` in `report_target`.

### Added: questions on WhatsApp (WAP-01, WAP-03, WAP-06, 2026-12-30)

- An organizer who linked their number can ask, in Arabic, French, English or Tunisian: how many confirmed, who still has to pay, who starts where, or how to do something on Doulisha. The figures are those of the dashboard. It only reads, answers nothing else, and sends no phone number.
- Off until the founder sets `WHATSAPP_APP_SECRET` and `WHATSAPP_VERIFY_TOKEN` (founder action 12d).
- Migration `0024_whatsapp_inbound.sql`, additive: table `whatsapp_inbound`.

### Added: favorites (DSC-06, 2026-12-30)

- A heart on trips, places and shared plans; "Favorites" in the account menu. A visitor signs in when they tap it, and it is kept when they come back. What is hidden, private or no longer shared is not shown.
- Migration `0023_favorites.sql`, additive: table `favorites`.

### Added: a page for each place (DSC-04, PLC-02, 2026-12-30)

- `/places/<id>-<name>`: what the place is, practical information, photos, directions, trips and other places nearby. Only what is known is shown. Pages with neither a photo nor a description are not indexed.
- "Plan around this", on a place and on a trip, opens the Planner with that starting point.
- `/admin/places`: the team adds a description in three languages, access, parking, season, difficulty, shade, family, entry fee and photos, and marks a place as checked or takes it off the site. The weekly OpenStreetMap import never touches this.
- Members report a closed, wrong or dangerous place; admins answer on the reports page.
- Privacy: a trip whose address is given after booking now counts from an area of about 10 km in distance filters.
- Fixed: in the Planner report, trying a second idea no longer counts as another visit.
- Migration `0022_place_details.sql`, additive: table `place_details`, and `place` in `media_purpose` and `report_target`.

### Fixed: a new logo could be lost (2026-12-30)

- Saving the organizer profile while a logo or cover was still uploading kept the old image without a word. The save button now waits for the upload.

### Added: Planner report and question editor (REC-07, REC-03, 2026-12-30)

- `/admin/planner`: the funnel from the Planner to a booking over 30 days, question by question (answered, skipped, left there), and the searches that found no trip with the members who would like one: whom to recruit. Admins change the words, order, intents and choices of each question there.
- Counts are per visit and in fixed words; nothing about the visitor is kept. The same steps go to PostHog when its key is set.
- Migration `0021_planner_report.sql`, additive: tables `planner_steps` and `planner_searches`.

### Changed: the home page starts with the Planner (DSC-02, 2026-12-30)

- The Planner's picture tiles come first, then tonight, this weekend, near you and popular trips. The search bar takes a sentence ("rando samedi près de Tunis") and opens the Planner with its answers; other words still search the trips. "Find an idea" is in the menu. Categories stay on the Explore page.
- Privacy: "near me" on the home and Explore pages sends an area of about 10 km instead of the exact position, because these filters travel in the page's address.

### Added: AI gateway (AI-01, 2026-12-30)

- With an AI key, the Planner understands sentences its word lists miss, and the studio suggests an opening line for captions. Without one, nothing changes and nothing fails. Answers are checked before use: no invented town, number or price. A daily limit per feature, 1 USD by default.
- New variables `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY`, `AI_DAILY_BUDGET_USD`. Migration `0020_ai_calls.sql`, additive. ADR 0032.

### Added: describe your outing in a sentence (REC-02, 2026-12-30)

- The Planner's first step takes a sentence in Arabic, French, English or Tunisian, also typed in Latin letters: "rando facile samedi entre amis". It fills in the answers it recognizes and asks only for the rest. No AI and no key needed; the sentence never leaves the browser.

### Added: save and share a plan (REC-06, 2026-12-30)

- A plan is saved or shared from the results; the account is asked only then, and the action finishes by itself after signing in. `/plan/<id>` shows it with today's data and a preview image; its reader can make it their trip or plan something similar. "My plans" is in the account menu.
- When no trip matches exactly, a member can say they would like it. This is kept for organizers; alerts come later.
- Migration `0019_saved_plans.sql`, additive: tables `plans` and `demand_alerts`. Neither holds the visitor's position.

### Added: from the Planner to a trip (REC-06, INV-04, 2026-12-30)

- "Make it my trip" opens the private invitation already filled with the places, the date and the plan, also after signing in. The host edits the plan (places, words, times, order) before and after sending; guests see it with directions, or only once they are going when the address is hidden.
- A booking that starts in the Planner is counted with the source `planner`, unless a shared link brought the visitor.
- Migration `0018_plan_places.sql`, additive: a step can point to a place of the catalog.
- Fixed: opening the invitation form signed out led to the list of events after signing in.

### Added: map of the Planner's results (REC-04, ADR 0031, 2026-12-30)

- Numbered pins match the cards; tapping one shows its card. Names are in the reader's language. The map disappears when it cannot be drawn, and the cards say everything it does.
- New dependency `maplibre-gl`, new optional variable `NEXT_PUBLIC_MAP_STYLE_URL`. The privacy page names OpenFreeMap.

### Added: the Planner at `/plan` (REC-01, 2026-12-30)

- Pick what you feel like, answer up to four tappable questions, the place last, and get trips to join, places to go and a ready plan, each with its reasons. Every question can be skipped and every answer changed without losing the others.
- The answers live in the address, so Back, reload and links work. The visitor's position never does.
- Fixed: a protected old town, such as the Medina of Tunis, is no longer taken for a nature reserve in the places catalog. The next weekly import corrects existing rows.

### Added: the Planner's search (REC-04, REC-05, 2026-12-30)

- From the answers: trips to join, places to go and a ready plan, ordered by plain rules, each with the facts that ranked it. When nothing fits, the search looks further, then later, then close to the same wish, and says so.

### Added: the Planner's questions (REC-01, REC-03, 2026-12-30)

- Questions, their order and their choices are data; the same answers always lead to the same question. Migration `0017_planner_questions.sql`, additive. No screen yet.

### Added: key figures of the pilot (ADM-02, 2026-12-30)

- `/admin/kpis` compares active organizers, trips published, bookings and the share made on Doulisha with the pilot's goals, month by month.

### Added: verification, moderation and featured trips (ACC-03, ADM-01, TRS-01, 2026-12-30)

- Organizers ask for the verified badge from their profile; admins accept, refuse with a reason, or take it back at `/admin/organizers`.
- Admins answer reports at `/admin/reports`: a reported event, post, comment or message can be taken off the site and put back. Bookings of a hidden event stay valid.
- Admins choose the trips that lead "Trending" on the home page at `/admin/events`. Migration `0016_admin_tools.sql`, additive.

### Added: WhatsApp alerts to organizers (WAP-02, ADR 0030, 2026-12-30)

- Organizers can prove their WhatsApp number and choose the alerts they get: new booking, receipt to check, event full, cancellation, and a summary the evening before a trip. Off until `WHATSAPP_ENABLED`, `WHATSAPP_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` are set. Migration `0015_whatsapp_alerts.sql`, additive. New evening job `/api/cron/evening`.

### Added: content studio (STU-01, STU-02, 2026-12-30)

- Organizers make posters and stories from an event (three designs, three languages, editable texts), and get captions for Instagram, Facebook and WhatsApp with a tracked booking link.
- Fixed: the text of event share images is readable again on busy photos.

### Added: known places and directions (EVT-02, PLC-03, 2026-12-30)

- The event form proposes places from the catalog, which gives the event its exact position; event pages and tickets link to directions. Migration `0014_event_place.sql`, additive.

### Added: places catalog from OpenStreetMap (PLC-01, ADR 0029, 2026-12-30)

- `pnpm places:import` copies about 4,200 Tunisian places into the database, and a weekly GitHub Action refreshes them once it is turned on. Migration `0013_places.sql`, additive. Coverage in `docs/places-coverage.md`.

### Added: activity, level and mood on events (EVT-08, 2026-12-30)

- The wizard asks for the activity (required for public events), the level and the mood, so the Planner can recommend the trip. Migration `0012_planner_metadata.sql`, additive.

### Added: feedback button and town names in three languages (F-10, F-12, 2026-12-30)

- Organizers can report a problem or suggest an idea from any page of their space; admins read them at `/admin/feedback`. Migration `0011_feedback.sql`, additive.
- Tunisian towns are shown in Arabic, French or English, and a search in one language finds the others.

### Added: organizer agreement and complete terms (F-09, 2026-12-30)

- Organizers accept a short agreement (`/organizer-agreement`) before their first publication. The terms cover participants' data (law 2004-63), refunds and private events; the privacy page names every provider.
- `NEXT_PUBLIC_SUPPORT_EMAIL` sets the contact of the legal pages (F-08).
- Migration `0010_organizer_agreements.sql`, additive.

### Changed: the home page never repeats an event (F-07, 2026-12-30)

- "Trending" shows the most booked events instead of the next ones, and sections with fewer than 3 events are hidden.

### Changed: a booking needs a contact (J3, 2026-12-30)

- Visitors without an account give a phone number or an e-mail, so the organizer and our messages can reach them.

### Added: waitlist offers are announced (PRT-04, 2026-12-30)

- When a place frees up, the next person on the waitlist is told, with the deadline to confirm. The organizer sees who has an offer.

### Added: check-in on iPhone and by name (J5, 2026-12-30)

- The QR scanner works in every browser with a camera, including Safari. People without their ticket are found by name or phone number, and the page shows who is still absent.

### Fixed: the same ticket scanned by two phones at once (2026-12-30)

- Both let it in; now the second one says it was already used.

### Added: message to all attendees and WhatsApp group (COM-02, 2026-12-30)

- "Message participants" on the event page writes to everyone who has a place. People Doulisha cannot reach are listed with a WhatsApp button, also after a change or a cancellation.
- Events have an optional WhatsApp group link, shown on confirmed tickets only.
- Migration `0009_broadcasts.sql`, additive: table `broadcasts`, column `events.whatsapp_group_url`.

### Fixed: messages about people added by hand (2026-12-30)

- They went to the organizer instead of the person.

### Changed: sign-in offers only what works (J1, 2026-12-30)

- Phone and e-mail codes appear only when the site can deliver them. Before, the live site promised a code that never came.

### Added: share previews for every public page (F-06, 2026-12-30)

- Organizer pages, invitations and the site itself have their own preview image (`/api/og/page`); events without a description show their date and city.
- Preview images stay under 280 KB, and name the site's real address.

### Added: messages to buyers (F-05, ADR 0028, 2026-12-30)

- E-mails go out through Resend when `RESEND_API_KEY` and `EMAIL_FROM` are set, in the three languages, right to left in Arabic. Confirmations and reminders carry the QR codes.
- Buyers are told when a booking is confirmed, reserved (amount and deadline) or on the waitlist, when the event is cancelled (with the amount owed), and the day before it starts.
- When the date or place of a published event changes, the organizer sees "Tell participants"; the daily job does it the next morning otherwise.
- `GET /api/cron/daily`, once a day (`apps/web/vercel.json`, `CRON_SECRET`), also frees the places of lapsed reservations.
- Migration `0008_messages.sql`, additive: table `notification_log`, column `events.announced`.

### Fixed: sign-in codes and phone numbers no longer reach the production logs (2026-12-30)

- Without a provider, production logs that a message was not sent, without its content or recipient.

### Added: error reports and funnel statistics (F-04, ADR 0027, 2026-12-30)

- Unexpected errors of the site, the API and the browser go to Sentry when `NEXT_PUBLIC_SENTRY_DSN` is set, without names, contacts, links' tokens or query strings.
- Funnel steps go to PostHog when `NEXT_PUBLIC_POSTHOG_KEY` is set: event created and published, link opened, booking started and confirmed, proof validated, ticket scanned. They are sent by the server, without cookies or visitor addresses.

### Added: crop for logos and covers (MED T7, 2026-12-30)

- Organizer logos and event covers have a "Crop" button: drag, zoom, or use the arrow keys. `media.setCrop` stores coordinates of the original (rule Q2), so no file is made again and the crop can be changed at any time. Zoom stops before the image would look blurry.
- Tests: strangers cannot open a payment receipt (T10); `media-provider.spec.ts` checks originals and private files on the real Cloudinary account, and is skipped without keys (T1, T2).

### Changed: demo data can never reach production (F-02, 2026-12-29)

- `pnpm db:seed` refuses production even with `--force`, refuses a hosted database when `NEON_BRANCH` is not set, and asks for `--force` before erasing accounts that are not demo data.

### Fixed: an expired waitlist offer no longer frees places on another event (2026-12-29)

- When a waitlist offer had expired, the next booking on any other event released it against that other event, which then showed one place too many and could be oversold. The release now stays within the event being booked.

### Changed: payments are offline only (decision D1, 2026-12-29)

- Checkout offers D17, bank transfer and cash. Online payment is refused by the server and hidden on screen; the simulated gateway needs `ONLINE_PAYMENTS_ENABLED=true` and never runs in production.
- **Waitlist offers** are accepted without online payment (`booking.acceptOffer`): free and pay-at-the-door places are confirmed at once, D17 and transfer reserve the place until the organizer confirms the money. Offers on free events could not be accepted before.
- **Deposits:** the ticket page asks for the deposit, not the full price, and the buyer can then pay the balance by D17 or transfer with a receipt.
- CI typechecks without secrets again.

### Added: local database with Docker (2026-12-29)

- `docker-compose.yml` runs Postgres 18 with PostGIS and a local Neon proxy, as an alternative to a Neon branch for development. `packages/db` uses the proxy only when the connection string's host is `db.localtest.me`.

### Changed: payment proofs and share images on Cloudinary (MED-05, Q10, 2026-11-28)

- **Payment proofs** (D17 screenshots, transfer receipts) are uploaded as originals to private storage through `media.sign` and `media.confirm`, like covers. iPhone HEIC screenshots are accepted. `booking.attachProof` takes the upload's `mediaId` and refuses a file the buyer did not upload as a proof.
- **Viewing a proof** (`/api/proofs/{id}`) keeps its permission check (the buyer, or the event's managers). For a Cloudinary proof it redirects to a signed link that expires after 60 seconds; HEIC is delivered as JPEG so the organizer's browser can show it. A proof whose file is missing answers 404 instead of a server error.
- **Share images and the PDF ticket** draw an MED cover cut by Cloudinary from the original for each format (link preview, square post, story, invitation), so WhatsApp and Facebook previews show the cover on the live site. Only the app's own Cloudinary account is fetched.
- **Event wall photos** are hidden when files go to Cloudinary: they still use the older local upload, which Vercel cannot keep (OPEN_QUESTIONS Q33). Text posts, comments and reactions are unchanged.
- The live site uses the `production` database since 2026-11-27: no demo events (F-02).

### Changed: covers, logos and organizer photos are uploaded as originals (MED-02, 2026-10-08)

- The create-event wizard, the quick private invitation and the organizer profile (logo, cover, past-event photos) send the original file straight to Cloudinary (or local disk without keys) through `media.sign` and `media.confirm`: no resizing or compression on the way (Q1). HEIC from iPhones is accepted.
- Files over 10 MB are refused with a message that names the limit; covers narrower than 1,200 px get a "may look blurry" warning (Q8).
- The API takes media ids (`coverMediaId`, `logoMediaId`, `mediaId`) instead of upload keys; a new image replaces any image uploaded before MED. `uploads.create` now serves only event wall photos and payment proofs.
- E2E `media.spec.ts`: an uploaded cover is shown at least twice its drawn width and never through `/_next/image` (T3, T4, T6); the warning and the 10 MB refusal.

### Changed: uploaded images shown at the right size, Cloudinary only (MED-03, 2026-10-08)

- Pages that show an event cover, an organizer logo, cover or photo use `MediaImage`: a plain `<img>` with Cloudinary sizes for its slot (spec 2.5), so these images never go through `/_next/image` again (Q5). Older uploads and demo covers keep `next/image`.
- **Event page:** the cover is a 16:9 block (at most 1,104 px wide) with the category, title, date and place under it, instead of text over a full-width photo that stretched on phones and hid the bottom of posters (Q31).
- The API returns `coverMedia` (events, tickets, invitations, the organizer's lists) and `logoMedia` / `coverMedia` (organizer pages) next to the old URLs; JSON-LD and the organizer page's Open Graph image use the media when there is one.

### Added: signed direct uploads (MED-02, 2026-10-08)

- `media.sign` returns signed parameters to send the original file straight to Cloudinary (spec 2.3): no upload preset, no transformation, 10 MB, JPEG, PNG, WebP and HEIC (PDF for payment proofs, stored as authenticated files). It checks that the member may edit the event or profile, or owns the booking.
- `media.confirm` checks Cloudinary's signed answer and that the stored size equals the file's (Q1), then saves a media row with the SHA-256.
- Without Cloudinary keys, `PUT /api/media/upload/{token}` stores the file on local disk and answers the same way. Not used by the screens yet.

### Added: media table for uploads (MED-02, 2026-10-08)

- Migration `0007_media_cloudinary` (additive): `media` records the original's provider, purpose, version, format, size, SHA-256 and crop; event covers, organizer logos, covers and photos, and payment proofs can point at a media row. Applied to the `dev` branch; production applies it on its next deployment.
- Organizer photos without a URL (stored as media) are not listed until the pages render media.

### Added: image delivery URLs and Cloudinary signatures (MED-03, 2026-10-08)

- `@doulisha/storage` builds every image URL at render time from the stored public id, per display slot (spec 2.5): event cover 16:9 at fixed quality 90 without chroma subsampling, cards 4:3, gallery, avatars, logos, thumbnails, share images and Open Graph. Widths 320 to 2560 capped at the original, resizing that never enlarges, automatic format, crops in original pixels (ADR 0026).
- Signing of uploads and private downloads, and checking of Cloudinary's upload answers, without the Cloudinary package.
- `@doulisha/storage/delivery` has no Node APIs, for client components.

### Added: Cloudinary configuration for images (MED-01, 2026-10-08)

- Spec v2.1 is the reference; only items marked P are built (Q29).
- New variables `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (server only) and `CLOUDINARY_UPLOAD_FOLDER`. With the three keys set, the app uses Cloudinary; without them, local disk (ADR 0026). Setting only some keys stops the app with a clear error.
- `STORAGE_PROVIDER` accepts `local` or `cloudinary` and is optional.
- The unused R2 placeholders are removed from `.env.example`: Cloudinary replaces R2 (ADR 0026).

### Changed: design system v2 and full UI redesign (2026-09-30)

- **One design system on every screen** (ADR 0025), on the same palette: warm white cards, a radius scale (inputs 14 px, cards 20 px, hero and dialogs 28 px, pill buttons), soft warm shadows, and one status palette (`Badge` tones and `statusTone`) for events, bookings and payments in both themes. New contrast tests for every status on its tint.
- **Shared building blocks:** page header, container widths, back link, section heading, stat cards, card, filters panel, page skeletons, inline leaf and hills decorations; pill buttons with `accent` and `soft` variants; one field style for inputs, textareas and selects; dialogs as bottom sheets on phones.
- **Redesigned screens:**
  - shell: header with the current page highlighted, mobile menu, footer;
  - public pages: home, explore (filters folded behind a button on phones), the event page (fact tiles, a ticket-like booking card), checkout (numbered steps);
  - after booking: "My tickets" (ticket stubs), the ticket page;
  - accounts: sign-in and sign-up (a brand panel beside the form on large screens), "Mon compte";
  - social: the feed, invitations and RSVP, messages and chat, member and organizer pages, the event wall;
  - legal pages, with an "On this page" list.
- **Organizer space:**
  - the dashboard, with stat cards;
  - event management, after the founder's mockup: cover, stat tiles, fill bar, a "⋯" menu for exports, duplicate and cancel, attendee cards, booking sources and sharing;
  - the create-event wizard, after the founder's mockup: side stepper, "Step 2 of 7", option cards, cover drop zone;
  - payments inbox, check-in, profile editor and template picker.
- **States:** loading skeletons shaped like the page on Explore, the feed, messages and the list of private invitations; error and 404 pages offer a way home; empty states with icons.
- **Private invitation form:** the founder's draft layout, with every text translated (fr, en, ar).
- The radio dot is centred in Arabic too; the dialog and sheet close buttons and the logo link have translated labels.

### Added: mobile app sign-in (2026-09-29)

- The auth endpoints accept the mobile app (Better Auth's Expo plugin, ADR 0023): sessions for the app, and Google or Facebook sign-in that returns to the app through `doulisha://`.
- Better Auth 1.7.6.
- **`packages/api-types`** (ADR 0024): the API types (`AppRouter`, `RouterInputs`, `RouterOutputs`) bundled into one committed file for the mobile app; CI checks it matches the routers.

### Added: Phase 4b, event wall and safety (2026-09-29)

- **Event wall** (SOC-04, SOC-05) on public and unlisted events: posts with up to 4 photos, comments and reactions (👍 ❤️ 🔥 👏 😂); authors and organizers can delete. Visitors read it; members take part.
- **Report** (TRS-03): events, posts, comments, members, organizers and chat messages, with a reason; stored for the moderation queue of Phase 5.
- **Block** (TRS-03): from a post, comment, chat message or member page. You no longer see that person's posts, comments and messages, and they can no longer write to you. "Mon compte" lists blocked people.
- **Member pages** (`/members/{id}`), linked from wall and chat names, and **privacy settings** in "Mon compte" (ACC-06): profile public or private; events attended visible to everyone or only to you.
- Private events proven absent from listings, search, feed and sitemap (TRS-06).
- No age restrictions beyond the minimum age an organizer states (OPEN_QUESTIONS Q28).
- Posting a message or a wall post while an earlier load was still running no longer shows the old list.

### Added: Phase 4a, following and chat (2026-09-29)

- **Follow organizers** (SOC-01): Follow button and follower count on organizer pages, which now also list the events they organized.
- **"Mon fil"** (`/feed`, SOC-03): upcoming events of the organizers you follow, and organizers to follow.
- **Chat** (ADR 0021): "Poser une question à l'organisateur" on event pages opens a private conversation with the organizer's team (COM-05); private events get a group chat for the host and the guests going or maybe, guests without an account included (COM-06). "Messages" (`/messages`) lists every conversation with unread counts; a dot on the avatar and a count in the menu show new messages. Conversations update every few seconds while open.
- Friend requests are postponed by founder decision (OPEN_QUESTIONS Q27).

### Changed: production database (2026-09-29)

- Production deployments apply the database migrations and add missing categories and templates by themselves (`db:deploy`, ADR 0020); the live site moves from the `dev` database to `production` (OPEN_QUESTIONS Q26).
- `ADMIN_EMAILS` gives the admin role to those verified addresses when they sign in.

### Added: social sign-in and sharing (2026-09-29)

- **Google and Facebook sign-in and sign-up** (ADR 0019). New accounts finish setup without a password (city, participant or organizer). Facebook accounts without an email get a placeholder address.
- **"Mon compte → Moyens de connexion"** (`/account`, in the avatar menu): phone, email, password (with "Add"), and Google / Facebook to connect or remove. The last way to sign in can never be removed.
- **Safer linking:** Google or Facebook never attaches itself to an existing account because the email matches; the person connects it from "Mon compte" while signed in, and a clear message explains this at sign-in.
- **Story sharing:** on phones, "Share" under the story, post or invitation image opens the share sheet with the image and the tracked link (Instagram Stories, TikTok, WhatsApp…). On computers the image downloads and the link is copied.
- **Draft Privacy, Terms and data deletion pages** in French, Arabic and English, naming Doulisha and bouhelii.hedi@gmail.com as the contact; `/data-deletion` is new and linked from the footer.
- `docs/SOCIAL_SIGN_IN_SETUP.md`: the founder's step-by-step guide for the Google and Facebook apps.

### Fixed: Vercel build (2026-09-29)

- The Vercel build failed with "Invalid environment variables": Turborepo's strict mode hid the project variables from `next build`. They are now declared in `turbo.json`.

### Changed: manual payments and event setup (2026-09-28)

- **D17 and transfer bookings are reservations (ADR 0018):** no QR code or PDF until the organizer confirms the payment. The buyer has 48 hours to pay (never later than 12 hours before the event; OPEN_QUESTIONS Q25); sending a receipt pauses the clock; unpaid reservations expire and their places go to the waitlist. Payment instructions ask the buyer to write their booking reference in the payment message.
- **Payments inbox** for organizers (`/organizer/payments`, and a "Payments" tab on each event): receipts to verify shown inline with the expected amount, confirm with a transaction number, refuse with a reason the buyer sees (24 hours to send another), one more day, cancel a reservation. Badge in the navigation and a banner on the dashboard.
- **Buyer messages** (SMS, or email without a phone) when a payment is confirmed, a receipt refused or a reservation cancelled, in the language of the booking.
- **"Mark as paid" no longer bypasses a receipt:** it is refused while a receipt waits for review, and the attendee list shows "Verify the receipt" instead. Marking a D17 or transfer as paid asks for confirmation of the amount.
- **Cash at the door:** scanning an unpaid cash ticket shows the amount to collect, with one button "Collected, check in".
- **Guest PDF tickets** now download once, as soon as the ticket exists (also after the organizer confirms a D17 payment).
- **Tickets step of the wizard:** a new event starts with one ticket; only the price is needed. Other options (kind, quantity, people per ticket) are folded away; free events show no ticket editor.
- **Template details on the event page:** distance, difficulty, line-up and other template fields now appear in the "About" tab. The concert field "Programmation" is renamed "Artistes / line-up" with a hint. New script `pnpm db:sync-templates` updates existing template rows.
- **Back office on phones:** the data explorer no longer overflows the screen; its table list scrolls sideways.
- **Arabic wording:** "وصل" is used for every payment receipt (it mixed "وصل" and "إيصال"); the scanner button reads "تأكيد الدخول" instead of "تسجيل الدخول" (sign in).

### Added: PDF tickets (2026-09-28)

- Guests who book without an account get their ticket as a PDF, downloaded automatically after booking or paying: logo, event, date, place, pick-up point, holder, payment status and one QR code per person, in the interface language (Arabic included). Everyone can download it again from the ticket page (ADR 0017).
- The share-image code is shared with the PDF (`server/og-kit.tsx`).
- The checkout order summary no longer repeats its test id on phones and desktop.

### Changed: Phase 2 founder review (2026-09-25)

- **Accounts (ADR 0016):**
  - Separate sign-up and sign-in. Sign-up: participant or organizer, then a phone or email code, then name, city and password.
  - Sign-in with phone or email and password; "Receive a code instead" as a fallback; forgot-password by code.
  - Email codes replace magic links.
  - A guest who booked and then signs up keeps their orders and tickets (the link used to fail on them).
- **Organizers:**
  - Organizer sign-up creates a profile prefilled from the account, then a three-step onboarding: who you are, what you organize, contact and payment.
  - Profiles gain a cover, logo, contact phone and email, Facebook / Instagram / TikTok / website links, up to 12 photos of past events, and D17 / bank details for buyers.
  - The profile tab shows the profile as participants see it, with an edit mode; a public page `/organizers/{slug}` lists upcoming events. Event pages link to it.
  - "Become an organizer" for existing members.
- **Booking:**
  - Redesigned checkout: labelled steps, summary always visible, bottom action bar on phones, payment methods as cards, and "Continue" explains what is missing.
  - After choosing D17 or a transfer, the ticket page shows only that method: the organizer's number or RIB (copy button) and the receipt upload. "Pay differently" switches method on request.
  - Redesigned ticket page (next-step card, ticket-style QR cards) and "My tickets" (upcoming / past).
- **Create an event:** a first choice between a public event and a private invitation, then large template cards with photos and descriptions.
- **Navigation:** "My tickets" is hidden from visitors; "Create account" next to "Sign in".
- **Security:** social links accept only http(s) addresses; organizer images are ownership-checked upload keys, like event covers.

### Added: Phase 2, events, booking, payments, organizers and sharing (2026-09-25)

- **Event creation (EVT-01..09):**
  - "What are you organizing?" picker, then a seven-step wizard driven by the template: basics and cover, date and place, template fields, tickets, logistics, brief, publish.
  - Auto-saved drafts, publish checks shared with the server, duplicate, cancel with full refunds.
  - Admins edit templates as validated JSON at `/admin/templates`.
- **Discovery (DSC-01..05):**
  - Explore filters: when, price, for whom, places left, near me (URL parameters, work without JavaScript).
  - Home rails: tonight, this weekend, near me, and an "organize something" section.
  - Event pages: booking button (book, join the waitlist, closed), JSON-LD `Event`, canonical and language alternates, share image as the preview, `noindex` for unlisted events.
  - `sitemap.xml` (public upcoming events only) and `robots.txt`; Terms and Privacy placeholder pages.
- **Booking and tickets (TKT-01..05):**
  - Three-step checkout for members and guests: ticket types, deposit, details per person, pick-up point, questions, payment method.
  - Row-locked stock with 15-minute holds and a waitlist whose offers last 24 hours; proven by an integration test (50 parallel bookings, 10 places, exactly 10 sold).
  - "My tickets" with status, amounts due, QR codes, calendar file, receipt upload and cancellation under the refund policy.
- **Payments (PAY-01..04):** mock online gateway with signed, idempotent webhooks; D17, bank transfer and cash confirmed by the organizer or by an approved receipt; refunds; double-entry ledger.
- **Organizer tools (ORG-01, PRT-01..05, LOG-01):** dashboard (fill rate, collected, pending, sources), organizer profile, attendee list with payment status, notes and search, manual bookings, receipt and refund review, waitlist, door check-in by camera or code, Excel export and a print view for PDF.
- **Private events (INV-01..03):** quick invitation form, link to share on WhatsApp, RSVP without an account (going, maybe, can't come, +1s, food notes); the guest list is shown only to the host and to guests who answered.
- **Sharing (SHR-01..04):** WhatsApp, Facebook, Messenger, copy link and share sheet with `utm_source`; generated share images (link preview, square post, story, invitation card) in three languages, Arabic included; bookings by source for organizers.
- **Packages:** `packages/payments` (mock and manual providers) and `packages/storage` (upload policies, signed tokens, local provider).
- **Tests:** unit tests for pricing, availability, refund policy, ledger, publish checks, dates, Arabic shaping, wizard conversions and upload ownership; Playwright E2E for the Phase 2 flow in Arabic, French and English, and for private invitations.
- **Docs:** API reference for every router, ADRs 0011–0015, open questions Q14–Q20.

### Security (2026-09-25)

- Event covers were free URLs that the share-image route fetched from the server. Forms now send the upload key, the API accepts only the member's own cover uploads, and the route reads covers from disk only.

### Added: Phase 1, data, auth, i18n and design system (2026-09-24)

- **Database (`packages/db`):**
  - Drizzle schema for the 41 MVP tables (identity and social, event engine, commerce), UUID v7 ids from Postgres 18, geography points, trigram search index.
  - Migrations: extensions (`postgis`, `pg_trgm`, `unaccent`, `immutable_unaccent`) and the initial schema, applied to the new Neon `dev` branch.
  - Tunisian seed data: organizers, members, 13 events (including a past event, a draft and a private birthday), orders in every payment state.
- **Templates:** category and template catalogue (spec 6.2) with Zod validation of `events.details`.
- **Auth (`packages/auth`):** Better Auth with phone OTP sign-up, email magic link, optional Google, Facebook and Apple, guest sessions, roles, profile creation; mock SMS and email with a dev outbox.
- **API (`packages/api`):** tRPC context, public/protected/role procedures, one error format, permission helpers, and procedures for health, me, categories, cities, upcoming events, event page and the admin data explorer.
- **i18n:** Arabic, French and English messages, `/ar`, `/fr`, `/en` routing with RTL for Arabic, TND and Africa/Tunis formatters.
- **Design system:** tokens from the founder's UI template (palette, Playfair Display + Inter, Amiri + IBM Plex Sans Arabic), light and dark themes, WCAG AA tests, shadcn/ui made RTL-safe, and the base components.
- **Web app:** home, explore, event page, sign-in, admin data explorer, dev outbox and component gallery, following the template.
- **Tests:** unit tests for formatters, validators, templates, tokens, permissions and listing rules; Playwright E2E for the Phase 1 acceptance on desktop and mobile.
- **CI:** migration check, build without secrets, E2E on a Neon branch per pull request (enabled once secrets exist).
- **Docs:** DATABASE, API, UX_GUIDELINES, DEPLOYMENT, ADRs 0007–0010, open questions Q11–Q13.
- **Brand:** the founder's logo and symbol replace the placeholder mark in the header, footer and sign-in page, and generate the favicon, browser icon and Apple touch icon.

### Changed: web-only repository and Neon link (2026-09-24)

- **Mobile removed:** this repository is now the web application only (ADR 0006).
  - Removed `apps/mobile` and the Expo ESLint preset.
  - The mobile app will be a separate project.
- **pnpm layout:** back to the default isolated `node_modules` layout (`nodeLinker: hoisted` is no longer needed).
- **Neon linked:** project `Doulisha` (`delicate-brook-47760427`), branch `production`, database `Doulisha`.
  - Connection strings are in the root `.env.local`, which is gitignored.
  - Neon agent skills are committed in `.claude/skills/`.
- **Documentation:**
  - Updated `README.md`, `CLAUDE.md` and `docs/ARCHITECTURE.md`.
  - Recorded the decisions on Q1, Q2, Q3 and Q7 in `docs/OPEN_QUESTIONS.md`.
  - Decided Q9 (keep aws-us-east-2, with Vercel functions in `cle1`) and Q10 (self-managed Better Auth).

### Added: Phase 0, audit and foundations (2026-09-23)

- **Monorepo:** pnpm 12 workspaces with a version catalog, and Turborepo tasks for `dev`, `build`, `lint`, `typecheck` and `test`.
- **`packages/config`:**
  - strict tsconfig bases (`base`, `library`, `nextjs`);
  - ESLint 9 flat presets (`base`, `next`, `expo`) with type-aware rules, no `any`, and a description required on every disable comment;
  - Prettier.
- **`apps/web`:** Next.js 16 with Tailwind CSS 4, a Zod-validated `env.ts`, and a placeholder home page in French.
- **`apps/mobile`:** Expo SDK 57 with Expo Router.
  - A minimal placeholder screen.
  - The app ID `tn.doulisha.app` and the `doulisha://` deep-link scheme.
- **Empty packages:** `db`, `api`, `auth`, `validators`, `ui-tokens`, `templates`, `payments` and `notifications`.
- **`packages/i18n`:** locale list (`ar`, `fr`, `en`), a default locale, and RTL detection, with tests.
- **CI:** a GitHub Actions workflow that runs format check, lint, typecheck, test and build.
- **Documentation:**
  - `README.md` and `CLAUDE.md`;
  - `docs/ARCHITECTURE.md`, with Mermaid diagrams;
  - `docs/AUDIT.md` and `docs/OPEN_QUESTIONS.md`;
  - ADRs 0001 to 0005;
  - `.env.example`.
