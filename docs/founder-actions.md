# Founder actions

Things only the founder can do. Until then, each feature runs on a mock or stays off. Set keys in Vercel → Settings → Environment Variables, never in the repository.

## Blocking the pilot

| #   | Action                                                                                                                                                           | Unblocks                                                             |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1   | Review `develop` on its Vercel preview, then merge it into `main`                                                                                                | Every fix reaches the live site                                      |
| 2   | Buy the domain (F-08)                                                                                                                                            | Sending e-mail, final links                                          |
| 3   | Create a Resend account, add its DNS records (SPF, DKIM) to the domain, set `RESEND_API_KEY` and `EMAIL_FROM`; name Resend in the Privacy page first (action 10) | Sign-in codes by e-mail, booking confirmations (J1, J3, F-05), ready |
| 3b  | Set `CRON_SECRET` (`openssl rand -base64 32`) for Production, and check that the project's Root Directory on Vercel is `apps/web`                                | Reminders the day before, expired reservations (F-05), ready         |
| 4   | Choose an SMS provider for Tunisia                                                                                                                               | Sign-in codes by phone (J1)                                          |
| 5   | Test J1 to J7 on an Android phone and an iPhone                                                                                                                  | F-03                                                                 |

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

| #   | Action                                                                                                                                        | Unblocks                                                |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| 6   | Confirm the three Cloudinary keys and `CLOUDINARY_UPLOAD_FOLDER` are set for Production and Preview; share dev keys in the local `.env.local` | Media tests T1, T2, T10                                 |
| 7   | Create a Sentry project (region EU), set its address as `NEXT_PUBLIC_SENTRY_DSN`; first name Sentry in the Privacy page (action 10)           | Error tracking (F-04), ready                            |
| 8   | Create a PostHog project (region EU), set its key as `NEXT_PUBLIC_POSTHOG_KEY`; first name PostHog in the Privacy page (action 10)            | Funnels (F-04), ready                                   |
| 9   | Create contact@ and support@ addresses                                                                                                        | Replaces the personal address in the legal pages (F-08) |
| 10  | Have a lawyer review the Terms, the Privacy page and the organizer agreement (law 2004-63, INPDP declaration, travel-agency licence question) | F-09                                                    |
| 11  | Have a native speaker read the Arabic texts                                                                                                   | Launch quality                                          |

## For WhatsApp alerts

| #   | Action                                                                                       | Unblocks |
| --- | -------------------------------------------------------------------------------------------- | -------- |
| 12  | Create and verify the Meta business account, register a number, submit the message templates | WAP-02   |

## Optional

| #   | Action                                                                                                   | Unblocks                                |
| --- | -------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 13  | Add `NEON_API_KEY`, `BETTER_AUTH_SECRET_CI` (secrets) and `NEON_PROJECT_ID` (variable) to GitHub Actions | Journey tests on every pull request     |
| 14  | Protect `main` on GitHub: require a pull request and passing checks                                      | Stops a failing build from being merged |
| 15  | Decide whether the repository should stay public: the specification and pricing are readable by anyone   | Confidentiality                         |
