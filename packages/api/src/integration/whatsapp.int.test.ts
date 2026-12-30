/**
 * Integration test on a real database: WhatsApp alerts to organizers (WAP-02).
 * The number is proved with a code; each alert reaches only who asked for it.
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own events and cleans up.
 */
import { createHttpDb, schema, withTransaction } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { createLocalMediaStorage } from '@doulisha/storage';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { ServiceDeps } from '../deps';
import type { Actor } from '../permissions';
import { createBooking } from '../services/booking';
import { runEveningJob, tomorrowInTunis } from '../services/jobs';
import { cancelOwnBooking } from '../services/refunds';
import {
  ALERTS_PER_DAY,
  CODES_PER_DAY,
  confirmWhatsAppCode,
  requestWhatsAppCode,
  sendAlerts,
  setWhatsAppAlerts,
  unlinkWhatsApp,
  whatsappStatus,
} from '../services/whatsapp';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const url = requireEnv('DATABASE_URL');
const db = createHttpDb(url);

type WhatsApp = NonNullable<ServiceDeps['whatsapp']>;
type Alert = Parameters<WhatsApp['sendAlert']>[0];
const run = `it-whatsapp-${Date.now()}`;
const phone = (n: number) => `+2169${String((Date.now() + n) % 10_000_000).padStart(7, '0')}`;
let alerts: Alert[] = [];
let codes: { to: string; code: string }[] = [];
let broken = false;

const off: ServiceDeps = {
  transaction: (fn) => withTransaction(url, fn),
  payments: {},
  media: createLocalMediaStorage({ secret: 'test', folder: 'doulisha/test' }),
  storage: {
    id: 'local',
    createUpload: () => Promise.reject(new Error('unused')),
    publicUrl: (k) => k,
  },
  appUrl: 'http://localhost:3000',
};
const deps: ServiceDeps = {
  ...off,
  whatsapp: {
    sendCode: (message) => {
      if (broken) return Promise.reject(new Error('refused'));
      codes.push(message);
      return Promise.resolve();
    },
    sendAnswer: () => Promise.reject(new Error('unused')),
    sendAlert: (alert) => {
      if (broken) return Promise.reject(new Error('refused'));
      alerts.push(alert);
      return Promise.resolve();
    },
  },
};

const userIds: string[] = [];
const eventIds: string[] = [];
let buyer: Actor;
let template: typeof schema.templates.$inferSelect;

async function createUser(name: string): Promise<Actor> {
  const [user] = await db
    .insert(schema.users)
    .values({ name, email: `${run}-${userIds.length}@phone.doulisha.invalid` })
    .returning();
  userIds.push(user!.id);
  return { userId: user!.id, roles: [], isAnonymous: false };
}

async function createEvent(organizer: Actor, startsAt = new Date(Date.now() + 30 * 86_400_000)) {
  const [event] = await db
    .insert(schema.events)
    .values({
      slug: `${run}-${eventIds.length}`,
      creatorId: organizer.userId,
      templateId: template.id,
      categoryId: template.categoryId,
      model: 'ticketed',
      status: 'published',
      title: `${run} ${eventIds.length}`,
      startsAt,
      venueName: 'Parking',
      city: 'Zaghouan',
      capacity: 2,
      registrationType: 'free_rsvp',
    })
    .returning();
  eventIds.push(event!.id);
  const [ticket] = await db
    .insert(schema.ticketTypes)
    .values({ eventId: event!.id, name: 'Standard', priceMillimes: 0, quantity: 10 })
    .returning();
  return { id: event!.id, ticketId: ticket!.id };
}

const book = (event: { id: string; ticketId: string }, using = deps) =>
  createBooking(
    db,
    using,
    buyer,
    {
      eventId: event.id,
      lines: [{ ticketTypeId: event.ticketId, quantity: 1 }],
      attendees: [{ fullName: 'Amira B.' }],
      answers: {},
      payment: null,
      payDeposit: false,
      idempotencyKey: `${run}-${Math.random()}`,
      utm: {},
    },
    'fr',
  );

async function link(actor: Actor, to: string) {
  await requestWhatsAppCode(db, deps, actor, { phone: to, locale: 'ar' });
  await confirmWhatsAppCode(db, deps, actor, codes.at(-1)!.code);
}

beforeAll(async () => {
  [template] = (await db.select().from(schema.templates).limit(1)) as [typeof template];
  buyer = await createUser('Buyer');
});

beforeEach(() => {
  alerts = [];
  codes = [];
  broken = false;
});

afterAll(async () => {
  if (eventIds.length) {
    await db.delete(schema.orders).where(inArray(schema.orders.eventId, eventIds));
    await db.delete(schema.events).where(inArray(schema.events.id, eventIds));
  }
  await db.delete(schema.users).where(inArray(schema.users.id, userIds));
});

