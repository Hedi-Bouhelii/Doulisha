/**
 * Integration test on a real database: messages to buyers (F-05). Booking,
 * change, cancellation and the daily job, each told once.
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own events and cleans up.
 */
import { createHttpDb, schema, withTransaction } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { createLocalMediaStorage } from '@doulisha/storage';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { BuyerNotice, ServiceDeps } from '../deps';
import type { Actor } from '../permissions';
import { createBooking } from '../services/booking';
import { announceChange } from '../services/changes';
import { updateEvent } from '../services/event-editor';
import { runDailyJob, tomorrowInTunis } from '../services/jobs';
import { cancelEvent } from '../services/refunds';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const url = requireEnv('DATABASE_URL');
const db = createHttpDb(url);

const run = `it-messages-${Date.now()}`;
let sent: BuyerNotice[] = [];
let broken = false;
const deps: ServiceDeps = {
  transaction: (fn) => withTransaction(url, fn),
  payments: {},
  media: createLocalMediaStorage({ secret: 'test', folder: 'doulisha/test' }),
  storage: {
    id: 'local',
    createUpload: () => Promise.reject(new Error('unused')),
    publicUrl: (k) => k,
  },
  appUrl: 'http://localhost:3000',
  notify: (notice) => {
    if (broken) return Promise.reject(new Error('provider down'));
    sent.push(notice);
    return Promise.resolve();
  },
};
/** Other events in the database may have messages due too: look at this run's only. */
const kinds = (title: string) => sent.filter((n) => n.eventTitle === title).map((n) => n.kind);

const HOUR = 3_600_000;
const userIds: string[] = [];
const eventIds: string[] = [];
let organizer: Actor;
let buyer: Actor;
let template: typeof schema.templates.$inferSelect;

type EventValues = Partial<typeof schema.events.$inferInsert>;

async function createEvent(price: number, values: EventValues = {}) {
  const title = `${run} ${eventIds.length}`;
  const [event] = await db
    .insert(schema.events)
    .values({
      slug: `${run}-${eventIds.length}`,
      creatorId: organizer.userId,
      templateId: template.id,
      categoryId: template.categoryId,
      model: 'ticketed',
      status: 'published',
      title,
      startsAt: new Date(Date.now() + 30 * 24 * HOUR),
      venueName: 'Parking',
      city: 'Zaghouan',
      capacity: 2,
      waitlistEnabled: true,
      registrationType: price > 0 ? 'paid' : 'free_rsvp',
      ...values,
    })
    .returning();
  eventIds.push(event!.id);
  const [ticket] = await db
    .insert(schema.ticketTypes)
    .values({ eventId: event!.id, name: 'Standard', priceMillimes: price, quantity: 10 })
    .returning();
  return { id: event!.id, ticketId: ticket!.id, title, paid: price > 0 };
}

function book(event: Awaited<ReturnType<typeof createEvent>>) {
  return createBooking(
    db,
    deps,
    buyer,
    {
      eventId: event.id,
      lines: [{ ticketTypeId: event.ticketId, quantity: 1 }],
      attendees: [{ fullName: 'Buyer', phone: '+21655123456' }],
      answers: {},
      payment: event.paid ? 'd17' : null,
      payDeposit: false,
      idempotencyKey: `${run}-${Math.random()}`,
      utm: {},
    },
    'fr',
  );
}

const placesTaken = async (id: string) =>
  (await db.select().from(schema.events).where(eq(schema.events.id, id)))[0]!.placesTaken;

beforeAll(async () => {
  const users = await db
    .insert(schema.users)
    .values([
      { name: 'Integration organizer', email: `${run}-org@test.doulisha.invalid` },
      { name: 'Integration buyer', email: `${run}-buyer@test.doulisha.invalid` },
    ])
    .returning();
  userIds.push(...users.map((u) => u.id));
  const actor = (userId: string): Actor => ({ userId, roles: [], isAnonymous: false });
  organizer = actor(userIds[0]!);
  buyer = actor(userIds[1]!);
  template = (await db.select().from(schema.templates).limit(1))[0]!;
});

beforeEach(() => {
  sent = [];
  broken = false;
});

afterAll(async () => {
  if (eventIds.length) {
    const orders = await db
      .select({ id: schema.orders.id })
      .from(schema.orders)
      .where(inArray(schema.orders.eventId, eventIds));
    const ids = orders.map((o) => o.id);
    if (ids.length) {
      const payments = await db
        .select({ id: schema.payments.id })
        .from(schema.payments)
        .where(inArray(schema.payments.orderId, ids));
      await db.delete(schema.ledgerEntries).where(inArray(schema.ledgerEntries.orderId, ids));
      if (payments.length) {
        await db.delete(schema.paymentProofs).where(
          inArray(
            schema.paymentProofs.paymentId,
            payments.map((p) => p.id),
          ),
        );
      }
      await db.delete(schema.payments).where(inArray(schema.payments.orderId, ids));
    }
    await db.delete(schema.orders).where(inArray(schema.orders.eventId, eventIds));
    await db.delete(schema.events).where(inArray(schema.events.id, eventIds));
  }
  if (userIds.length) await db.delete(schema.users).where(inArray(schema.users.id, userIds));
});

