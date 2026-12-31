# Founder actions

Things only the founder can do. Until then, each feature runs on a mock or stays off. Set keys in Vercel → Settings → Environment Variables, never in the repository.

## Blocking the pilot

| #   | Action                                                                                                                            | Unblocks                                                             |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1   | Review `develop` on its Vercel preview, then merge it into `main`                                                                 | Every fix reaches the live site                                      |
| 2   | Buy the domain (F-08)                                                                                                             | Sending e-mail, final links                                          |
| 3   | Create a Resend account, add its DNS records (SPF, DKIM) to the domain, set `RESEND_API_KEY` and `EMAIL_FROM`                     | Sign-in codes by e-mail, booking confirmations (J1, J3, F-05), ready |
| 3b  | Set `CRON_SECRET` (`openssl rand -base64 32`) for Production, and check that the project's Root Directory on Vercel is `apps/web` | Reminders the day before, expired reservations (F-05), ready         |
| 4   | Choose an SMS provider for Tunisia                                                                                                | Sign-in codes by phone (J1)                                          |
| 5   | Test J1 to J7 on an Android phone and an iPhone                                                                                   | F-03                                                                 |

### Check the place counts once, after merging

An expired waitlist offer could free a place on the wrong event (fixed on `develop`, 2026-12-29). This read-only query, in the Neon SQL editor on the `production` branch, lists events whose count is wrong. No rows means nothing to do; otherwise send the result to Claude before changing anything.

```sql
select e.id, e.title, e.capacity, e.places_taken,
       coalesce(sum(b.places) filter (where b.status in ('held', 'offered', 'confirmed')), 0) as real_places
from events e left join bookings b on b.event_id = e.id
group by e.id
having e.places_taken <> coalesce(sum(b.places) filter (where b.status in ('held', 'offered', 'confirmed')), 0);
```

## Before inviting organizers

| #   | Action                                                                                                                                                | Unblocks                                                                                                  |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 6   | Confirm the three Cloudinary keys and `CLOUDINARY_UPLOAD_FOLDER` are set for Production and Preview; share dev keys in the local `.env.local`         | Media tests T1, T2, T10                                                                                   |
| 7   | Create a Sentry project (region EU), set its address as `NEXT_PUBLIC_SENTRY_DSN`                                                                      | Error tracking (F-04), ready                                                                              |
| 8   | Create a PostHog project (region EU), set its key as `NEXT_PUBLIC_POSTHOG_KEY`                                                                        | Funnels (F-04), ready                                                                                     |
| 9   | Create contact@ and support@ addresses, then set `NEXT_PUBLIC_SUPPORT_EMAIL`                                                                          | Replaces the personal address in the legal pages (F-08)                                                   |
| 10  | Have a lawyer review the Terms, the Privacy page and the organizer agreement (law 2004-63, INPDP declaration, travel-agency licence question)         | F-09                                                                                                      |
| 11  | Have a native speaker read the Arabic texts                                                                                                           | Launch quality                                                                                            |
| 11b | Turn on the weekly places import (steps below), after merging into `main`                                                                             | Places in the wizard and the Planner (PLC-01), ready                                                      |
| 11c | Choose a photo of your own, or with a licence that allows it, for the "With kids" tile of the Planner                                                 | The eighth picture tile (REC-01); an icon stands in until then                                            |
| 11d | Optional: choose an AI provider, set a spending limit on its site, then set `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY` in Vercel (see `.env.example`) | Sentences the word lists miss, and opening lines for captions (AI-01), ready. Everything works without it |

### Turn on the places import

1. In the Neon SQL editor, on the `production` branch and the `Doulisha` database, create a role that can only touch the catalog (choose your own password):

   ```sql
   create role places_import login password 'CHOOSE_A_LONG_PASSWORD';
   grant usage on schema public to places_import;
   grant select, insert, update on places, place_imports to places_import;
   ```

2. On GitHub, Settings → Secrets and variables → Actions: add the secret `PLACES_DATABASE_URL` (the production connection string with this role and password) and the variable `PLACES_IMPORT` with the value `on`.
3. Actions → Refresh the places catalog → Run workflow, once. It then runs every Monday.

## For Google Maps

Everything works without it, with our own catalog. With it, places have photos, ratings, reviews and street addresses.

1. In the Google Cloud console, create a project and turn billing on. Set a budget alert.
2. Enable **Maps JavaScript API**, **Places API (New)** and **Geocoding API**, and nothing else.
3. Create a first key for the **server**: API restrictions = Places API (New) and Geocoding API. In Vercel, `GOOGLE_MAPS_SERVER_KEY`, marked sensitive.
4. Create a second key for **browsers**: API restriction = Maps JavaScript API; website restrictions = your site's address and `http://localhost:3000/*`. In Vercel, `NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY`.
5. In Map management, create a map ID (JavaScript, vector): `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID`.
6. Choose the most to spend per day: `GOOGLE_MAPS_DAILY_BUDGET_USD` (5 by default), then redeploy.
7. Try the Where step of the Planner and the place of a new event. No real call to Google has been made before this.
8. Have two points confirmed: keeping the address Google gives for an event's venue, and the new sentence of the privacy page.

## For Travel Advisor (a test)

Off unless you turn it on. Without it, everything works with our own catalog.

1. **Do not turn it on for the live site** before question 8 in [questions-for-founder.md](questions-for-founder.md) is answered.
2. To test on your computer, put `TRAVEL_ADVISOR_ENABLED=true` and `RAPIDAPI_KEY` in `.env.local`, then restart the app. `RAPIDAPI_HOST` can stay out.
3. `TRAVEL_ADVISOR_MONTHLY_LIMIT` is 400 by default. A visit costs 3 to 6 requests, so this is about 80 to 130 visits a month. Your demo uses the same quota.
4. Apply for Tripadvisor's official Content API if you want these places for the public.

## For WhatsApp alerts

| #   | Action                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Unblocks       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| 12  | Create and verify the Meta business account and register a number that has no WhatsApp account                                                                                                                                                                                                                                                                                                                                                         | WAP-02         |
| 12b | In WhatsApp Manager, create the six templates of `docs/whatsapp-templates.md` (have the Arabic read first) and wait for their approval                                                                                                                                                                                                                                                                                                                 | WAP-02         |
| 12c | In Vercel, set `WHATSAPP_TOKEN` (permanent token of a system user with `whatsapp_business_messaging`), `WHATSAPP_PHONE_NUMBER_ID`, then `WHATSAPP_ENABLED=true`. Link your own number on `/organizer/profile` and make a test booking. Meta charges per message: check its price for Tunisia first                                                                                                                                                     | WAP-02         |
| 12d | For questions by WhatsApp: in Vercel, set `WHATSAPP_APP_SECRET` (Meta app, Settings, Basic) and `WHATSAPP_VERIFY_TOKEN` (any long random word), then redeploy. In the Meta app, WhatsApp, Configuration, enter `https://<your site>/api/whatsapp` and the same word, and subscribe to `messages`. Then write « combien de confirmés samedi ? » from your linked number. Have the lawyer read the privacy page: participants' names go through WhatsApp | WAP-01, WAP-03 |

## Optional

| #   | Action                                                                                                   | Unblocks                                |
| --- | -------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 13  | Add `NEON_API_KEY`, `BETTER_AUTH_SECRET_CI` (secrets) and `NEON_PROJECT_ID` (variable) to GitHub Actions | Journey tests on every pull request     |
| 14  | Protect `main` on GitHub: require a pull request and passing checks                                      | Stops a failing build from being merged |
| 15  | Decide whether the repository should stay public: the specification and pricing are readable by anyone   | Confidentiality                         |