describe('the number', () => {
  it('is linked by the right code only, with every alert on', async () => {
    const organizer = await createUser('Organizer');
    const to = phone(1);
    await requestWhatsAppCode(db, deps, organizer, { phone: to, locale: 'fr' });
    expect(codes).toMatchObject([{ to }]);
    const { code } = codes[0]!;
    const wrong = code === '000000' ? '000001' : '000000';
    await expect(confirmWhatsAppCode(db, deps, organizer, wrong)).rejects.toMatchObject({
      message: 'errors.wrongCode',
    });
    expect(await whatsappStatus(db, deps, organizer)).toMatchObject({ phone: null, alerts: [] });
    await confirmWhatsAppCode(db, deps, organizer, code);
    const status = await whatsappStatus(db, deps, organizer);
    expect(status).toMatchObject({ phone: to, pendingPhone: null });
    expect(status!.alerts).toHaveLength(5);
    // Used once.
    await expect(confirmWhatsAppCode(db, deps, organizer, code)).rejects.toThrow();
    // Someone else who proves the same number takes it over.
    const other = await createUser('Other');
    await link(other, to);
    expect(await whatsappStatus(db, deps, organizer)).toMatchObject({ phone: null });
  });

  it('refuses a code after five tries, or after ten minutes', async () => {
    const organizer = await createUser('Organizer');
    await requestWhatsAppCode(db, deps, organizer, { phone: phone(2), locale: 'fr' });
    const { code } = codes[0]!;
    const late = new Date(Date.now() + 11 * 60_000);
    await expect(confirmWhatsAppCode(db, deps, organizer, code, late)).rejects.toThrow();
    const wrong = code === '000000' ? '000001' : '000000';
    for (let i = 0; i < 4; i++) {
      await expect(confirmWhatsAppCode(db, deps, organizer, wrong)).rejects.toThrow();
    }
    await expect(confirmWhatsAppCode(db, deps, organizer, code)).rejects.toMatchObject({
      message: 'errors.wrongCode',
    });
  });

  it('cannot be flooded with codes, even from several accounts', async () => {
    const to = phone(3);
    const organizer = await createUser('Organizer');
    for (let i = 0; i < CODES_PER_DAY; i++) {
      await requestWhatsAppCode(db, deps, organizer, { phone: to, locale: 'fr' });
    }
    const other = await createUser('Other');
    await expect(
      requestWhatsAppCode(db, deps, other, { phone: to, locale: 'fr' }),
    ).rejects.toMatchObject({ message: 'errors.tooManyCodes' });
  });

  it('does not exist while WhatsApp is off', async () => {
    expect(await whatsappStatus(db, off, buyer)).toBeNull();
    await expect(
      requestWhatsAppCode(db, off, buyer, { phone: phone(4), locale: 'fr' }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('alerts', () => {
  it('tell about a booking, a full event and a cancellation', async () => {
    const organizer = await createUser('Organizer');
    await link(organizer, phone(5));
    const event = await createEvent(organizer);
    await book(event);
    expect(alerts).toMatchObject([
      { kind: 'new_booking', buyer: 'Amira B.', places: 1, status: 'confirmed', fill: '1/2' },
    ]);
    expect(alerts[0]).toMatchObject({ locale: 'ar', eventId: event.id });
    const { reference } = await book(event);
    expect(alerts.map((a) => a.kind)).toEqual(['new_booking', 'new_booking', 'event_full']);
    alerts = [];
    await cancelOwnBooking(db, deps, buyer, reference);
    expect(alerts).toMatchObject([{ kind: 'cancellation', places: 1, fill: '1/2' }]);
    // Full a second time the same day: the booking is news, the fill is not.
    alerts = [];
    await book(event);
    expect(alerts.map((a) => a.kind)).toEqual(['new_booking']);
  });

  it('reach only the people of the event, for what they chose', async () => {
    const organizer = await createUser('Organizer');
    const stranger = await createUser('Stranger');
    await link(organizer, phone(6));
    await link(stranger, phone(7));
    await setWhatsAppAlerts(db, deps, organizer, ['event_full']);
    const event = await createEvent(organizer);
    await book(event);
    expect(alerts).toEqual([]);
    await book(event);
    expect(alerts.map((a) => a.kind)).toEqual(['event_full']);
    alerts = [];
    await unlinkWhatsApp(db, organizer);
    await book(await createEvent(organizer));
    expect(alerts).toEqual([]);
  });

  it('never make a booking fail, and stop at the daily limit', async () => {
    const organizer = await createUser('Organizer');
    await link(organizer, phone(8));
    const event = await createEvent(organizer);
    broken = true;
    await expect(book(event)).resolves.toMatchObject({ status: 'confirmed' });
    broken = false;
    // The failed message was not counted.
    const m = schema.whatsappMessages;
    expect(await db.select().from(m).where(eq(m.eventId, event.id))).toEqual([]);
    const build = () => Promise.resolve({ kind: 'event_full' as const, places: 2 });
    for (let i = 0; i < ALERTS_PER_DAY; i++) {
      expect(await sendAlerts(db, deps, event.id, build, 'event_full')).toBe(1);
    }
    expect(await sendAlerts(db, deps, event.id, build, 'event_full')).toBe(0);
  });

  it('sum up tomorrow’s trip in the evening, once', async () => {
    const organizer = await createUser('Organizer');
    await link(organizer, phone(9));
    const { from } = tomorrowInTunis(new Date());
    const event = await createEvent(organizer, new Date(from.getTime() + 8 * 3_600_000));
    await book(event);
    alerts = [];
    const mine = () => alerts.filter((a) => a.eventId === event.id);
    await runEveningJob(db, deps);
    expect(mine()).toMatchObject([{ kind: 'evening', confirmed: 1, waiting: 0 }]);
    await runEveningJob(db, deps);
    expect(mine()).toHaveLength(1);
    expect(await runEveningJob(db, off)).toEqual({ summaries: 0, failures: 0 });
  });
});
