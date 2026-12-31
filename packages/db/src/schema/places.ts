import type { Locale } from '@doulisha/i18n';
import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

import { geographyPoint, id, timestamps } from './columns';
import { osmType, placeCategory, placeStatus } from './enums';
import { users } from './identity';

/**
 * PLC-01: Doulisha's own catalog of Tunisian places, imported every week from
 * OpenStreetMap (ODbL: "© OpenStreetMap contributors" wherever it shows). The
 * import owns the columns that come from OpenStreetMap; `status` is Doulisha's.
 */
export const places = pgTable(
  'places',
  {
    id: id(),
    osmType: osmType().notNull(),
    osmId: bigint({ mode: 'number' }).notNull(),
    category: placeCategory().notNull(),
    /** Kind of place inside its category, e.g. beach, viewpoint, museum. */
    kind: text().notNull(),
    /** Null for places that are useful without a name (a viewpoint, a beach). */
    name: text(),
    nameAr: text(),
    nameFr: text(),
    nameEn: text(),
    location: geographyPoint().notNull(),
    /** ISO 3166-2 code of the governorate, e.g. TN-32. */
    governorate: text().notNull(),
    tags: jsonb().$type<Record<string, string>>().notNull().default({}),
    status: placeStatus().notNull().default('imported'),
    lastSeenAt: timestamp({ withTimezone: true }).notNull(),
    /** First import that no longer found the place. It is kept, and no longer proposed. */
    missingSince: timestamp({ withTimezone: true }),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex().on(t.osmType, t.osmId),
    index('places_location_gist').using('gist', t.location),
    index().on(t.category, t.kind),
    index().on(t.governorate),
  ],
);

/**
 * Calls to the Google Maps web services, per day in Tunisia: they are billed,
 * so a daily budget stops them. Counts only: no visitor, no search.
 */
export const googleCalls = pgTable(
  'google_calls',
  {
    day: date().notNull(),
    /** `search`, `details`, `photo`, `suggest` or `geocode`. */
    kind: text().notNull(),
    count: integer().notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.kind] })],
);

/**
 * Requests to Travel Advisor (ADR 0034), per month in Tunisia, against its
 * monthly quota. A count only: no visitor, no search, no place.
 */
export const tripadvisorCalls = pgTable('tripadvisor_calls', {
  /** "2026-12" */
  month: text().primaryKey(),
  count: integer().notNull().default(0),
  /** What the provider last said is left, and when it starts again: its month is not ours. */
  remaining: integer(),
  resetsAt: timestamp({ withTimezone: true }),
});

/** PLC-01: one row per import, to see when the catalog was last refreshed and what changed. */
export const placeImports = pgTable('place_imports', {
  id: id(),
  startedAt: timestamp({ withTimezone: true }).notNull(),
  finishedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  found: integer().notNull(),
  added: integer().notNull(),
  updated: integer().notNull(),
  missing: integer().notNull(),
  /** Every governorate answered. Places are only marked missing by complete imports. */
  complete: boolean().notNull(),
});

/**
 * PLC-02: what Doulisha adds to a place, kept apart from `places` so the weekly
 * import never overwrites it. The values are those of `placeDetailsSchema`.
 */
export const placeDetails = pgTable('place_details', {
  placeId: uuid()
    .primaryKey()
    .references(() => places.id, { onDelete: 'cascade' }),
  description: jsonb().$type<Record<Locale, string | null>>().notNull(),
  access: text()
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  parking: text(),
  seasons: text()
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  difficulty: text(),
  shade: text(),
  familyFriendly: boolean(),
  /** Entry per person; 0 is free, null is unknown. */
  feeMillimes: integer(),
  /** Images of module MED, in order. */
  photoIds: uuid()
    .array()
    .notNull()
    .default(sql`'{}'::uuid[]`),
  photoCredit: text(),
  /** Last time someone of the team checked it. */
  verifiedAt: timestamp({ withTimezone: true }),
  updatedBy: uuid().references(() => users.id, { onDelete: 'set null' }),
  ...timestamps(),
});
