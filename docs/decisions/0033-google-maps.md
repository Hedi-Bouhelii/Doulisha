# 0033: Google Maps beside our own catalog

- Status: accepted (decision D12)
- Date: 2026-12-30

## Context

The founder asked for real places with photos, ratings and reviews, an interactive map inside the app, and addresses that fill themselves in, through Google's services. The catalog of OpenStreetMap places (PLC-01) has names, positions and some contacts, but almost no photos, ratings or street addresses.

## Decision

| Need                                  | Service                                       | Called from |
| ------------------------------------- | --------------------------------------------- | ----------- |
| Map with pins                         | Maps JavaScript API, advanced markers         | browser     |
| Places of an activity around a point  | Places API (New): Nearby Search, Text Search  | server      |
| Card, reviews and photo of a place    | Places API (New): Place Details, Place Photos | server      |
| Venue typed by an organizer           | Places API (New): Autocomplete                | server      |
| Address of a venue, town of a visitor | Geocoding API                                 | server      |
| Position of the visitor               | the browser's own geolocation, no Google      | browser     |

- **Two keys.** The server key never reaches a browser. The browser key is public by nature and restricted, in Google's console, to our addresses and to the Maps JavaScript API. `env.ts` refuses one without the other, or the same twice.
- **A daily budget.** `google_calls` counts calls by day; past `GOOGLE_MAPS_DAILY_BUDGET_USD` the catalog answers until the next day. Photos go through a signed address of ours, so nobody else can spend it.
- **The catalog is the fallback**, not a copy: without keys, over budget or when Google fails, the same screens show it.
- **One table decides which places suit an activity** (`activity-places.ts`): kinds of our catalog and types of Google. The same file says which activities a category of event accepts. There is no fallback to unrelated places.
- **Google's terms.** Only place ids are stored (`events.google_place_id`, `plans.google_place_id`); names, photos, ratings and reviews are read again each time. Their places are never drawn on MapLibre, only on Google's map. "Google Maps", photo authors and review authors are named on screen.
- The script is loaded by hand: a loader package would only wrap one address. `@types/google.maps` is a development dependency, for its types.

## Consequences

- Cost before the free monthly amounts: about $0.035 for a search, $0.007 for each photo seen, so about $0.10 to $0.14 for a visitor who looks through one list. Google's own quotas and budget alerts should be set too.
- An organizer who picks a place of Google saves its address and position with the event, for that event only, from the Geocoding API. The founder should have this reading of the terms confirmed.
- Written against Google's documentation and tested with answers of that shape. **No call to the real service has been made yet**: that needs the founder's keys.
