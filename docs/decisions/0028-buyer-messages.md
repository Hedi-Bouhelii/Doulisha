# ADR 0028: Messages to buyers

- **Status:** accepted
- **Date:** 2026-12-30

## Context

F-05 asks for real e-mails, a message for every step of a booking, and scheduled jobs. The free Vercel plan runs scheduled jobs once a day. Many guests give only a phone number, and no SMS provider is chosen yet.

## Decision

- **E-mail goes through Resend** by a plain HTTP call, without a new dependency. It is chosen when `RESEND_API_KEY` is set. SMS stays on the mock.
- **Production never uses the mock senders:** they wrote phone numbers and sign-in codes to the server logs. A channel without a provider logs "not sent" and nothing else.
- **A notice goes to every channel that works** and that the buyer gave. E-mails that confirm a place carry the QR codes as images, because a guest can only open the ticket page in the browser they booked with. An address hidden until booking is sent to confirmed buyers only.
- **A message never makes the action fail.** Errors are logged; the booking stands.
- **New date or place:** the editor saves while the organizer types, so nothing is sent at once. `events.announced` keeps what participants were last told; the organizer presses "Tell participants", and the daily job does it the next morning otherwise. Undoing the change clears it. The organizer sees how many people left no contact that works.
- **One daily job** (`/api/cron/daily`, 07:00 UTC, `CRON_SECRET`) frees the places of lapsed reservations and offers, announces pending changes, and reminds confirmed buyers the day before. `notification_log` holds one row per reminder: running the job twice sends nothing twice, and a failed message is tried again by the next run.

## Consequences

- Lapsed places are still freed at the next booking too; the job only covers events nobody visits.
- A trip that starts early is reminded the morning before, not a fixed number of hours before.
- To undo the migration: `drop table notification_log; alter table events drop column announced;`. Both are new and hold nothing else.
