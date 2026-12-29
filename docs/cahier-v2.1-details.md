# Details carried over from cahier v2.1 (8 October 2026)

`cahier-des-charges.md` (v2.2) refers to these items by ID. They are copied here so the full definitions live in the repo.

## Fix list for the deployed version (F-01 to F-13)

P0 = blocks the pilot, fix first · P1 = fix before inviting organizers · P2 = fix during the pilot.

| ID   | Problem                                                                                  | Fix                                                                                                                                                                | Prio |
| ---- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| F-01 | Images uploaded at full quality come back pixelated                                      | Implement the media module (MED) below: Cloudinary, signed direct upload, delivery rules, no double optimization; pass MED tests T1–T10                            | P0   |
| F-02 | Demo events with invented attendance shown as real (e.g. "Live Music Night · 252 going") | Remove them or show a visible "Example" badge; never display fake "going" counts                                                                                   | P0   |
| F-03 | Critical journeys never tested end to end                                                | Run journeys J1–J7 on Android Chrome and iOS Safari; log failures; fix blockers                                                                                    | P0   |
| F-04 | No error tracking or product analytics                                                   | Sentry (errors) and PostHog (funnels: event created, published, link opened, booking started, booking confirmed, proof validated, ticket scanned)                  | P0   |
| F-05 | Transactional e-mails not verified                                                       | Booking received, payment validated (with QR), reminder D-1, event changed/cancelled; sent from the domain with SPF/DKIM                                           | P0   |
| F-06 | Share-link preview image and text not verified                                           | Open Graph image, title and description for every event; test WhatsApp, Instagram DM, Facebook, Messenger                                                          | P0   |
| F-07 | "Trending" repeats the same events; empty sections                                       | Deduplicate; hide a section with fewer than 3 items; empty state with "Create an event"                                                                            | P1   |
| F-08 | vercel.app domain; personal contact e-mail in Terms                                      | Connect the final domain when bought (see decisions.md); contact@/support@ addresses                                                                               | P1   |
| F-09 | Terms incomplete for organizers and private events                                       | Add organizer data duties, private-event and guest-list privacy, law 2004-63 reference, refund responsibility; short organizer agreement accepted at first publish | P1   |
| F-10 | No feedback channel for organizers                                                       | "Report a problem / suggest" button in the organizer dashboard                                                                                                     | P1   |
| F-11 | /providers returns 404                                                                   | Keep unlinked; returns as a directory later                                                                                                                        | P1   |
| F-12 | Arabic UI: city names in Latin script; FR route to double-check                          | Translate city names; check every page in FR and AR                                                                                                                | P2   |
| F-13 | Explore renders client-side ("Loading…")                                                 | Server-render the list for speed and SEO                                                                                                                           | P2   |

## Organizer journeys J1–J7 (definition of "ready" for the pilot)

All on a mid-range Android phone (Chrome) and an iPhone (Safari), in French and Arabic, over 4G, with no blocking error in Sentry.

| #   | Journey                         | Passes when                                                                                                                                                                                                                                             |
| --- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| J1  | Organizer sign-up               | Phone OTP or e-mail login works; organizer profile (name, logo, bio, contact, socials) saved and visible on a public page                                                                                                                               |
| J2  | Create and publish a paid event | From a template (hike, workshop/class, generic) in under 10 minutes: sharp cover image, dates, place or meeting point, capacity, ticket types, deposit + balance, cancellation policy; publish; copy the WhatsApp/Instagram link with a correct preview |
| J3  | Participant books from the link | Opens on phone without installing anything; books in under 2 minutes; chooses D17 / bank transfer (uploads proof) or pay at the door; receives an e-mail confirmation with a booking reference                                                          |
| J4  | Organizer manages attendees     | Sees each attendee with payment status (pending / deposit / paid / refunded); validates a proof in one tap, which issues the QR ticket; adds a person who booked by phone; exports Excel and PDF; sends a message to all attendees                      |
| J5  | Check-in on the day             | Scans QR codes from the organizer's phone; duplicate scans rejected; live count present / absent; manual check-in by name                                                                                                                               |
| J6  | Cancellation and refund         | Participant cancels within policy; organizer marks the refund; attendee list and capacity update; waitlist offered if enabled                                                                                                                           |
| J7  | Private invitation              | Host creates a private event in under 2 minutes, shares a WhatsApp link; guests RSVP (going / maybe / not going, +1) without an account; host sees the guest list; event never appears in search                                                        |

