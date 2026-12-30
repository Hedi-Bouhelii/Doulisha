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
import { BROADCASTS_PER_DAY, listBroadcasts, sendBroadcast } from '../services/broadcasts';
import { announceChange } from '../services/changes';
import { needsAgreement } from '../services/agreement';
import { duplicateEvent, publishEvent, updateEvent } from '../services/event-editor';
import { addManualAttendee, checkIn } from '../services/organizer-tools';
import { getMyOrder } from '../services/tickets';
import { runDailyJob, tomorrowInTunis } from '../services/jobs';
import { cancelEvent, cancelOwnBooking } from '../services/refunds';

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

  it('asks a visitor without an account for a way to reach them', async () => {
    const event = await createEvent(0);
    const visitor = { ...buyer, isAnonymous: true };
    const input = (phone: string | null) => ({
      eventId: event.id,
      lines: [{ ticketTypeId: event.ticketId, quantity: 1 }],
      attendees: [{ fullName: 'Buyer', phone }],
      answers: {},
      payment: null,
      payDeposit: false,
      idempotencyKey: `${run}-${Math.random()}`,
      utm: {},
    });
    await expect(createBooking(db, deps, visitor, input(null), 'fr')).rejects.toMatchObject({
      messageKey: 'errors.contactRequired',
    });
    await expect(
      createBooking(db, deps, visitor, input('+21655123456'), 'fr'),
    ).resolves.toMatchObject({ status: 'confirmed' });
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
    expect(await announceChange(db, deps, organizer, event.id)).toEqual({ told: 1, unreached: [] });
    expect(await announceChange(db, deps, organizer, event.id)).toEqual({ told: 0, unreached: [] });
    expect(kinds(event.title)).toEqual(['event_changed']);
    expect(sent[0]!.place).toBe('Gare du Sud, Zaghouan');
  });

  it('says who could not be told, when only e-mail works', async () => {
    const event = await createEvent(0);
    await book(event);
    await updateEvent(db, deps, organizer, event.id, { venueName: 'Gare' });
    sent = [];
    const none = { ...deps, notify: undefined };
    expect(await announceChange(db, none, organizer, event.id)).toEqual({ told: 0, unreached: [] });
    const emailOnly = { ...deps, channels: { sms: false, email: true } };
    // The buyer's account has a placeholder address only.
    await db
      .update(schema.users)
      .set({ email: `${run}@phone.doulisha.invalid` })
      .where(eq(schema.users.id, buyer.userId));
    expect(await announceChange(db, emailOnly, organizer, event.id)).toEqual({
      told: 0,
      unreached: [{ name: 'Buyer', phone: '+21655123456' }],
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

describe('a message to all attendees (COM-02)', () => {
  const message = 'Prenez une veste, il fera froid.';

  it('reaches each person once, not the waiting list, and is kept', async () => {
    const event = await createEvent(0, { capacity: 2 });
    await book(event);
    await book(event);
    await book(event);
    sent = [];
    expect(await sendBroadcast(db, deps, organizer, { eventId: event.id, message })).toEqual({
      told: 1,
      unreached: [],
    });
    expect(sent).toMatchObject([{ kind: 'broadcast', note: message }]);
    expect(await listBroadcasts(db, organizer, event.id)).toMatchObject([
      { message, told: 1, unreached: 0 },
    ]);
  });

  it('goes to the person the organizer added, never to the organizer', async () => {
    const event = await createEvent(0, { capacity: 5 });
    const add = (fullName: string, phone: string | null) =>
      addManualAttendee(db, deps, organizer, {
        eventId: event.id,
        ticketTypeId: event.ticketId,
        quantity: 1,
        fullName,
        phone,
        paid: false,
        method: 'cash',
      });
    await add('Par téléphone', '+21655999888');
    await add('Sans contact', null);
    expect(await sendBroadcast(db, deps, organizer, { eventId: event.id, message })).toEqual({
      told: 1,
      unreached: [{ name: 'Sans contact', phone: null }],
    });
    expect(sent).toMatchObject([
      { to: { phone: '+21655999888', email: null }, hasPage: false, tickets: [{}] },
    ]);
  });

  it('is refused to others, and after a few messages the same day', async () => {
    const event = await createEvent(0);
    const send = (actor: Actor) => sendBroadcast(db, deps, actor, { eventId: event.id, message });
    await expect(send(buyer)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(listBroadcasts(db, buyer, event.id)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    for (let i = 0; i < BROADCASTS_PER_DAY; i++) await send(organizer);
    await expect(send(organizer)).rejects.toMatchObject({ code: 'TOO_MANY_REQUESTS' });
  });
});

it('shows the WhatsApp group to confirmed buyers only, and never copies it', async () => {
  const whatsappGroupUrl = 'https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv';
  const paid = await createEvent(45_000, { whatsappGroupUrl });
  const free = await createEvent(0, { whatsappGroupUrl });
  const group = async (reference: string) =>
    (await getMyOrder(db, buyer, reference)).whatsappGroupUrl;
  expect(await group((await book(paid)).reference)).toBeNull();
  expect(await group((await book(free)).reference)).toBe(whatsappGroupUrl);
  const { id } = await duplicateEvent(db, organizer, free.id);
  eventIds.push(id);
  const [copy] = await db.select().from(schema.events).where(eq(schema.events.id, id));
  expect(copy!.whatsappGroupUrl).toBeNull();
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

describe('a place that frees up (PRT-04, J6)', () => {
  const offerTo = async (cancel: string) => {
    await cancelOwnBooking(db, deps, buyer, cancel);
    return sent.filter((n) => n.kind === 'waitlist_offer');
  };

  it('is announced once to the next person on the waitlist, with its deadline', async () => {
    const event = await createEvent(0, { capacity: 1 });
    const first = await book(event);
    const second = await book(event);
    await book(event);
    const offers = await offerTo(first.reference);
    expect(offers.map((n) => n.reference)).toEqual([second.reference]);
    expect(offers[0]!.deadline!.getTime()).toBeGreaterThan(Date.now() + 23 * HOUR);
    expect(offers[0]!.tickets).toEqual([]);
    await runDailyJob(db, deps);
    expect(kinds(event.title).filter((k) => k === 'waitlist_offer')).toHaveLength(1);
  });

  it('is announced by the daily job when the message failed', async () => {
    const event = await createEvent(0, { capacity: 1 });
    const first = await book(event);
    await book(event);
    broken = true;
    expect(await offerTo(first.reference)).toEqual([]);
    broken = false;
    await runDailyJob(db, deps);
    expect(kinds(event.title)).toContain('waitlist_offer');
  });
});

it('lets a ticket in once, even when two phones scan it together (J5)', async () => {
  const event = await createEvent(0);
  await book(event);
  const { tickets } = sent[0]!;
  const scan = () => checkIn(db, deps, organizer, event.id, tickets[0]!.ticketCode);
  const results = await Promise.all([scan(), scan(), scan()]);
  expect(results.map((r) => r.status).sort()).toEqual(['already', 'already', 'checked_in']);
});

it('publishes only once the organizer agreement is accepted, and asks once (F-09)', async () => {
  const draft = () =>
    createEvent(0, { status: 'draft', activity: 'hiking', details: { difficulty: 2 } });
  const publish = async (agreement?: boolean) => {
    const { id } = await draft();
    return publishEvent(db, deps, organizer, id, agreement === undefined ? {} : { agreement });
  };
  expect(await needsAgreement(db, organizer)).toBe(true);
  await expect(publish()).rejects.toMatchObject({ messageKey: 'errors.agreementRequired' });
  expect((await publish(true)).problems).toEqual([]);
  expect(await needsAgreement(db, organizer)).toBe(false);
  expect((await publish()).problems).toEqual([]);
});
