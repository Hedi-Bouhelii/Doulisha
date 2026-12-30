import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import type { reviewReplySchema, reviewSchema } from '@doulisha/validators';
import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  ne,
  notInArray,
  sql,
  type SQL,
} from 'drizzle-orm';
import type { z } from 'zod';

import type { Rating } from '../domain/planner-rank';
import { AppError } from '../errors';
import type { Actor } from '../permissions';
import { blockedIds } from './blocks';

const v = schema.reviews;
const e = schema.events;
/** Shown on a page, the latest first. */
const SHOWN = 30;

const ratingOf = {
  average: sql<number>`round(avg(${v.rating}), 1)`.mapWith(Number),
  count: sql<number>`count(*)`.mapWith(Number),
};
/** Private trips never show, not even through a review. */
const visible = and(isNull(v.deletedAt), ne(e.visibility, 'private'), isNull(e.deletedAt));

/** An admin does not count: the answer is shown as the organizer's. */
const runs = (actor: Actor | null, trip: { creatorId: string; organizerOwnerId: string | null }) =>
  actor !== null && (actor.userId === trip.creatorId || actor.userId === trip.organizerOwnerId);

/** What people say of each organizer's trips; organizers without a review are left out. */
export async function organizerRatings(
  db: Executor,
  profileIds: string[],
): Promise<Map<string, Rating>> {
  if (profileIds.length === 0) return new Map();
  const rows = await db
    .select({ id: e.organizerProfileId, ...ratingOf })
    .from(v)
    .innerJoin(e, eq(e.id, v.eventId))
    .where(and(visible, inArray(e.organizerProfileId, [...new Set(profileIds)])))
    .groupBy(e.organizerProfileId);
  return new Map(rows.map(({ id, ...rating }) => [id!, rating]));
}

async function listReviews(db: Executor, actor: Actor | null, of: SQL) {
  const viewerId = actor && !actor.isAnonymous ? actor.userId : null;
  const blocked = [...(await blockedIds(db, viewerId))];
  const [[rating], rows] = await Promise.all([
    db.select(ratingOf).from(v).innerJoin(e, eq(e.id, v.eventId)).where(and(visible, of)),
    db
      .select({
        id: v.id,
        rating: v.rating,
        body: v.body,
        reply: v.reply,
        createdAt: v.createdAt,
        author: { id: schema.users.id, name: schema.users.name, image: schema.users.image },
        event: {
          slug: e.slug,
          title: e.title,
          visibility: e.visibility,
          hiddenAt: e.hiddenAt,
          creatorId: e.creatorId,
        },
        organizerOwnerId: schema.organizerProfiles.ownerUserId,
      })
      .from(v)
      .innerJoin(e, eq(e.id, v.eventId))
      .innerJoin(schema.users, eq(schema.users.id, v.authorId))
      .leftJoin(schema.organizerProfiles, eq(schema.organizerProfiles.id, e.organizerProfileId))
      .where(and(visible, of, blocked.length > 0 ? notInArray(v.authorId, blocked) : undefined))
      .orderBy(desc(v.createdAt))
      .limit(SHOWN),
  ]);
  return {
    rating: rating && rating.count > 0 ? rating : null,
    items: rows.map(({ event, organizerOwnerId, ...review }) => ({
      ...review,
      /** The trip, unless only its link opens it. */
      event:
        event.visibility === 'public' && !event.hiddenAt
          ? { slug: event.slug, title: event.title }
          : null,
      isMine: review.author.id === viewerId,
      canReply: runs(actor, { creatorId: event.creatorId, organizerOwnerId }),
    })),
  };
}

export const organizerReviews = (db: Executor, actor: Actor | null, organizerProfileId: string) =>
  listReviews(db, actor, eq(e.organizerProfileId, organizerProfileId));

