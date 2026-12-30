import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { and, eq, isNotNull } from 'drizzle-orm';

import type { Actor } from '../permissions';
import { loadManagedEvent } from './event-editor';
import { type NoticeDeps, ordersOf, reachBuyers, type Unreached } from './notices';

const NOBODY = { told: 0, unreached: [] as Unreached[] };

/**
 * Tells everyone with a booking about the new date or place. Returns how many
 * people are told, and those who gave no contact we can write to.
 */
export async function sendChange(db: Executor, deps: NoticeDeps, eventId: string) {
  // Without a working channel the change stays pending, instead of passing for announced.
  if (!deps.notify) return NOBODY;
  // Clearing the mark first means two clicks, or a click and the daily job, send once.
  const [claimed] = await db
    .update(schema.events)
    .set({ announced: null })
    .where(and(eq(schema.events.id, eventId), isNotNull(schema.events.announced)))
    .returning({ id: schema.events.id });
  if (!claimed) return NOBODY;
  const orders = await ordersOf(db, eventId, ['held', 'confirmed', 'offered', 'waitlisted']);
  return reachBuyers(
    db,
    deps,
    orders.map((orderId) => ({ orderId, notice: { kind: 'event_changed' } })),
    { once: true },
  );
}

/** "Tell participants", after the organizer changed the date or the place (F-05). */
export async function announceChange(
  db: Executor,
  deps: NoticeDeps,
  actor: Actor,
  eventId: string,
) {
  await loadManagedEvent(db, actor, eventId);
  return sendChange(db, deps, eventId);
}
