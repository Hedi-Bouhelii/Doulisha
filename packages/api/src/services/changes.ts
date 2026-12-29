import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { and, eq, isNotNull } from 'drizzle-orm';

import type { Actor } from '../permissions';
import { loadManagedEvent } from './event-editor';
import {
  buyerContact,
  canReach,
  inBackground,
  notifyBuyer,
  type NoticeDeps,
  ordersOf,
} from './notices';

/**
 * Tells everyone with a booking about the new date or place. Returns how many
 * bookings are told, and how many gave no contact we can write to.
 */
export async function sendChange(db: Executor, deps: NoticeDeps, eventId: string) {
  // Without a working channel the change stays pending, instead of passing for announced.
  if (!deps.notify) return { told: 0, unreached: 0 };
  // Clearing the mark first means two clicks, or a click and the daily job, send once.
  const [claimed] = await db
    .update(schema.events)
    .set({ announced: null })
    .where(and(eq(schema.events.id, eventId), isNotNull(schema.events.announced)))
    .returning({ id: schema.events.id });
  if (!claimed) return { told: 0, unreached: 0 };
  const orders = await ordersOf(db, eventId, ['held', 'confirmed', 'offered', 'waitlisted']);
  const reached: string[] = [];
  for (const id of orders) {
    const contact = await buyerContact(db, id);
    if (contact && canReach(deps, contact.to)) reached.push(id);
  }
  await inBackground(deps, async () => {
    for (const id of reached) await notifyBuyer(db, deps, id, { kind: 'event_changed' });
  });
  return { told: reached.length, unreached: orders.length - reached.length };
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
