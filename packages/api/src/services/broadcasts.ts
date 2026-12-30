import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import type { broadcastSchema } from '@doulisha/validators';
import { and, count, desc, eq, gt } from 'drizzle-orm';
import type { z } from 'zod';

import { AppError } from '../errors';
import type { Actor } from '../permissions';
import { loadManagedEvent } from './event-editor';
import { type NoticeDeps, ordersOf, reachBuyers } from './notices';

/** Enough for a busy day, too few to bother people. */
export const BROADCASTS_PER_DAY = 5;

/**
 * COM-02: the organizer writes to everyone who has a place, confirmed or
 * reserved. Returns those we cannot write to, with their phone number.
 */
export async function sendBroadcast(
  db: Executor,
  deps: NoticeDeps,
  actor: Actor,
  { eventId, message }: z.infer<typeof broadcastSchema>,
  now = new Date(),
) {
  await loadManagedEvent(db, actor, eventId);
  const [today] = await db
    .select({ sent: count() })
    .from(schema.broadcasts)
    .where(
      and(
        eq(schema.broadcasts.eventId, eventId),
        gt(schema.broadcasts.createdAt, new Date(now.getTime() - 24 * 3_600_000)),
      ),
    );
  if ((today?.sent ?? 0) >= BROADCASTS_PER_DAY) {
    throw new AppError('TOO_MANY_REQUESTS', 'errors.tooManyBroadcasts');
  }
  const orders = await ordersOf(db, eventId, ['held', 'confirmed']);
  const result = await reachBuyers(
    db,
    deps,
    orders.map((orderId) => ({ orderId, notice: { kind: 'broadcast', note: message } })),
    { once: true },
  );
  await db.insert(schema.broadcasts).values({
    eventId,
    authorId: actor.userId,
    message,
    told: result.told,
    unreached: result.unreached.length,
  });
  return result;
}

/** The last messages sent for an event, newest first. */
export async function listBroadcasts(db: Executor, actor: Actor, eventId: string) {
  await loadManagedEvent(db, actor, eventId);
  return db
    .select({
      id: schema.broadcasts.id,
      message: schema.broadcasts.message,
      told: schema.broadcasts.told,
      unreached: schema.broadcasts.unreached,
      createdAt: schema.broadcasts.createdAt,
    })
    .from(schema.broadcasts)
    .where(eq(schema.broadcasts.eventId, eventId))
    .orderBy(desc(schema.broadcasts.createdAt))
    .limit(10);
}
