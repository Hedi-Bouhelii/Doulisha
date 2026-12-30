/**
 * Integration test on a real database: questions on WhatsApp (WAP-01, WAP-03,
 * WAP-06; tests W1, W3, W4, W6, W7). Answers are compared with the dashboard's
 * own services.
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own events and cleans up.
 */
import { createHttpDb, schema, withTransaction } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { fromTunisInput, toTunisInput } from '@doulisha/i18n';
import { createLocalMediaStorage } from '@doulisha/storage';
import { and, eq, inArray, like } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { ServiceDeps } from '../deps';
import type { Actor } from '../permissions';
import { listAttendees, organizerDashboard } from '../services/organizer-tools';
import {
  ANSWERS_PER_DAY,
  answerWhatsApp,
  forgetUnknownNumbers,
  type WhatsAppAnswer,
} from '../services/whatsapp-questions';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const url = requireEnv('DATABASE_URL');
const db = createHttpDb(url);

const DAY = 86_400_000;
const run = `it-wa-questions-${Date.now()}`;
const number = (n: number) => `+2165${String((Date.now() + n) % 10_000_000).padStart(7, '0')}`;
const PHONES = { organizer: number(1), other: number(2), stranger: number(3), idle: number(4) };

let sent: { to: string; locale: string; answer: WhatsAppAnswer }[] = [];
const unused = () => Promise.reject(new Error('unused'));
const deps: ServiceDeps = {
  transaction: (fn) => withTransaction(url, fn),
  payments: {},
  media: createLocalMediaStorage({ secret: 'test', folder: 'doulisha/test' }),
  storage: { id: 'local', createUpload: unused, publicUrl: (k) => k },
  appUrl: 'http://localhost:3000',
  whatsapp: {
    sendCode: unused,
    sendAlert: unused,
    sendAnswer: (message) => {
      sent.push(message);
      return Promise.resolve();
    },
  },
};

const userIds: string[] = [];
const eventIds: string[] = [];
let organizer: Actor;
let zaghouan: string;
let draham: string;
let foreign: string;
let messages = 0;

async function createUser(name: string, phone: string): Promise<Actor> {
  const [user] = await db
    .insert(schema.users)
    .values({ name, email: `${run}-${userIds.length}@phone.doulisha.invalid` })
    .returning();
  userIds.push(user!.id);
  await db
    .insert(schema.whatsappLinks)
    .values({ userId: user!.id, phone, verifiedAt: new Date(), locale: 'fr' });
  return { userId: user!.id, roles: [], isAnonymous: false };
}

/** At 09:00 Tunisia time, so many days from today. */
const morning = (days: number) =>
  fromTunisInput(`${toTunisInput(new Date(Date.now() + days * DAY)).slice(0, 10)}T09:00`)!;

async function createEvent(creatorId: string, title: string, days: number) {
  const [template] = await db.select().from(schema.templates).limit(1);
  const [event] = await db
    .insert(schema.events)
    .values({
      slug: `${run}-${eventIds.length}`,
      creatorId,
      templateId: template!.id,
      categoryId: template!.categoryId,
      model: 'ticketed',
      status: 'published',
      title,
      startsAt: morning(days),
      venueName: 'Parking',
      city: 'Zaghouan',
      capacity: 20,
      registrationType: 'pay_at_door',
    })
    .returning();
  eventIds.push(event!.id);
  return event!.id;
}

