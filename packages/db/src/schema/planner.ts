import type { PlannerAnswers } from '@doulisha/templates';
import { sql } from 'drizzle-orm';
import { index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { id, timestamps } from './columns';
import { events } from './events';
import { users } from './identity';

/**
 * REC-06: a plan saved from the Planner. It keeps ids, read again each time it
 * is shown, so it never repeats a price or a date that has changed.
 */
export const plans = pgTable(
  'plans',
  {
    id: id(),
    /** Unguessable, in the shared link. */
    publicId: text().notNull().unique(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Without the visitor's position: "around me" is left out. */
    answers: jsonb().$type<PlannerAnswers>().notNull(),
    /** Places of the catalog, in order. */
    placeIds: uuid()
      .array()
      .notNull()
      .default(sql`'{}'::uuid[]`),
    /** The organizer's trip that leads the plan. */
    eventId: uuid().references(() => events.id, { onDelete: 'set null' }),
    /** Set when its owner shares it; before, only they can open it. */
    sharedAt: timestamp({ withTimezone: true }),
    ...timestamps(),
  },
  (t) => [index().on(t.userId, t.createdAt), index().on(t.eventId)],
);

/**
 * REC-06: a member would like a trip nobody organizes yet. Feeds the report to
 * organizers; the alert itself comes later (V1).
 */
export const demandAlerts = pgTable(
  'demand_alerts',
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Without the visitor's position. */
    answers: jsonb().$type<PlannerAnswers>().notNull(),
    ...timestamps(),
  },
  (t) => [uniqueIndex().on(t.userId, t.answers), index().on(t.createdAt)],
);
