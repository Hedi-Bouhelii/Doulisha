/**
 * Integration test on a real database: payments without a gateway
 * (docs/decisions.md D1). A buyer accepts a waitlist offer by D17, cash or for
 * free, and pays a deposit then its balance, each with its own receipt.
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own events and cleans up.
 */
import { createHttpDb, schema, withTransaction } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { and, eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { BuyerNotice, ServiceDeps, TrackedEvent } from '../deps';
import { AppError } from '../errors';
import type { Actor } from '../permissions';
import { createBooking } from '../services/booking';
import {
  acceptOffer,
  attachProof,
  changeManualMethod,
  payOnline,
  recordManualPayment,
  reviewProof,
} from '../services/payments';
import { getMyOrder } from '../services/tickets';
import { createLocalMediaStorage } from '@doulisha/storage';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const url = requireEnv('DATABASE_URL');
const db = createHttpDb(url);

const notices: BuyerNotice[] = [];
const tracked: TrackedEvent[] = [];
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
  track: (event) => tracked.push(event),
  notify: (notice) => {
    notices.push(notice);
    return Promise.resolve();
  },
};

const HOUR = 3_600_000;
const run = `it-offline-${Date.now()}`;
const userIds: string[] = [];
let organizerId = '';
let buyer: Actor;
const eventIds: string[] = [];
let template: typeof schema.templates.$inferSelect;

type Kind = 'paid' | 'deposit' | 'pay_at_door' | 'free_rsvp';

async function createEvent(kind: Kind, price: number, deposit: number | null = null) {
  const [event] = await db
    .insert(schema.events)
    .values({
      slug: `${run}-${eventIds.length}`,
      creatorId: organizerId,
      templateId: template.id,
      categoryId: template.categoryId,
      model: 'ticketed',
      status: 'published',
      title: 'Offline payment test',
      startsAt: new Date(Date.now() + 30 * 24 * HOUR),
      capacity: 10,
      waitlistEnabled: true,
      registrationType: kind,
    })
    .returning();
  eventIds.push(event!.id);
  const [ticket] = await db
    .insert(schema.ticketTypes)
    .values({
      eventId: event!.id,
      name: 'Standard',
      priceMillimes: price,
      depositMillimes: deposit,
      quantity: 10,
    })
    .returning();
  return { eventId: event!.id, ticketId: ticket!.id };
}

function book(
  event: { eventId: string; ticketId: string },
  payment: 'online' | 'd17' | 'cash' | null,
  payDeposit = false,
  now = new Date(),
) {
  return createBooking(
    db,
    deps,
    buyer,
    {
      eventId: event.eventId,
      lines: [{ ticketTypeId: event.ticketId, quantity: 1 }],
      attendees: [{ fullName: 'Buyer', phone: '+21655123456' }],
      answers: {},
      payment,
      payDeposit,
      idempotencyKey: `${run}-${Math.random()}`,
      utm: {},
    },
    'fr',
    now,
  );
}

async function orderId(reference: string) {
  const [order] = await db
    .select({ id: schema.orders.id })
    .from(schema.orders)
    .where(eq(schema.orders.reference, reference));
  return order!.id;
}

/** A waitlisted booking that was just offered a place, holding it as `offerFreedPlaces` does. */
async function offered(kind: Kind, price: number, expiresAt = new Date(Date.now() + HOUR)) {
  const event = await createEvent(kind, price);
  await db
    .update(schema.events)
    .set({ placesTaken: 10, status: 'full' })
    .where(eq(schema.events.id, event.eventId));
  const method = kind === 'free_rsvp' ? null : kind === 'pay_at_door' ? 'cash' : 'd17';
  const { reference, status } = await book(event, method);
  expect(status).toBe('waitlisted');
  await db
    .update(schema.bookings)
    .set({ status: 'offered', offerExpiresAt: expiresAt })
    .where(eq(schema.bookings.orderId, await orderId(reference)));
  return reference;
}

async function sendReceipt(reference: string, name: string) {
  const [media] = await db
    .insert(schema.media)
    .values({
      ownerId: buyer.userId,
      kind: 'image',
      bucket: 'private',
      key: `doulisha/test/payment-proof/${buyer.userId}/${run}-${name}`,
      purpose: 'proof',
      format: 'jpg',
    })
    .returning();
  await attachProof(db, deps, buyer, reference, media!.id);
  const [proof] = await db
    .select({ id: schema.paymentProofs.id })
    .from(schema.paymentProofs)
    .innerJoin(schema.payments, eq(schema.payments.id, schema.paymentProofs.paymentId))
    .where(
      and(
        eq(schema.payments.orderId, await orderId(reference)),
        eq(schema.paymentProofs.status, 'pending'),
      ),
    );
  return proof!.id;
}

