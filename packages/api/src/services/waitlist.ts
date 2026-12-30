import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { and, eq, gt } from 'drizzle-orm';

import { inBackground, type NoticeDeps, notifyOnce } from './notices';

/**
 * PRT-04: tells people from the waitlist that a place is offered to them, and
 * until when. Called after anything that can free a place, and by the daily
 * job, which also retries messages that failed. Each offer is told once.
 */
export async function tellOffers(
  db: Executor,
  deps: NoticeDeps,
  eventId?: string,
  now = new Date(),
): Promise<number> {
  if (!deps.notify) return 0;
  const offers = await db
    .select({ orderId: schema.bookings.orderId, expiresAt: schema.bookings.offerExpiresAt })
    .from(schema.bookings)
    .where(
      and(
        eventId ? eq(schema.bookings.eventId, eventId) : undefined,
        eq(schema.bookings.status, 'offered'),
        gt(schema.bookings.offerExpiresAt, now),
      ),
    );
  if (offers.length === 0) return 0;
  let told = 0;
  await inBackground(deps, async () => {
    for (const { orderId, expiresAt } of offers) {
      const key = `offer:${orderId}:${expiresAt!.toISOString()}`;
      const notice = { kind: 'waitlist_offer', deadline: expiresAt } as const;
      if (await notifyOnce(db, deps, key, orderId, notice)) told++;
    }
  });
  return told;
}
