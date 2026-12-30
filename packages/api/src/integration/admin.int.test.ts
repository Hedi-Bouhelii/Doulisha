/**
 * Integration test on a real database: the back office (ACC-03, ADM-01, TRS-01).
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own events and cleans up.
 */
import { createHttpDb, schema, withTransaction } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { and, eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { Actor } from '../permissions';
import { getEventBySlug } from '../services/event-detail';
import { duplicateEvent } from '../services/event-editor';
import { listUpcomingPublicEvents } from '../services/events';
import {
  answerReports,
  listEventsForAdmin,
  listReports,
  restoreReported,
  setEventFeatured,
  setEventHidden,
} from '../services/moderation';
import { pilotKpis } from '../services/kpis';
import { getOwnProfileDetail } from '../services/organizers';
import { createReport } from '../services/reports';
import { listVerifications, requestVerification, setVerified } from '../services/verification';
import { createPost, listWall, removePost } from '../services/wall';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const url = requireEnv('DATABASE_URL');
const db = createHttpDb(url);
const deps = {
  transaction: <T>(fn: Parameters<typeof withTransaction<T>>[1]) => withTransaction(url, fn),
};

const storage = {
  storage: {
    id: 'local' as const,
    createUpload: () => Promise.reject(new Error('unused')),
    publicUrl: (k: string) => k,
  },
};
const run = `it-admin-${Date.now()}`;
const userIds: string[] = [];
let admin: Actor;
let organizer: Actor;
let member: Actor;
let profileId = '';
let event: typeof schema.events.$inferSelect;

async function createUser(name: string, roles: Actor['roles'] = []): Promise<Actor> {
  const [user] = await db
    .insert(schema.users)
    .values({ name, email: `${run}-${userIds.length}@phone.doulisha.invalid` })
    .returning();
  userIds.push(user!.id);
  return { userId: user!.id, roles, isAnonymous: false };
}

beforeAll(async () => {
  admin = await createUser('Admin', ['admin']);
  organizer = await createUser('Organizer');
  member = await createUser('Member');
  const [profile] = await db
    .insert(schema.organizerProfiles)
    .values({
      ownerUserId: organizer.userId,
      slug: run,
      name: 'Club',
      legalStatus: 'association',
      contactPhone: '+21620123456',
    })
    .returning();
  profileId = profile!.id;
  const [template] = await db.select().from(schema.templates).limit(1);
  [event] = (await db
    .insert(schema.events)
    .values({
      slug: run,
      creatorId: organizer.userId,
      organizerProfileId: profileId,
      templateId: template!.id,
      categoryId: template!.categoryId,
      model: 'ticketed',
      status: 'published',
      publishedAt: new Date(),
      title: run,
      startsAt: new Date(Date.now() + 300 * 86_400_000),
      city: 'Zaghouan',
      registrationType: 'free_rsvp',
    })
    .returning()) as [typeof event];
});

afterAll(async () => {
  await db.delete(schema.events).where(inArray(schema.events.creatorId, userIds));
  await db.delete(schema.users).where(inArray(schema.users.id, userIds));
});

const mine = <T extends { targetId: string }>(items: T[], id: string) =>
  items.filter((item) => item.targetId === id);

describe('verification (ACC-03)', () => {
  const request = async () =>
    (await listVerifications(db)).requests.filter((r) => r.profileId === profileId);

  it('is asked once, refused with a reason the organizer reads, then granted', async () => {
    await requestVerification(db, organizer, profileId);
    await requestVerification(db, organizer, profileId);
    expect(await request()).toMatchObject([{ contactPhone: '+21620123456', events: 1 }]);
    await expect(requestVerification(db, member, profileId)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    await expect(setVerified(deps, admin, { profileId, verified: false })).rejects.toMatchObject({
      message: 'errors.reasonRequired',
    });
    await setVerified(deps, admin, { profileId, verified: false, reason: 'Injoignable' });
    expect(await request()).toEqual([]);
    expect(await getOwnProfileDetail(db, organizer)).toMatchObject({
      verifiedAt: null,
      verification: { status: 'rejected', notes: 'Injoignable' },
    });

    await requestVerification(db, organizer, profileId);
    await setVerified(deps, admin, { profileId, verified: true });
    const { verified } = await listVerifications(db);
    expect(verified.some((r) => r.profileId === profileId)).toBe(true);
    await expect(requestVerification(db, organizer, profileId)).rejects.toMatchObject({
      message: 'errors.alreadyVerified',
    });
    const history = await db
      .select()
      .from(schema.verifications)
      .where(eq(schema.verifications.organizerProfileId, profileId));
    expect(history.map((h) => h.status).sort()).toEqual(['approved', 'rejected']);
    expect(history.every((h) => h.reviewedBy === admin.userId)).toBe(true);
  });
});

describe('reports (TRS-01)', () => {
  it('hides a reported event everywhere, and puts it back', async () => {
    const target = { targetType: 'event', targetId: event.id } as const;
    await createReport(db, member, { ...target, reason: 'scam', details: 'Faux lieu' });
    await createReport(db, admin, { ...target, reason: 'other' });
    const [item] = mine((await listReports(db)).open, event.id);
    expect(item).toMatchObject({ target: { text: run, removed: false }, removable: true });
    expect(item!.reports).toHaveLength(2);

    await setEventFeatured(db, { eventId: event.id, featured: true });
    await answerReports(deps, admin, { ...target, remove: true });
    expect(mine((await listReports(db)).open, event.id)).toEqual([]);
    const listed = () => listUpcomingPublicEvents(db, 'fr', { limit: 5, eventIds: [event.id] });
    expect(await listed()).toEqual([]);
    await expect(getEventBySlug(db, 'fr', run)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(await listEventsForAdmin(db, run)).toMatchObject([{ featuredAt: null }]);
    await expect(setEventFeatured(db, { eventId: event.id, featured: true })).rejects.toMatchObject(
      { code: 'NOT_FOUND' },
    );

    await restoreReported(db, target);
    expect(await listed()).toMatchObject([{ id: event.id, featured: false }]);
    // Answered twice at once: the second finds nothing to answer.
    await expect(answerReports(deps, admin, { ...target, remove: true })).rejects.toThrow();
  });

  it('removes a post and restores it, but never one its author deleted', async () => {
    const wall = async () => (await listWall(db, storage, null, event.id)).posts.map((p) => p.id);
    const { id } = await createPost(db, member, { eventId: event.id, body: 'Spam', photoKeys: [] });
    const target = { targetType: 'post', targetId: id } as const;
    await createReport(db, organizer, { ...target, reason: 'spam' });
    await answerReports(deps, admin, { ...target, remove: true });
    expect(await wall()).not.toContain(id);
    await restoreReported(db, target);
    expect(await wall()).toContain(id);
    await removePost(db, member, id);
    await expect(restoreReported(db, target)).rejects.toMatchObject({
      message: 'errors.cannotRestore',
    });
  });

  it('looks into people without removing them', async () => {
    const target = { targetType: 'user', targetId: organizer.userId } as const;
    await createReport(db, member, { ...target, reason: 'harassment' });
    await expect(answerReports(deps, admin, { ...target, remove: true })).rejects.toThrow();
    await answerReports(deps, admin, { ...target, remove: false });
    const [report] = await db
      .select()
      .from(schema.reports)
      .where(
        and(eq(schema.reports.targetId, organizer.userId), eq(schema.reports.targetType, 'user')),
      );
    expect(report).toMatchObject({ status: 'dismissed', handledBy: admin.userId });
  });
});

describe('featured trips (ADM-01)', () => {
  it('come out of the featured filter; a copy is neither featured nor hidden', async () => {
    await setEventFeatured(db, { eventId: event.id, featured: true });
    const featured = await listUpcomingPublicEvents(db, 'fr', { limit: 50, featured: true });
    expect(featured.map((e) => e.id)).toContain(event.id);
    expect(featured.every((e) => e.featured)).toBe(true);
    const copy = async () => {
      const { id } = await duplicateEvent(db, organizer, event.id);
      const [row] = await db.select().from(schema.events).where(eq(schema.events.id, id));
      return row!;
    };
    expect(await copy()).toMatchObject({ featuredAt: null });
    await setEventHidden(db, { eventId: event.id, hidden: true });
    expect(await copy()).toMatchObject({ hiddenAt: null });
  });
});

describe('figures (ADM-02)', () => {
  it('count a trip, its bookings and who made them, once each', async () => {
    // A month of its own, far from the other data.
    const at = new Date('2019-05-15T10:00:00Z');
    const before = await pilotKpis(db, at);
    await db.update(schema.events).set({ publishedAt: at }).where(eq(schema.events.id, event.id));
    const book = async (source: 'online' | 'manual', status: 'confirmed' | 'cancelled') => {
      const [order] = await db
        .insert(schema.orders)
        .values({
          reference: `${run}-${Math.random()}`,
          buyerId: member.userId,
          eventId: event.id,
          source,
          totalMillimes: 0,
          createdAt: at,
        })
        .returning();
      // Two tickets in one order are one booking.
      await db.insert(schema.bookings).values(
        [1, 2].map(() => ({
          orderId: order!.id,
          eventId: event.id,
          quantity: 1,
          places: 1,
          status,
        })),
      );
    };
    await book('online', 'confirmed');
    await book('manual', 'confirmed');
    await book('online', 'cancelled');
    const kpis = await pilotKpis(db, at);
    expect(kpis.months.at(-1)).toMatchObject({
      month: '2019-05',
      activeOrganizers: 1,
      tripsPublished: 1,
      bookings: 2,
      onlineBookings: 1,
    });
    expect(kpis.totalBookings).toBeGreaterThanOrEqual(before.totalBookings + 2);
    await db.delete(schema.orders).where(eq(schema.orders.eventId, event.id));
  });
});
