import { schema, type Executor } from '@doulisha/db';
import type { Locale } from '@doulisha/i18n';
import { readPlannerAnswers } from '@doulisha/templates';
import { and, desc, eq, isNotNull } from 'drizzle-orm';

import { AppError } from '../errors';
import type { Actor } from '../permissions';
import { getTripCard, listTripCards } from './events';
import { placesByIds } from './places';

const f = schema.favorites;
/** Shown per kind, the latest first. */
const LIMIT = 100;

export const FAVORITE_KINDS = ['trip', 'place', 'plan'] as const;
/** `id` is the trip's or the place's id, and for a plan the one in its link. */
export interface FavoriteTarget {
  kind: (typeof FAVORITE_KINDS)[number];
  id: string;
}

/** The column and row a favorite points at, or null when the member may not see it. */
async function findTarget(db: Executor, { kind, id }: FavoriteTarget) {
  if (kind === 'trip') {
    return (await getTripCard(db, 'fr', id)) ? { eventId: id } : null;
  }
  if (kind === 'place') {
    return (await placesByIds(db, 'fr', [id])).length > 0 ? { placeId: id } : null;
  }
  const plan = await sharedPlan(db, id);
  return plan && { planId: plan.id };
}

async function sharedPlan(db: Executor, publicId: string) {
  const p = schema.plans;
  const [plan] = await db
    .select({ id: p.id })
    .from(p)
    .where(and(eq(p.publicId, publicId), isNotNull(p.sharedAt)));
  return plan ?? null;
}

/** The member's own favorite for a target, seen or not: removing always works. */
async function mine(db: Executor, actor: Actor, { kind, id }: FavoriteTarget) {
  if (kind === 'trip') return and(eq(f.userId, actor.userId), eq(f.eventId, id));
  if (kind === 'place') return and(eq(f.userId, actor.userId), eq(f.placeId, id));
  const [plan] = await db
    .select({ id: schema.plans.id })
    .from(schema.plans)
    .where(eq(schema.plans.publicId, id));
  return plan ? and(eq(f.userId, actor.userId), eq(f.planId, plan.id)) : null;
}

export async function isFavorite(db: Executor, actor: Actor | null, target: FavoriteTarget) {
  if (!actor || actor.isAnonymous) return false;
  const own = await mine(db, actor, target);
  return own ? (await db.$count(f, own)) > 0 : false;
}

export async function setFavorite(
  db: Executor,
  actor: Actor,
  { saved, ...target }: FavoriteTarget & { saved: boolean },
) {
  if (!saved) {
    const own = await mine(db, actor, target);
    if (own) await db.delete(f).where(own);
    return;
  }
  const found = await findTarget(db, target);
  if (!found) throw new AppError('NOT_FOUND', 'errors.notFound');
  await db
    .insert(f)
    .values({ userId: actor.userId, ...found })
    .onConflictDoNothing();
}

/**
 * DSC-06: read again each time, so what was hidden, made private or no longer
 * shared is not shown. Trips still to come first.
 */
export async function listFavorites(db: Executor, locale: Locale, actor: Actor) {
  const rows = (kind: 'eventId' | 'placeId') =>
    db
      .select({ id: f[kind] })
      .from(f)
      .where(and(eq(f.userId, actor.userId), isNotNull(f[kind])))
      .orderBy(desc(f.createdAt))
      .limit(LIMIT)
      .then((all) => all.map(({ id }) => id!));
  const p = schema.plans;
  const [tripIds, placeIds, plans] = await Promise.all([
    rows('eventId'),
    rows('placeId'),
    db
      .select({ id: p.publicId, answers: p.answers })
      .from(f)
      .innerJoin(p, eq(p.id, f.planId))
      .where(and(eq(f.userId, actor.userId), isNotNull(p.sharedAt)))
      .orderBy(desc(f.createdAt))
      .limit(LIMIT),
  ]);
  const [trips, places] = await Promise.all([
    listTripCards(db, locale, tripIds),
    placesByIds(db, locale, placeIds),
  ]);
  return {
    trips: [
      ...trips.filter(({ state }) => state === 'open'),
      ...trips.filter(({ state }) => state !== 'open'),
    ].map(({ event, state }) => ({ event, state })),
    places,
    plans: plans.map(({ id, answers }) => ({ id, answers: readPlannerAnswers({ ...answers }) })),
  };
}