describe('a booking is confirmed by message', () => {
  it('sends the place and a code for a free booking', async () => {
    const event = await createEvent(0);
    await book(event);
    expect(kinds(event.title)).toEqual(['booking_confirmed']);
    expect(sent[0]).toMatchObject({
      place: 'Parking, Zaghouan',
      to: { phone: '+21655123456' },
      tickets: [{ fullName: 'Buyer' }],
    });
    expect(sent[0]!.tickets[0]!.ticketCode).toBeTruthy();
  });

  it('gives the amount and deadline, and no code or hidden address, while unpaid', async () => {
    const event = await createEvent(45_000, { locationHiddenUntilBooking: true });
    await book(event);
    expect(kinds(event.title)).toEqual(['booking_reserved']);
    expect(sent[0]).toMatchObject({ amountMillimes: 45_000, place: 'Zaghouan', tickets: [] });
    expect(sent[0]!.deadline).toBeInstanceOf(Date);
  });

  it('says so when the place is on the waiting list', async () => {
    const event = await createEvent(0, { capacity: 1 });
    await book(event);
    await book(event);
    expect(kinds(event.title)).toEqual(['booking_confirmed', 'booking_waitlisted']);
  });

  it('keeps the booking when the message fails', async () => {
    const event = await createEvent(0);
    broken = true;
    await expect(book(event)).resolves.toMatchObject({ status: 'confirmed' });
  });
});

describe('a new date or place', () => {
  it('is announced once, when the organizer says so', async () => {
    const event = await createEvent(0);
    await book(event);
    sent = [];
    await updateEvent(db, deps, organizer, event.id, { venueName: 'Gare' });
    await updateEvent(db, deps, organizer, event.id, { venueName: 'Gare du Sud' });
    expect(sent).toEqual([]);
    expect(await announceChange(db, deps, organizer, event.id)).toEqual({ told: 1, unreached: 0 });
    expect(await announceChange(db, deps, organizer, event.id)).toEqual({ told: 0, unreached: 0 });
    expect(kinds(event.title)).toEqual(['event_changed']);
    expect(sent[0]!.place).toBe('Gare du Sud, Zaghouan');
  });

  it('says who could not be told, when only e-mail works', async () => {
    const event = await createEvent(0);
    await book(event);
    await updateEvent(db, deps, organizer, event.id, { venueName: 'Gare' });
    sent = [];
    const none = { ...deps, notify: undefined };
    expect(await announceChange(db, none, organizer, event.id)).toEqual({ told: 0, unreached: 0 });
    const emailOnly = { ...deps, channels: { sms: false, email: true } };
    // The buyer's account has a placeholder address only.
    await db
      .update(schema.users)
      .set({ email: `${run}@phone.doulisha.invalid` })
      .where(eq(schema.users.id, buyer.userId));
    expect(await announceChange(db, emailOnly, organizer, event.id)).toEqual({
      told: 0,
      unreached: 1,
    });
    expect(sent).toEqual([]);
  });

  it('is not announced by someone else', async () => {
    const event = await createEvent(0);
    await expect(announceChange(db, deps, buyer, event.id)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  });

  it('is announced by the daily job when the organizer forgot', async () => {
    const event = await createEvent(0);
    await book(event);
    await updateEvent(db, deps, organizer, event.id, { venueName: 'Gare' });
    sent = [];
    await runDailyJob(db, deps);
    await runDailyJob(db, deps);
    expect(kinds(event.title)).toEqual(['event_changed']);
  });
});

it('tells every buyer that the event is cancelled', async () => {
  const event = await createEvent(0);
  await book(event);
  await book(event);
  sent = [];
  await cancelEvent(db, deps, organizer.userId, event.id);
  await cancelEvent(db, deps, organizer.userId, event.id);
  expect(kinds(event.title)).toEqual(['event_cancelled', 'event_cancelled']);
});

describe('the daily job', () => {
  it('reminds confirmed buyers the day before, once, and tries again after a failure', async () => {
    const startsAt = new Date(tomorrowInTunis(new Date()).from.getTime() + 7 * HOUR);
    const event = await createEvent(0, { startsAt });
    await book(event);
    sent = [];
    broken = true;
    await runDailyJob(db, deps);
    broken = false;
    expect(kinds(event.title)).toEqual([]);
    await runDailyJob(db, deps);
    await runDailyJob(db, deps);
    expect(kinds(event.title)).toEqual(['reminder']);
  });

  it('frees the places of lapsed reservations', async () => {
    const event = await createEvent(45_000);
    await book(event);
    expect(await placesTaken(event.id)).toBe(1);
    await db
      .update(schema.bookings)
      .set({ holdExpiresAt: new Date(Date.now() - HOUR) })
      .where(eq(schema.bookings.eventId, event.id));
    await runDailyJob(db, deps);
    expect(await placesTaken(event.id)).toBe(0);
  });
});
