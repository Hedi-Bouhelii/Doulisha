/**
 * Integration test on a real database: people who help at the door read the
 * list of one trip and check people in, nothing else.
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own events and cleans up.
 */
import { createHttpDb, schema, withTransaction } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { ServiceDeps } from '../deps';
import type { Actor } from '../permissions';
import { getEditableEvent } from '../services/event-editor';
import { checkIn, listAttendees, organizerDashboard } from '../services/organizer-tools';
import {
  acceptStaffInvitation,
  doorList,
  helpingAt,
  inviteStaff,
  listStaff,
  removeStaff,
  STAFF_PER_EVENT,
  staffInvitation,
} from '../services/staff';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const url = requireEnv('DATABASE_URL');
const db = createHttpDb(url);
const deps = {
  transaction: <T>(fn: Parameters<typeof withTransaction<T>>[1]) => withTransaction(url, fn),
  payments: {},
} as unknown as ServiceDeps;

const DAY = 86_400_000;
const run = `it-staff-${Date.now()}`;
const userIds: string[] = [];
const eventIds: string[] = [];
let owner: Actor;
let helper: Actor;
let other: Actor;
let eventId: string;
let otherEventId: string;
const code = `C${Date.now().toString(36).toUpperCase()}`;

async function createUser(name: string): Promise<Actor> {
  const [user] = await db
    .insert(schema.users)
    .values({ name, email: `${run}-${userIds.length}@phone.doulisha.invalid` })
    .returning();
  userIds.push(user!.id);
  return { userId: user!.id, roles: [], isAnonymous: false };
}

async function createEvent() {
  const name = `${run}-${eventIds.length}`;
  const [template] = await db.select().from(schema.templates).limit(1);
  const [event] = await db
    .insert(schema.events)
    .values({
      slug: name,
      creatorId: owner.userId,
      templateId: template!.id,
      categoryId: template!.categoryId,
      model: 'ticketed',
      status: 'published',
      title: name,
      startsAt: new Date(Date.now() + DAY),
      city: 'Zaghouan',
      registrationType: 'pay_at_door',
    })
    .returning();
  eventIds.push(event!.id);
  return event!.id;
}

