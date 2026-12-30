import { sql } from 'drizzle-orm';
import { check, index, pgTable, unique, uuid } from 'drizzle-orm/pg-core';

import { createdAt, id } from './columns';
import { events } from './events';
import { users } from './identity';
import { places } from './places';
import { plans } from './planner';

/** DSC-06: a trip, a place or someone's shared plan a member keeps. Exactly one of the three is set. */
export const favorites = pgTable(
  'favorites',
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    eventId: uuid().references(() => events.id, { onDelete: 'cascade' }),
    placeId: uuid().references(() => places.id, { onDelete: 'cascade' }),
    planId: uuid().references(() => plans.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
  },
  (t) => [
    unique().on(t.userId, t.eventId),
    unique().on(t.userId, t.placeId),
    unique().on(t.userId, t.planId),
    index().on(t.eventId),
    index().on(t.placeId),
    index().on(t.planId),
    check('favorites_one_target', sql`num_nonnulls(${t.eventId}, ${t.placeId}, ${t.planId}) = 1`),
  ],
);
