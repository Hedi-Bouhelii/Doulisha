# 0029: Places catalog from OpenStreetMap

- Status: accepted
- Date: 2026-12-30

## Context

Private trips and the Planner need places before any place signs up (cahier section 4, D9). The app must never call Overpass while someone waits. Vercel's free plan runs scheduled jobs once a day at most, for one minute at most, and an import takes two to ten minutes.

## Decision

- `pnpm places:import` asks Overpass for one governorate at a time (24 requests, two seconds apart, repeated when the server is busy) and saves the result in one transaction. Each place gets its governorate from its query.
- A weekly GitHub Action runs it on production, with a database role that can only touch the two tables of the catalog.
- Rows are matched by OpenStreetMap type and id. The import writes the columns that come from OpenStreetMap; `status` and future enrichment are ours and are never overwritten.
- Places no longer found are marked `missing_since`, never deleted: events may point to them. Only an import where every governorate answered, and which found at least 70% of the known places, may mark places missing.
- Places without a name are kept only when their position is enough (beach, viewpoint, waterfall, camp site, picnic site, outdoor gym, playground). Words such as "ruines" do not count as names.

## Consequences

- The first import (2026-12-30) found about 4,200 places. `docs/places-coverage.md` has the counts: strong for heritage, hotels and beaches; weak for hiking routes, waterfalls, picnic sites and outdoor gyms, which the Planner should not depend on yet.
- "© OpenStreetMap contributors" is due wherever a place shows (PLC-03).
- Improvements we make to the OpenStreetMap data itself stay under the ODbL; our own photos and texts do not.