/** Reviews on a trip's page: all of its organizer's trips, so a trip to come shows them too. */
export async function eventReviews(db: Executor, actor: Actor | null, eventId: string) {
  const [event] = await db
    .select({ organizerProfileId: e.organizerProfileId })
    .from(e)
    .where(and(eq(e.id, eventId), ne(e.visibility, 'private'), isNull(e.deletedAt)));
  if (!event) throw new AppError('NOT_FOUND', 'errors.notFound');
  const [reviews, own] = await Promise.all([
    listReviews(
      db,
      actor,
      event.organizerProfileId
        ? eq(e.organizerProfileId, event.organizerProfileId)
        : eq(e.id, eventId),
    ),
    ownReview(db, actor, eventId),
  ]);
  return { ...reviews, own };
}

/**
 * Whether the reader may review this trip, and what they already wrote. They
 * were checked in with their own ticket, it is over, and it is not their trip.
 */
export async function ownReview(db: Executor, actor: Actor | null, eventId: string) {
  const none = { canReview: false, review: null };
  if (!actor || actor.isAnonymous) return none;
  const a = schema.attendees;
  const [was] = await db
    .select({ creatorId: e.creatorId, organizerOwnerId: schema.organizerProfiles.ownerUserId })
    .from(a)
    .innerJoin(e, eq(e.id, a.eventId))
    .leftJoin(schema.organizerProfiles, eq(schema.organizerProfiles.id, e.organizerProfileId))
    .where(
      and(
        eq(a.eventId, eventId),
        eq(a.userId, actor.userId),
        isNotNull(a.checkedInAt),
        ne(e.visibility, 'private'),
        ne(e.status, 'cancelled'),
        isNull(e.deletedAt),
        sql`coalesce(${e.endsAt}, ${e.startsAt}) <= now()`,
      ),
    )
    .limit(1);
  if (!was || runs(actor, was)) return none;
  const [review] = await db
    .select({ rating: v.rating, body: v.body, removed: isNotNull(v.deletedAt) })
    .from(v)
    .where(and(eq(v.eventId, eventId), eq(v.authorId, actor.userId)));
  // Taken off by an admin: it cannot be written again.
  if (review?.removed) return none;
  return { canReview: true, review: review ? { rating: review.rating, body: review.body } : null };
}

/** Writes or changes the member's review. */
export async function saveReview(
  db: Executor,
  actor: Actor,
  { eventId, rating, body }: z.output<typeof reviewSchema>,
) {
  if (!(await ownReview(db, actor, eventId)).canReview) {
    throw new AppError('FORBIDDEN', 'errors.cannotReview');
  }
  await db
    .insert(v)
    .values({ eventId, authorId: actor.userId, rating, body })
    .onConflictDoUpdate({
      target: [v.eventId, v.authorId],
      set: { rating, body, updatedAt: new Date() },
      setWhere: isNull(v.deletedAt),
    });
}

export async function deleteReview(db: Executor, actor: Actor, eventId: string) {
  await db
    .delete(v)
    .where(and(eq(v.eventId, eventId), eq(v.authorId, actor.userId), isNull(v.deletedAt)));
}

export async function replyToReview(
  db: Executor,
  actor: Actor,
  { reviewId, reply }: z.output<typeof reviewReplySchema>,
) {
  const [review] = await db
    .select({ creatorId: e.creatorId, organizerOwnerId: schema.organizerProfiles.ownerUserId })
    .from(v)
    .innerJoin(e, eq(e.id, v.eventId))
    .leftJoin(schema.organizerProfiles, eq(schema.organizerProfiles.id, e.organizerProfileId))
    .where(and(eq(v.id, reviewId), isNull(v.deletedAt)));
  if (!review) throw new AppError('NOT_FOUND', 'errors.notFound');
  if (!runs(actor, review)) throw new AppError('FORBIDDEN', 'errors.forbidden');
  await db
    .update(v)
    .set({ reply, repliedAt: reply ? new Date() : null })
    .where(eq(v.id, reviewId));
}
