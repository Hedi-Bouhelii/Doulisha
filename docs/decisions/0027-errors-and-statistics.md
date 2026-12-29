# ADR 0027: Error reports and statistics without personal data

- **Status:** accepted
- **Date:** 2026-12-30

## Context

F-04 asks for Sentry (errors) and PostHog (funnels). The privacy page promises no tracking cookies, and guest lists, phone numbers and booking references must stay on Doulisha.

## Decision

- **Both are off without their key**, and visitors then download nothing for them.
- **Sentry** (`@sentry/nextjs`) reports errors only: no traces, no session replay. In the browser its code (600 KB) loads only with the first error, never on a normal visit. Since version 11 it collects cookies, form contents, user details and variable values by default: all of it is turned off, and `lib/scrub.ts` also removes invitation tokens, booking references, query strings, e-mail addresses, phone numbers and the values quoted by database errors.
- **PostHog** receives events from our server, not from a script in the page: no cookie, no visitor address. Accounts appear as a keyed hash. Visitors appear as a random id kept for the browser tab (`sessionStorage`), joined with the account when they book.
- Services call `track(deps, event)`; the type of an event has no field for personal data.

## Consequences

- No page views, heat maps or recordings in PostHog.
- An error report says what broke and where, not who had it.
- The privacy page must name Sentry and PostHog before their keys are set on the live site (founder action).
