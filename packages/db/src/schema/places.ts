import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

import { geographyPoint, id, timestamps } from './columns';
import { osmType, placeCategory, placeStatus } from './enums';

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
