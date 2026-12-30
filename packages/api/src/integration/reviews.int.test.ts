/**
 * Integration test on a real database: reviews by people who were there
 * (TRS-02), the organizer's answer, moderation, and the average.
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own events and cleans up.
 */
import { createHttpDb, schema, withTransaction } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { Actor } from '../permissions';
import { answerReports, listReports, restoreReported } from '../services/moderation';
import { createReport } from '../services/reports';
import {
  deleteReview,
  eventReviews,
  organizerRatings,
  organizerReviews,
  replyToReview,
  saveReview,
} from '../services/reviews';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const url = requireEnv('DATABASE_URL');
const db = createHttpDb(url);
const deps = {
  transaction: <T>(fn: Parameters<typeof withTransaction<T>>[1]) => withTransaction(url, fn),
};

const DAY = 86_400_000;
const run = `it-reviews-${Date.now()}`;
const userIds: string[] = [];
const eventIds: string[] = [];
let owner: Actor;
let amel: Actor;
let sami: Actor;
let profileId: string;
let past: string;
let trips = 0;

async function createUser(name: string): Promise<Actor> {
  const [user] = await db
    .insert(schema.users)
    .values({ name, email: `${run}-${userIds.length}@phone.doulisha.invalid` })
    .returning();
  userIds.push(user!.id);
  return { userId: user!.id, roles: [], isAnonymous: false };
}

