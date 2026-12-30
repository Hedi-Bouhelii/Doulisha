/**
 * Integration test on a real database: who came before, who agreed to hear
 * about the next trips, and invitations sent once (PRT-06).
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own events and cleans up.
 */
import { createHttpDb, schema, withTransaction } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { and, eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { ServiceDeps, TripInvite } from '../deps';
import type { Actor } from '../permissions';
import { createBooking } from '../services/booking';
import {
  contactingOrganizers,
  invitableTrips,
  inviteAudience,
  inviteToTrip,
  pastPeople,
  stopContact,
} from '../services/past-people';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const url = requireEnv('DATABASE_URL');
const db = createHttpDb(url);

let sent: TripInvite[] = [];
let broken = false;
const deps = {
  transaction: <T>(fn: Parameters<typeof withTransaction<T>>[1]) => withTransaction(url, fn),
  payments: {},
  sendInvite: (invite: TripInvite) => {
    if (broken) return Promise.reject(new Error('down'));
    sent.push(invite);
    return Promise.resolve();
  },
} as unknown as ServiceDeps;

const DAY = 86_400_000;
const run = `it-past-${Date.now()}`;
const userIds: string[] = [];
const eventIds: string[] = [];
let owner: Actor;
let amel: Actor;
let sami: Actor;
let ines: Actor;
let profileId: string;
let next: string;

async function createUser(name: string): Promise<Actor> {
  const [user] = await db
    .insert(schema.users)
    .values({ name, email: `${run}-${userIds.length}@phone.doulisha.invalid` })
    .returning();
  userIds.push(user!.id);
  return { userId: user!.id, roles: [], isAnonymous: false };
}

async function createEvent(values: Partial<typeof schema.events.$inferInsert> = {}) {
  const name = `${run}-${eventIds.length}`;
  const [template] = await db.select().from(schema.templates).limit(1);
  const [event] = await db
    .insert(schema.events)
    .values({
      slug: name,
      creatorId: owner.userId,
      organizerProfileId: profileId,
      templateId: template!.id,
      categoryId: template!.categoryId,
      model: 'ticketed',
      status: 'published',
      title: name,
      startsAt: new Date(Date.now() + 5 * DAY),
      city: 'Zaghouan',
      registrationType: 'free_rsvp',
      ...values,
    })
    .returning();
  eventIds.push(event!.id);
  await db
    .insert(schema.ticketTypes)
    .values({ eventId: event!.id, name: 'Standard', priceMillimes: 0 });
  return event!.id;
}

/** Books for real, so the box ticked at checkout is what is tested. */
async function book(
  actor: Actor,
  eventId: string,
  person: { fullName: string; phone?: string; email?: string },
  contactOk?: boolean,
) {
  const [ticket] = await db
    .select()
    .from(schema.ticketTypes)
    .where(eq(schema.ticketTypes.eventId, eventId));
  await createBooking(
    db,
    deps,
    actor,
    {
      eventId,
      lines: [{ ticketTypeId: ticket!.id, quantity: 2 }],
      attendees: [person, { fullName: `${person.fullName} +1` }],
      answers: {},
      payment: null,
      payDeposit: false,
      ...(contactOk === undefined ? {} : { contactOk }),
      idempotencyKey: `${run}-${Math.random()}`,
      utm: {},
    },
    'ar',
  );
}

/** The trip is over; `came` were let in. */
async function finish(eventId: string, days: number, came: string[]) {
  await db
    .update(schema.events)
    .set({ startsAt: new Date(Date.now() - days * DAY) })
    .where(eq(schema.events.id, eventId));
  if (came.length) {
    await db
      .update(schema.attendees)
      .set({ checkedInAt: new Date() })
      .where(and(eq(schema.attendees.eventId, eventId), inArray(schema.attendees.fullName, came)));
  }
}

beforeAll(async () => {
  owner = await createUser('Owner');
  amel = await createUser('Amel');
  sami = await createUser('Sami');
  ines = await createUser('Ines');
  const [profile] = await db
    .insert(schema.organizerProfiles)
    .values({ ownerUserId: owner.userId, slug: run, name: 'Club', legalStatus: 'independent' })
    .returning();
  profileId = profile!.id;

  const first = await createEvent();
  await book(amel, first, { fullName: 'Amel', email: 'amel@example.com' }, true);
  await book(sami, first, { fullName: 'Sami', phone: '+21620111222' }, false);
  await finish(first, 30, ['Amel', 'Amel +1']);
  const second = await createEvent();
  await book(amel, second, { fullName: 'Amel B.', phone: '+21620333444' });
  await book(ines, second, { fullName: 'Ines', phone: '+21620555666' }, true);
  // Nobody was scanned that day.
  await finish(second, 10, []);
  next = await createEvent();
});

afterAll(async () => {
  await db.delete(schema.orders).where(inArray(schema.orders.eventId, eventIds));
  await db.delete(schema.events).where(inArray(schema.events.id, eventIds));
  await db.delete(schema.organizerProfiles).where(eq(schema.organizerProfiles.slug, run));
  await db.delete(schema.users).where(inArray(schema.users.id, userIds));
});

beforeEach(() => {
  sent = [];
});

describe('people who came before', () => {
  it('are one line each, with the trips they missed', async () => {
    const { people, withoutContact } = await pastPeople(db, owner);
    expect(
      people.map(({ name, trips, missed, agreed }) => ({ name, trips, missed, agreed })),
    ).toEqual([
      { name: 'Amel B.', trips: 2, missed: 0, agreed: true },
      { name: 'Ines', trips: 1, missed: 0, agreed: true },
      { name: 'Sami', trips: 1, missed: 1, agreed: false },
    ]);
    expect(withoutContact).toBe(4);
    // Their contacts stay on the trip they were given for.
    expect(JSON.stringify(people)).not.toMatch(/\+216|example\.com/);
  });

  it('are shown to nobody else, not even an admin', async () => {
    const nobody = { people: [], withoutContact: 0 };
    expect(await pastPeople(db, amel)).toEqual(nobody);
    expect(await pastPeople(db, { ...amel, roles: ['admin'] })).toEqual(nobody);
    await expect(inviteAudience(db, deps, amel, next)).rejects.toMatchObject({
      message: 'errors.forbidden',
    });
  });
});

describe('inviting them again', () => {
  it('reaches only those who agreed, by e-mail or by the organizer', async () => {
    expect((await invitableTrips(db, owner)).map((trip) => trip.id)).toEqual([next]);
    // Amel gave an e-mail to the first trip, and a phone to the latest one.
    expect(await inviteAudience(db, deps, owner, next)).toMatchObject({
      byEmail: 0,
      yourself: [
        { name: 'Amel B.', phone: '+21620333444' },
        { name: 'Ines', phone: '+21620555666' },
      ],
      already: 0,
    });
    await db
      .update(schema.attendees)
      .set({ email: 'amel@example.com' })
      .where(eq(schema.attendees.fullName, 'Amel B.'));
    expect(await inviteAudience(db, deps, owner, next)).toMatchObject({ byEmail: 1 });
    // Without e-mail, everyone is left to the organizer.
    expect(await inviteAudience(db, {}, owner, next)).toMatchObject({ byEmail: 0 });
  });

  it('writes once per trip, and once a week', async () => {
    broken = true;
    await inviteToTrip(db, deps, owner, { eventId: next, note: null });
    broken = false;
    const send = () => inviteToTrip(db, deps, owner, { eventId: next, note: 'Venez !' });
    const results = await Promise.all([send(), send()]);
    expect(results.map((r) => r.told).sort()).toEqual([0, 1]);
    expect(sent).toMatchObject([
      {
        userId: amel.userId,
        to: 'amel@example.com',
        locale: 'ar',
        organizer: { id: profileId, name: 'Club' },
        note: 'Venez !',
      },
    ]);
    const other = await createEvent();
    expect(await inviteAudience(db, deps, owner, other)).toMatchObject({ byEmail: 0, already: 1 });
    const later = new Date(Date.now() + 8 * DAY);
    await db
      .update(schema.events)
      .set({ startsAt: new Date(Date.now() + 20 * DAY) })
      .where(inArray(schema.events.id, [other, next]));
    expect(await inviteAudience(db, deps, owner, other, later)).toMatchObject({ byEmail: 1 });
    expect(await inviteAudience(db, deps, owner, next, later)).toMatchObject({
      byEmail: 0,
      already: 1,
    });
  });

  it('leaves out who has a place, who blocked, and who said stop', async () => {
    const trip = await createEvent({ organizerProfileId: profileId });
    const names = async () =>
      (await inviteAudience(db, {}, owner, trip)).yourself.map((person) => person.name);
    expect(await names()).toEqual(['Ines']);
    await db.insert(schema.blocks).values({ blockerId: ines.userId, blockedId: owner.userId });
    expect(await names()).toEqual([]);
    await db.delete(schema.blocks).where(eq(schema.blocks.blockerId, ines.userId));
    await book(ines, trip, { fullName: 'Ines', phone: '+21620555666' });
    expect(await names()).toEqual([]);

    expect(await contactingOrganizers(db, amel)).toEqual([{ id: profileId, name: 'Club' }]);
    expect(await contactingOrganizers(db, sami)).toEqual([]);
    await stopContact(db, amel.userId, profileId);
    expect(await contactingOrganizers(db, amel)).toEqual([]);
    expect(await inviteAudience(db, deps, owner, trip)).toMatchObject({ byEmail: 0, already: 0 });
  });

  it('is refused for a private or finished trip', async () => {
    const refused = { message: 'errors.eventNotBookable' };
    for (const values of [
      { visibility: 'private' as const },
      { startsAt: new Date(Date.now() - DAY) },
      { organizerProfileId: null },
    ]) {
      const id = await createEvent(values);
      await expect(inviteAudience(db, deps, owner, id)).rejects.toMatchObject(refused);
    }
  });
});