async function book(fullName: string, ticketCode: string, status: 'confirmed' | 'waitlisted') {
  const [order] = await db
    .insert(schema.orders)
    .values({
      reference: `S${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      eventId,
      buyerId: other.userId,
      status: 'awaiting_payment',
      totalMillimes: 20_000,
    })
    .returning();
  const [booking] = await db
    .insert(schema.bookings)
    .values({ eventId, orderId: order!.id, status })
    .returning();
  await db.insert(schema.attendees).values({
    eventId,
    bookingId: booking!.id,
    fullName,
    phone: '+21620111222',
    email: 'private@example.com',
    notes: 'Allergic to nuts',
    ticketCode,
  });
}

const link = async (label: string) => {
  await inviteStaff(db, owner, { eventId, label });
  const staff = await listStaff(db, owner, eventId);
  return staff.find((s) => s.label === label)!;
};
const forbidden = { message: 'errors.forbidden' };
const notFound = { message: 'errors.notFound' };

beforeAll(async () => {
  owner = await createUser('Owner');
  helper = await createUser('Helper');
  other = await createUser('Other');
  eventId = await createEvent();
  otherEventId = await createEvent();
  await book('Leila', code, 'confirmed');
  await book('Waiting', `${code}W`, 'waitlisted');
});

afterAll(async () => {
  const orders = db
    .select({ id: schema.orders.id })
    .from(schema.orders)
    .where(inArray(schema.orders.eventId, eventIds));
  // Money records restrict deletes; this test's own rows go first.
  await db.delete(schema.ledgerEntries).where(inArray(schema.ledgerEntries.orderId, orders));
  await db.delete(schema.payments).where(inArray(schema.payments.orderId, orders));
  await db.delete(schema.orders).where(inArray(schema.orders.eventId, eventIds));
  await db.delete(schema.events).where(inArray(schema.events.id, eventIds));
  await db.delete(schema.users).where(inArray(schema.users.id, userIds));
});

describe('help at the door', () => {
  it('opens the list with an accepted link, for that trip only', async () => {
    await expect(doorList(db, helper, eventId)).rejects.toMatchObject(forbidden);
    await expect(inviteStaff(db, helper, { eventId, label: 'Me' })).rejects.toMatchObject(
      forbidden,
    );
    const { token } = await link('Sami');
    expect(await staffInvitation(db, null, token!)).toMatchObject({ eventId, accepted: false });
    // Reading the link is not accepting it.
    await expect(doorList(db, helper, eventId)).rejects.toMatchObject(forbidden);

    expect(await acceptStaffInvitation(db, helper, token!)).toEqual({ eventId });
    const door = await doorList(db, helper, eventId);
    expect(door.manages).toBe(false);
    expect(door.people.map((p) => p.fullName)).toEqual(['Leila']);
    // What the door does not need stays with the organizer.
    expect(JSON.stringify(door)).not.toMatch(/private@example|Allergic/);
    expect((await helpingAt(db, helper)).map((trip) => trip.id)).toEqual([eventId]);

    await expect(doorList(db, helper, otherEventId)).rejects.toMatchObject(forbidden);
    await expect(listAttendees(db, helper, eventId)).rejects.toMatchObject(forbidden);
    await expect(getEditableEvent(db, helper, eventId)).rejects.toMatchObject(forbidden);
    await expect(listStaff(db, helper, eventId)).rejects.toMatchObject(forbidden);
  });

  it('gives a link to one person only', async () => {
    const { token } = await link('Ines');
    const results = await Promise.allSettled([
      acceptStaffInvitation(db, other, token!),
      acceptStaffInvitation(db, await createUser('Third'), token!),
    ]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const ines = (await listStaff(db, owner, eventId)).find((s) => s.label === 'Ines')!;
    expect(ines).toMatchObject({ token: null });
    expect(['Other', 'Third']).toContain(ines.member);
    await expect(staffInvitation(db, null, token!)).rejects.toMatchObject(notFound);
  });

  it('checks people in and records the cash under the helper', async () => {
    const scan = (collect: boolean) => checkIn(db, deps, helper, eventId, code, { collect });
    expect(await scan(false)).toMatchObject({ status: 'payment_due', dueMillimes: 20_000 });
    // Two orders of 20 DT: one still waits after the cash of the other.
    const money = async () => (await organizerDashboard(db, owner)).totals;
    expect(await money()).toMatchObject({
      revenueMillimes: 0,
      pendingMillimes: 40_000,
      pendingOrders: 2,
    });
    expect(await scan(true)).toMatchObject({ status: 'checked_in', fullName: 'Leila' });
    expect(await money()).toMatchObject({
      revenueMillimes: 20_000,
      pendingMillimes: 20_000,
      pendingOrders: 1,
    });
    const [leila] = await db
      .select()
      .from(schema.attendees)
      .where(eq(schema.attendees.ticketCode, code));
    expect(leila!.checkedInById).toBe(helper.userId);
    const [payment] = await db
      .select()
      .from(schema.payments)
      .innerJoin(schema.orders, eq(schema.orders.id, schema.payments.orderId))
      .where(eq(schema.orders.eventId, eventId));
    expect(payment!.payments.confirmedById).toBe(helper.userId);
  });

  it('closes a day after the trip, and as soon as the organizer says so', async () => {
    const setStart = (startsAt: Date) =>
      db.update(schema.events).set({ startsAt }).where(eq(schema.events.id, eventId));
    await setStart(new Date(Date.now() - 12 * 3_600_000));
    expect((await doorList(db, helper, eventId)).people).toHaveLength(1);
    await setStart(new Date(Date.now() - 1.5 * DAY));
    await expect(doorList(db, helper, eventId)).rejects.toMatchObject(forbidden);
    await expect(checkIn(db, deps, helper, eventId, code)).rejects.toMatchObject(forbidden);
    expect(await helpingAt(db, helper)).toEqual([]);
    // The organizer keeps the list.
    expect((await doorList(db, owner, eventId)).manages).toBe(true);

    await setStart(new Date(Date.now() + DAY));
    const sami = (await listStaff(db, owner, eventId)).find((s) => s.label === 'Sami')!;
    await expect(removeStaff(db, helper, sami.id)).rejects.toMatchObject(forbidden);
    await removeStaff(db, owner, sami.id);
    await expect(doorList(db, helper, eventId)).rejects.toMatchObject(forbidden);
  });

  it('limits the links of a trip', async () => {
    const free = STAFF_PER_EVENT - (await listStaff(db, owner, eventId)).length;
    for (let i = 0; i < free; i++) await link(`Helper ${i}`);
    await expect(link('One more')).rejects.toMatchObject({ message: 'errors.tooManyStaff' });
  });
});