## Media module (MED) — full rules

### Upload and delivery flow

1. The browser asks a server route (e.g. `POST /api/media/sign`) for a signature; the route checks the user is logged in and allowed to edit the target.
2. The browser uploads the **original file bytes** directly to Cloudinary with that signature. No canvas, no compression library, no resizing in between.
3. Cloudinary returns `public_id`, `version`, width, height, format and bytes; the server stores them in a Media row.
4. The database stores the `public_id` and metadata, **never a transformed URL**. Display URLs are generated at render time per display slot.
5. Cropping is stored as coordinates relative to the original and applied at delivery.

```
Media { id, owner_id, event_id?, kind: cover | gallery | avatar | logo | proof | poster,
        public_id, version, width, height, format, bytes, checksum_sha256,
        crop: { x, y, w, h } | null, alt_text, created_at }
```

Payment proofs use a **private** folder with authenticated delivery: only the trip's organizers and admins can see them.

### Display slots

| Slot                | Rendered width | Requested widths      | Crop                               | Quality     |
| ------------------- | -------------- | --------------------- | ---------------------------------- | ----------- |
| Event page cover    | up to 1,200 px | 1280 / 1920 / 2560    | fill 16:9 (or limit)               | q_auto:best |
| Event card          | ≈ 360–420 px   | 480 / 800 / 960       | fill 4:3                           | q_auto:good |
| Gallery full screen | viewport       | 1280 / 1920 / 2560    | limit                              | q_auto:best |
| Avatar / logo       | 48–96 px       | 96 / 192 / 288        | fill 1:1, face gravity for avatars | q_auto:good |
| Share post / story  | —              | 1080×1080 / 1080×1920 | fill                               | q_90        |
| Open Graph preview  | —              | 1200×630              | fill                               | q_90        |

### Likely causes of the current pixelation (check in this order)

1. Next.js `<Image>` re-compresses at quality 75 and/or has no `sizes`, so a small width is served and stretched.
2. A thumbnail or fixed small transformation URL is displayed in a large container.
3. A crop component exports at on-screen size or as low-quality JPEG before upload.
4. A storage service's on-the-fly transform applies a default quality or maximum width.
5. An upload preset or library resizes or compresses "to save space".
6. The URL stored in the database is already a transformed (small) version.

### Acceptance tests T1–T10

| #   | Test                                             | Pass condition                                                                          |
| --- | ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| T1  | Upload a 4000×3000 JPEG with small text          | Provider reports the same width, height and size as the source                          |
| T2  | Download the original back                       | SHA-256 identical to the uploaded file                                                  |
| T3  | Event page, desktop 1440 px, 2× screen           | Delivered cover's natural width ≥ 2 × rendered width (or the original width if smaller) |
| T4  | Event card, iPhone 390 px, 3× screen             | Natural width ≥ 2 × rendered width; text in the cover readable                          |
| T5  | Visual comparison at 200% zoom                   | No visible blocks, halos or blur vs the original resized to the same size               |
| T6  | Network panel on any page                        | No `/_next/image` request for a Cloudinary image                                        |
| T7  | Crop a 3000 px photo to a square avatar          | Sharp at 2×; no new file uploaded; crop editable later                                  |
| T8  | Upload a 12 MB HEIC from an iPhone               | Correctly oriented on Android and iOS                                                   |
| T9  | Share the event on WhatsApp                      | Preview image sharp, correct crop                                                       |
| T10 | Open a private payment-proof URL as another user | Access denied                                                                           |