beforeAll(async () => {
  const users = await db
    .insert(schema.users)
    .values([
      { name: 'Integration organizer', email: `${run}-org@test.doulisha.invalid` },
      { name: 'Integration buyer', email: `${run}-buyer@test.doulisha.invalid` },
    ])
    .returning();
  userIds.push(...users.map((u) => u.id));
  organizerId = users[0]!.id;
  buyer = { userId: users[1]!.id, roles: ['participant'], isAnonymous: false };
  const [row] = await db
    .select()
    .from(schema.templates)
    .where(eq(schema.templates.key, 'workshop_class'));
  if (!row) throw new Error('Run the seed first (templates are missing)');
  template = row;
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

describe('waitlist offers without online payment (PRT-04)', () => {
  it('reserves the place by D17, then issues the ticket once the organizer is paid', async () => {
    const reference = await offered('paid', 30_000);
    await acceptOffer(db, deps, buyer, reference, 'd17');
    let order = await getMyOrder(db, buyer, reference);
    expect(order).toMatchObject({
      bookingStatus: 'held',
      orderStatus: 'awaiting_payment',
      manualMethod: 'd17',
      payNowMillimes: 30_000,
    });
    expect(order.tickets.every((t) => t.ticketCode === null)).toBe(true);
    expect(order.paymentDeadline!.getTime() - Date.now()).toBeGreaterThan(47 * HOUR);

    await recordManualPayment(deps, organizerId, await orderId(reference), 'd17');
    order = await getMyOrder(db, buyer, reference);
    expect(order.bookingStatus).toBe('confirmed');
    expect(order.tickets.every((t) => t.ticketCode !== null)).toBe(true);
  });

  it('confirms a free place and a place paid at the door at once', async () => {
    const free = await offered('free_rsvp', 0);
    await acceptOffer(db, deps, buyer, free, null);
    expect(await getMyOrder(db, buyer, free)).toMatchObject({
      bookingStatus: 'confirmed',
      orderStatus: 'paid',
    });
    const door = await offered('pay_at_door', 20_000);
    await acceptOffer(db, deps, buyer, door, 'cash');
    expect(await getMyOrder(db, buyer, door)).toMatchObject({
      bookingStatus: 'confirmed',
      orderStatus: 'awaiting_payment',
      manualMethod: 'cash',
    });
  });

  it('refuses a late answer, a missing or wrong method, and a second answer', async () => {
    const late = await offered('paid', 30_000, new Date(Date.now() - 1000));
    await expect(acceptOffer(db, deps, buyer, late, 'd17')).rejects.toMatchObject({
      messageKey: 'errors.holdExpired',
    });
    const reference = await offered('paid', 30_000);
    for (const method of [null, 'cash'] as const) {
      await expect(acceptOffer(db, deps, buyer, reference, method)).rejects.toMatchObject({
        messageKey: 'errors.paymentMethodNotAllowed',
      });
    }
    const answers = await Promise.allSettled([
      acceptOffer(db, deps, buyer, reference, 'd17'),
      acceptOffer(db, deps, buyer, reference, 'd17'),
    ]);
    expect(answers.filter((a) => a.status === 'fulfilled')).toHaveLength(1);
  });

  it("leaves another event's places alone when an offer expires", async () => {
    // The clock moves, not the offer: the daily job in another test file would release a late one.
    const late = await offered('paid', 30_000);
    const later = new Date(Date.now() + 2 * HOUR);
    const other = await createEvent('paid', 30_000);
    await db
      .update(schema.events)
      .set({ placesTaken: 10, status: 'full' })
      .where(eq(schema.events.id, other.eventId));
    expect((await book(other, 'd17', false, later)).status).toBe('waitlisted');
    const [row] = await db
      .select({ places: schema.events.placesTaken })
      .from(schema.events)
      .where(eq(schema.events.id, other.eventId));
    expect(row!.places).toBe(10);
    expect((await getMyOrder(db, buyer, late)).bookingStatus).toBe('offered');
  });

  it("refuses to accept someone else's offer", async () => {
    const reference = await offered('paid', 30_000);
    const stranger: Actor = { userId: organizerId, roles: ['participant'], isAnonymous: false };
    await expect(acceptOffer(db, deps, stranger, reference, 'd17')).rejects.toBeInstanceOf(
      AppError,
    );
  });
});

describe('deposit, then balance (PAY-03)', () => {
  it('asks for the deposit first, then the balance, and keeps the ticket valid', async () => {
    const event = await createEvent('deposit', 100_000, 30_000);
    const { reference } = await book(event, 'd17', true);
    expect((await getMyOrder(db, buyer, reference)).payNowMillimes).toBe(30_000);
    await reviewProof(deps, db, organizerId, await sendReceipt(reference, 'deposit'), {
      approve: true,
    });
    let order = await getMyOrder(db, buyer, reference);
    expect(order).toMatchObject({
      orderStatus: 'partially_paid',
      bookingStatus: 'confirmed',
      manualMethod: null,
      dueMillimes: 70_000,
    });

    await changeManualMethod(db, deps, buyer, reference, 'bank_transfer');
    await changeManualMethod(db, deps, buyer, reference, 'd17');
    order = await getMyOrder(db, buyer, reference);
    expect(order).toMatchObject({
      bookingStatus: 'confirmed',
      manualMethod: 'd17',
      payNowMillimes: 70_000,
    });
    await reviewProof(deps, db, organizerId, await sendReceipt(reference, 'balance'), {
      approve: true,
    });
    order = await getMyOrder(db, buyer, reference);
    expect(order).toMatchObject({ orderStatus: 'paid', dueMillimes: 0 });
    // F-04: one confirmation for the booking, one step per receipt, no personal data.
    expect(tracked.filter((e) => e.eventId === event.eventId).map((e) => e.name)).toEqual([
      null,
      'proof_validated',
      'booking_confirmed',
      'proof_validated',
    ]);
    await expect(changeManualMethod(db, deps, buyer, reference, 'd17')).rejects.toMatchObject({
      messageKey: 'errors.nothingToPay',
    });
  });
});

describe('online payment switched off (D1)', () => {
  it('is neither offered nor accepted', async () => {
    const event = await createEvent('paid', 30_000);
    await expect(book(event, 'online')).rejects.toMatchObject({
      messageKey: 'errors.paymentMethod',
    });
    const { reference } = await book(event, 'd17');
    expect((await getMyOrder(db, buyer, reference)).paymentMethods).toEqual([
      'd17',
      'bank_transfer',
    ]);
    await expect(payOnline(db, deps, buyer, reference, 'fr')).rejects.toMatchObject({
      messageKey: 'errors.paymentMethodNotAllowed',
    });
  });
});