/** An order as the booking service leaves it. */
async function addOrder(
  eventId: string,
  names: string[],
  options: {
    paid: number;
    total: number;
    status?: 'confirmed' | 'held' | 'waitlisted' | 'cancelled';
    pointId?: string;
    holdExpiresAt?: Date;
  },
) {
  const status = options.status ?? 'confirmed';
  const [order] = await db
    .insert(schema.orders)
    .values({
      reference: `T${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      eventId,
      buyerId: userIds[1]!,
      status:
        status === 'cancelled'
          ? 'cancelled'
          : options.paid >= options.total
            ? 'paid'
            : options.paid > 0
              ? 'partially_paid'
              : 'awaiting_payment',
      totalMillimes: options.total,
      paidMillimes: options.paid,
      idempotencyKey: `${run}-${Math.random()}`,
    })
    .returning();
  const [ticket] = await db
    .insert(schema.ticketTypes)
    .values({ eventId, name: 'Standard', priceMillimes: 30_000, quantity: 20 })
    .returning();
  const [booking] = await db
    .insert(schema.bookings)
    .values({
      eventId,
      orderId: order!.id,
      ticketTypeId: ticket!.id,
      quantity: names.length,
      places: names.length,
      status,
      meetingPointId: options.pointId ?? null,
      holdExpiresAt: options.holdExpiresAt ?? null,
    })
    .returning();
  await db.insert(schema.attendees).values(
    names.map((fullName) => ({
      eventId,
      bookingId: booking!.id,
      fullName,
      phone: '+21620999999',
      ticketCode: `${run}-${Math.random()}`,
    })),
  );
}

async function ask(text: string, options: { from?: string; choice?: string; at?: Date } = {}) {
  sent = [];
  await answerWhatsApp(db, deps, {
    id: `${run}-${++messages}`,
    from: options.from ?? PHONES.organizer,
    sentAt: options.at ?? new Date(),
    text,
    choice: options.choice ?? null,
  });
  return sent[0]?.answer;
}

beforeAll(async () => {
  organizer = await createUser('Organizer', PHONES.organizer);
  const other = await createUser('Other', PHONES.other);
  await createUser('Idle', PHONES.idle);
  zaghouan = await createEvent(organizer.userId, 'Randonnée à Zaghouan', 1);
  draham = await createEvent(organizer.userId, 'Randonnée à Aïn Draham', 12);
  foreign = await createEvent(other.userId, 'Sahara', 1);
  const [bab, ariana] = await db
    .insert(schema.meetingPoints)
    .values(
      ['Bab Saadoun', 'Ariana'].map((name) => ({
        eventId: zaghouan,
        name,
        meetAt: morning(1),
      })),
    )
    .returning();
  await addOrder(zaghouan, ['Amel', 'Sami'], { paid: 60_000, total: 60_000, pointId: bab!.id });
  await addOrder(zaghouan, ['Rim', 'Hana'], { paid: 20_000, total: 60_000, pointId: ariana!.id });
  await addOrder(zaghouan, ['Youssef'], { paid: 0, total: 30_000, pointId: bab!.id });
  await addOrder(zaghouan, ['Late'], {
    paid: 0,
    total: 30_000,
    status: 'held',
    holdExpiresAt: new Date(Date.now() - 60_000),
  });
  await addOrder(zaghouan, ['Queue'], { paid: 0, total: 30_000, status: 'waitlisted' });
  await addOrder(zaghouan, ['Gone'], { paid: 0, total: 30_000, status: 'cancelled' });
  await db.update(schema.events).set({ placesTaken: 6 }).where(eq(schema.events.id, zaghouan));
});

beforeEach(() => {
  sent = [];
});

afterAll(async () => {
  if (eventIds.length) {
    await db.delete(schema.orders).where(inArray(schema.orders.eventId, eventIds));
    await db.delete(schema.events).where(inArray(schema.events.id, eventIds));
  }
  await db.delete(schema.users).where(inArray(schema.users.id, userIds));
  await db.delete(schema.whatsappInbound).where(like(schema.whatsappInbound.id, `${run}%`));
});

describe('a number of no account (W1)', () => {
  it('is told how to sign up once a day, whatever it asks', async () => {
    expect(await ask('Combien de confirmés ?', { from: PHONES.stranger })).toEqual({
      kind: 'unknown_number',
    });
    expect(sent[0]!.locale).toBe('fr');
    expect(await ask('Et les impayés ?', { from: PHONES.stranger })).toBeUndefined();
    expect(await ask('', { from: PHONES.stranger, choice: `pickup:${zaghouan}` })).toBeUndefined();
  });

  it('is forgotten after a week', async () => {
    const rows = () =>
      db
        .select()
        .from(schema.whatsappInbound)
        .where(like(schema.whatsappInbound.onceKey, `${PHONES.stranger}%`));
    await forgetUnknownNumbers(db, new Date());
    expect(await rows()).toHaveLength(1);
    await db
      .update(schema.whatsappInbound)
      .set({ createdAt: new Date(Date.now() - 8 * DAY) })
      .where(like(schema.whatsappInbound.onceKey, `${PHONES.stranger}%`));
    await forgetUnknownNumbers(db, new Date());
    expect(await rows()).toHaveLength(0);
  });
});

describe('the figures (W3)', () => {
  it('are those of the dashboard', async () => {
    const answer = await ask('chhal confirmé ghodwa?');
    const [trip] = (await organizerDashboard(db, organizer)).events.filter(
      (e) => e.id === zaghouan,
    );
    const people = await listAttendees(db, organizer, zaghouan);
    // As when the dashboard is opened, the lapsed reservation is freed first, and its place
    // offered to the waitlist: still 6 taken, and nobody waiting to pay.
    expect(trip!.placesTaken).toBe(6);
    expect(people.find((a) => a.fullName === 'Late')!.payment).toBe('cancelled');
    expect(answer).toMatchObject({
      kind: 'summary',
      event: { id: zaghouan },
      capacity: trip!.capacity,
      placesTaken: trip!.placesTaken,
      confirmed: people.filter((a) => a.bookingStatus === 'confirmed').length,
      held: 0,
      waitlisted: people.filter((a) => a.payment === 'waitlisted').length,
      dueMillimes: 70_000,
    });
  });

  it('say who still has to pay, without a phone number', async () => {
    const answer = await ask('', { choice: `unpaid:${zaghouan}` });
    expect(answer).toMatchObject({
      kind: 'unpaid',
      dueMillimes: 70_000,
      orders: [
        { people: 2, dueMillimes: 40_000, receipt: false },
        { name: 'Youssef', people: 1, dueMillimes: 30_000, receipt: false },
      ],
    });
    expect(JSON.stringify(answer)).not.toContain('20999999');
  });

  it('list who starts where, or only the point that is named', async () => {
    const names = (answer?: WhatsAppAnswer) =>
      answer?.kind === 'pickup'
        ? Object.fromEntries(answer.points.map((p) => [p.name, [...p.people].sort()]))
        : null;
    expect(names(await ask('la liste de demain'))).toEqual({
      'Bab Saadoun': ['Amel', 'Sami', 'Youssef'],
      Ariana: ['Hana', 'Rim'],
    });
    expect(names(await ask('Pick-up list at Bab Saadoun tomorrow'))).toEqual({
      'Bab Saadoun': ['Amel', 'Sami', 'Youssef'],
    });
  });
});

describe('the trip', () => {
  it('is asked when several fit, and never guessed', async () => {
    expect(await ask('chkoun ma khallasch?')).toMatchObject({
      kind: 'choose',
      tool: 'unpaid',
      missed: false,
      events: [{ id: zaghouan }, { id: draham }],
    });
    expect(await ask('combien de confirmés aujourd’hui ?')).toMatchObject({
      kind: 'choose',
      missed: true,
    });
    expect(await ask('combien d’inscrits pour Draham ?')).toMatchObject({
      kind: 'summary',
      event: { id: draham },
      placesTaken: 0,
    });
  });

  it('of someone else is never found (W7)', async () => {
    for (const tool of ['summary', 'unpaid', 'pickup']) {
      expect(await ask('', { choice: `${tool}:${foreign}` })).toEqual({ kind: 'no_trip' });
    }
    expect(JSON.stringify(await ask('combien pour le Sahara ?'))).not.toContain(foreign);
    // The admin role does not open other people's trips here.
    await db.insert(schema.userRoles).values({ userId: organizer.userId, role: 'admin' });
    expect(await ask('', { choice: `summary:${foreign}` })).toEqual({ kind: 'no_trip' });
    await db
      .delete(schema.userRoles)
      .where(
        and(eq(schema.userRoles.userId, organizer.userId), eq(schema.userRoles.role, 'admin')),
      );
  });

  it('may not exist', async () => {
    expect(await ask('combien de confirmés ?', { from: PHONES.idle })).toEqual({
      kind: 'no_trip',
    });
  });
});

describe('everything else', () => {
  it('is declined in the language it was asked in (W6), and nothing is changed (W4)', async () => {
    expect(await ask('اكتبلي قصيدة')).toEqual({ kind: 'other' });
    expect(sent[0]!.locale).toBe('ar');
    expect(await ask('', { choice: 'confirm:everything' })).toEqual({ kind: 'other' });
    expect(await ask('Valide le paiement de Youssef')).toEqual({ kind: 'other' });
    expect(await ask('Comment vérifier un reçu ?')).toEqual({ kind: 'help', topic: 'payments' });
    const [due] = (await listAttendees(db, organizer, zaghouan)).filter(
      (a) => a.fullName === 'Youssef',
    );
    expect(due!.paidMillimes).toBe(0);
  });

  it('is answered once, soon, and not without end', async () => {
    const again = {
      id: `${run}-again`,
      from: PHONES.other,
      sentAt: new Date(),
      text: 'salut',
      choice: null,
    };
    await Promise.all([1, 2, 3].map(() => answerWhatsApp(db, deps, again)));
    expect(sent.map((s) => s.answer.kind)).toEqual(['menu']);
    expect(
      await ask('salut', { from: PHONES.other, at: new Date(Date.now() - 2 * DAY) }),
    ).toBeUndefined();

    await db.insert(schema.whatsappInbound).values(
      Array.from({ length: ANSWERS_PER_DAY - 1 }, (_, i) => ({
        id: `${run}-many-${i}`,
        userId: userIds[1]!,
      })),
    );
    expect(await ask('salut', { from: PHONES.other })).toEqual({ kind: 'too_many' });
    expect(await ask('salut', { from: PHONES.other })).toBeUndefined();
  });
});