async function createEvent(
  values: Partial<typeof schema.events.$inferInsert>,
  people: { actor: Actor; checkedIn: boolean }[],
) {
  const name = `${run}-${trips++}`;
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
      startsAt: new Date(Date.now() - DAY),
      venueName: 'Parking',
      city: 'Zaghouan',
      registrationType: 'free_rsvp',
      ...values,
    })
    .returning();
  eventIds.push(event!.id);
  for (const { actor, checkedIn } of people) {
    const [order] = await db
      .insert(schema.orders)
      .values({
        reference: `R${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        eventId: event!.id,
        buyerId: actor.userId,
        status: 'paid',
        totalMillimes: 0,
      })
      .returning();
    const [booking] = await db
      .insert(schema.bookings)
      .values({ eventId: event!.id, orderId: order!.id, status: 'confirmed' })
      .returning();
    await db.insert(schema.attendees).values({
      eventId: event!.id,
      bookingId: booking!.id,
      userId: actor.userId,
      fullName: 'Someone',
      ticketCode: `${run}-${Math.random()}`,
      checkedInAt: checkedIn ? new Date() : null,
    });
  }
  return event!.id;
}

const write = (actor: Actor, eventId: string, rating: number, body: string | null = null) =>
  saveReview(db, actor, { eventId, rating, body });

beforeAll(async () => {
  owner = await createUser('Owner');
  amel = await createUser('Amel');
  sami = await createUser('Sami');
  const [profile] = await db
    .insert(schema.organizerProfiles)
    .values({ ownerUserId: owner.userId, slug: run, name: run, legalStatus: 'independent' })
    .returning();
  profileId = profile!.id;
  past = await createEvent({}, [
    { actor: amel, checkedIn: true },
    { actor: sami, checkedIn: false },
    { actor: owner, checkedIn: true },
  ]);
});

afterAll(async () => {
  await db.delete(schema.reports).where(inArray(schema.reports.reporterId, userIds));
  if (eventIds.length) {
    await db.delete(schema.orders).where(inArray(schema.orders.eventId, eventIds));
    await db.delete(schema.events).where(inArray(schema.events.id, eventIds));
  }
  await db.delete(schema.organizerProfiles).where(eq(schema.organizerProfiles.slug, run));
  await db.delete(schema.users).where(inArray(schema.users.id, userIds));
});

describe('who can review', () => {
  it('is someone who was checked in, once the trip is over', async () => {
    const refused = { message: 'errors.cannotReview' };
    // Did not come; runs the trip; never booked.
    await expect(write(sami, past, 5)).rejects.toMatchObject(refused);
    await expect(write(owner, past, 5)).rejects.toMatchObject(refused);
    await expect(write(await createUser('Stranger'), past, 1)).rejects.toMatchObject(refused);
    // Under way, cancelled, private.
    const people = [{ actor: amel, checkedIn: true }];
    const closed = await Promise.all([
      createEvent({ endsAt: new Date(Date.now() + DAY) }, people),
      createEvent({ status: 'cancelled' }, people),
      createEvent({ visibility: 'private' }, people),
    ]);
    for (const id of closed) await expect(write(amel, id, 5)).rejects.toMatchObject(refused);

    await write(amel, past, 4, 'Belle sortie');
    await write(amel, past, 5, 'Très belle sortie');
    const page = await eventReviews(db, amel, past);
    expect(page.items).toMatchObject([
      { rating: 5, body: 'Très belle sortie', author: { name: 'Amel' }, isMine: true },
    ]);
    expect(page.own).toEqual({
      canReview: true,
      review: { rating: 5, body: 'Très belle sortie' },
    });
    expect((await eventReviews(db, null, past)).own.canReview).toBe(false);
  });
});

describe('the average', () => {
  it('covers every trip of the organizer, and shows before the next one', async () => {
    const next = await createEvent({ startsAt: new Date(Date.now() + 5 * DAY) }, []);
    const link = await createEvent({ visibility: 'unlisted' }, [
      { actor: amel, checkedIn: true },
      { actor: sami, checkedIn: true },
    ]);
    await write(amel, link, 4);
    await write(sami, link, 4);
    const rating = { average: 4.3, count: 3 };
    expect((await organizerRatings(db, [profileId])).get(profileId)).toEqual(rating);
    const page = await eventReviews(db, null, next);
    expect(page.rating).toEqual(rating);
    // A trip opened by its link only is not named.
    expect(page.items.map((item) => item.event?.slug ?? null)).toEqual([null, null, `${run}-0`]);
    expect((await organizerReviews(db, null, profileId)).rating).toEqual(rating);
  });
});

describe('the organizer', () => {
  it('answers once, in public, and only on their own trips', async () => {
    const [review] = (await eventReviews(db, owner, past)).items.filter((item) => item.body);
    expect(review).toMatchObject({ canReply: true, reply: null });
    const reply = { reviewId: review!.id, reply: 'Merci !' };
    await expect(replyToReview(db, sami, reply)).rejects.toMatchObject({
      message: 'errors.forbidden',
    });
    const admin: Actor = { ...sami, roles: ['admin'] };
    await expect(replyToReview(db, admin, reply)).rejects.toMatchObject({
      message: 'errors.forbidden',
    });
    await replyToReview(db, owner, reply);
    expect((await organizerReviews(db, null, profileId)).items).toContainEqual(
      expect.objectContaining({ id: review!.id, reply: 'Merci !', canReply: false }),
    );
  });
});

describe('moderation', () => {
  it('takes a reported review off, for good unless put back', async () => {
    const { items } = await eventReviews(db, owner, past);
    const review = items.find((item) => item.body)!;
    const target = { targetType: 'review' as const, targetId: review.id };
    await createReport(db, owner, { ...target, reason: 'other' });
    expect((await listReports(db)).open).toContainEqual(
      expect.objectContaining({
        ...target,
        removable: true,
        target: expect.objectContaining({
          text: '5/5\nTrès belle sortie\n↩ Merci !',
          href: `/events/${run}-0?tab=reviews`,
        }) as unknown,
      }),
    );
    await answerReports(deps, owner, { ...target, remove: true });
    expect((await organizerRatings(db, [profileId])).get(profileId)).toEqual({
      average: 4,
      count: 2,
    });
    await expect(write(amel, past, 5)).rejects.toMatchObject({ message: 'errors.cannotReview' });
    await deleteReview(db, amel, past);
    await restoreReported(db, target);
    expect((await organizerRatings(db, [profileId])).get(profileId)!.count).toBe(3);
    // Their own words are theirs to take back.
    await deleteReview(db, amel, past);
    expect((await organizerRatings(db, [profileId])).get(profileId)!.count).toBe(2);
  });
});
