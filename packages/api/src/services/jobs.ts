import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { fromTunisInput, toTunisInput } from '@doulisha/i18n';
import { and, eq, gt, gte, inArray, isNotNull, lt, or, sum } from 'drizzle-orm';

import type { ServiceDeps } from '../deps';
import { sendChange } from './changes';
import { tellFollowers } from './follow-news';
import { notifyOnce, ordersOf } from './notices';
import { lockEventStock, releaseExpired } from './stock';
import { tellOffers } from './waitlist';
import { sendAlerts } from './whatsapp';
import { forgetUnknownNumbers } from './whatsapp-questions';

const DAY = 24 * 3_600_000;
const LISTED = ['published', 'full'] as const;

/** Start and end of tomorrow in Tunisia, whatever the server's time zone. */
export function tomorrowInTunis(now: Date): { from: Date; to: Date } {
  const midnight = (date: Date) => fromTunisInput(`${toTunisInput(date).slice(0, 10)}T00:00`)!;
  return {
    from: midnight(new Date(now.getTime() + DAY)),
    to: midnight(new Date(now.getTime() + 2 * DAY)),
  };
}

/**
 * The daily job (F-05), run every morning by Vercel Cron: frees places of
 * lapsed reservations and offers, tells the waitlist about places offered to it,
 * tells participants about changes their
 * organizer did not announce, tells followers about new trips, and reminds
 * those who go tomorrow. Safe to run
 * again: nothing is sent twice, and one failure does not stop the rest.
 */
export async function runDailyJob(db: Executor, deps: ServiceDeps, now = new Date()) {
  const result = { released: 0, offers: 0, changes: 0, reminders: 0, followers: 0, failures: 0 };
  // Messages are sent here, not after the answer, so the result tells what happened.
  const inline: ServiceDeps = {
    ...deps,
    background: undefined,
  };
  const attempt = async (work: () => Promise<void>) => {
    try {
      await work();
    } catch (error) {
      result.failures++;
      console.error('Daily job:', error);
    }
  };

  const lapsed = await db
    .selectDistinct({ eventId: schema.bookings.eventId })
    .from(schema.bookings)
    .where(
      or(
        and(eq(schema.bookings.status, 'held'), lt(schema.bookings.holdExpiresAt, now)),
        and(eq(schema.bookings.status, 'offered'), lt(schema.bookings.offerExpiresAt, now)),
      ),
    );
  for (const { eventId } of lapsed) {
    await attempt(async () => {
      result.released += await deps.transaction(async (tx) => {
        const stock = await lockEventStock(tx, eventId);
        return stock ? releaseExpired(tx, stock, now) : 0;
      });
    });
  }

  await attempt(async () => {
    result.offers += await tellOffers(db, inline, undefined, now);
  });

  const changed = await db
    .select({ id: schema.events.id })
    .from(schema.events)
    .where(
      and(
        isNotNull(schema.events.announced),
        inArray(schema.events.status, [...LISTED]),
        gt(schema.events.startsAt, now),
      ),
    );
  for (const { id } of changed) {
    await attempt(async () => {
      result.changes += (await sendChange(db, inline, id)).told;
    });
  }

  await attempt(() => forgetUnknownNumbers(db, now));

  await attempt(async () => {
    const { told, failures } = await tellFollowers(db, deps, now);
    result.followers += told;
    result.failures += failures;
  });

  const { from } = tomorrowInTunis(now);
  const tomorrow = await eventsTomorrow(db, now);
  const day = toTunisInput(from).slice(0, 10);
  for (const { id } of tomorrow) {
    await attempt(async () => {
      for (const orderId of await ordersOf(db, id, ['confirmed'])) {
        const key = `reminder:${orderId}:${day}`;
        if (await notifyOnce(db, inline, key, orderId, { kind: 'reminder' })) result.reminders++;
      }
    });
  }
  return result;
}

async function eventsTomorrow(db: Executor, now: Date) {
  const { from, to } = tomorrowInTunis(now);
  return db
    .select({ id: schema.events.id, startsAt: schema.events.startsAt })
    .from(schema.events)
    .where(
      and(
        inArray(schema.events.status, [...LISTED]),
        gte(schema.events.startsAt, from),
        lt(schema.events.startsAt, to),
      ),
    );
}

/**
 * The evening job (WAP-02): tells organizers how tomorrow's trips stand. Safe
 * to run again: each trip is told once.
 */
export async function runEveningJob(db: Executor, deps: ServiceDeps, now = new Date()) {
  const result = { summaries: 0, failures: 0 };
  if (!deps.whatsapp) return result;
  for (const event of await eventsTomorrow(db, now)) {
    try {
      const places = async (status: 'confirmed' | 'held') => {
        const [row] = await db
          .select({ n: sum(schema.bookings.places) })
          .from(schema.bookings)
          .where(and(eq(schema.bookings.eventId, event.id), eq(schema.bookings.status, status)));
        return Number(row?.n ?? 0);
      };
      result.summaries += await sendAlerts(
        db,
        deps,
        event.id,
        async () => ({
          kind: 'evening',
          startsAt: event.startsAt,
          confirmed: await places('confirmed'),
          waiting: await places('held'),
        }),
        'evening',
        `evening:${event.id}:${toTunisInput(event.startsAt).slice(0, 10)}`,
        now,
      );
    } catch (error) {
      result.failures++;
      console.error('Evening job:', error);
    }
  }
  return result;
}
