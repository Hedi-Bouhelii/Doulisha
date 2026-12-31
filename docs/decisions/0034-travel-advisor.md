# 0034: Tripadvisor places through Travel Advisor, as a test

- Status: accepted for a test (decision D13); off on the live site until question 8 in `docs/questions-for-founder.md` is answered
- Date: 2026-12-31

## Context

The OpenStreetMap catalog has almost no photos or ratings and few indoor places. Google Maps (ADR 0033) waits for its keys. The founder tried "Travel Advisor" on RapidAPI, which sells Tripadvisor's data: photos and ratings for every group of activities tried. It is published by a third party, not by Tripadvisor, and the plan has about 500 requests a month.

## Decision

- **Order:** Google when its keys are set, then Travel Advisor, then our catalog. A list has one source. Under three places from Travel Advisor, the catalog answers instead when it has as many close by.
- **Off by default.** `TRAVEL_ADVISOR_ENABLED=true` and `RAPIDAPI_KEY` are both needed. The key stays on the server.
- **One table says what suits an activity:** `activity-places.ts` gives 19 of the 33 activities a category, most with a `type` that narrows it (beaches, bowling, cinemas). The other 14 have no fitting one and go to the next source.
- **Asked only around a town or a position**, within 15 km. A wish without an activity costs three lists at most.
- **Positions are never guessed.** Lists have none. One more request, "nearby", gives those of the first place's neighbours. The others are listed without a pin, and the card says so. A chosen place without a position starts the plan from the town being looked at.
- **Default positions are refused.** The service puts what it cannot locate on one spot in the centre of the town: a spot shared by several places, or the one seen for Tunis, is no position.
- **A monthly count** (`tripadvisor_calls`) is raised before the requests leave, in one statement, and stops at `TRAVEL_ADVISOR_MONTHLY_LIMIT` (400). It also stops when the service says too few are left, since its month is not ours.
- **No shared cache.** Tripadvisor's own API allows keeping the place id and nothing else; we found no terms for this one. The browser keeps an answer for ten minutes. Only the id is stored (`plans.tripadvisor_place_id`).
- **On screen:** "Tripadvisor" on the photo and under the list, and a link to the place's page. Never on Google's map. No traveller reviews: they hold personal data. A private trip made from a plan leaves the place out, because it would keep its name and address.
- An answer without `data` is a failure, whatever its HTTP status.

## Consequences

| What a visitor does              | Requests  |
| -------------------------------- | --------- |
| Search with an activity          | 2         |
| Search for children's activities | 3         |
| Search with a wish only          | 4 at most |
| Open a chosen restaurant         | 1         |
| Open a chosen attraction         | 2         |

- 400 requests are about 80 to 130 complete visits a month: enough for a test, not for the public. Reloading the results, changing an answer there or opening a shared plan reads the place again.
- The pins gather around the first place of the list, because "nearby" knows only its neighbours.
- The service can change or disappear without notice. Tripadvisor's official Content API should replace it before any public use.
- To remove it, turn the switch off. To roll the migration back, drop the table and the column.
