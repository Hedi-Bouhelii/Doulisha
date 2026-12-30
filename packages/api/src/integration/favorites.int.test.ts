/**
 * Integration test on a real database: favorites (DSC-06).
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own rows and cleans up.
 */
import { createHttpDb, schema } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { readPlannerAnswers } from '@doulisha/templates';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it } from 'vitest';

import type { Actor } from '../permissions';
import { isFavorite, listFavorites, setFavorite } from '../services/favorites';
import { setPlaceHidden } from '../services/place-page';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const db = createHttpDb(requireEnv('DATABASE_URL'));
const run = `it-fav-${Date.now()}`;
const userIds: string[] = [];
let member: Actor;
let other: Actor;
const trips: Record<'open' | 'past' | 'private', string> = { open: '', past: '', private: '' };
let place = '';
const plan = `${run}-plan`.slice(0, 32);

async function createUser(name: string): Promise<Actor> {
  const [user] = await db
    .insert(schema.users)
    .values({ name, email: `${run}-${userIds.length}@phone.doulisha.invalid` })
    .returning();
  userIds.push(user!.id);
  return { userId: user!.id, isAnonymous: false, roles: [] };
}

beforeAll(async () => {
  member = await createUser('Member');
  other = await createUser('Other');
  const [template] = await db.select().from(schema.templates).limit(1);
  for (const kind of ['open', 'past', 'private'] as const) {
    const [event] = await db
      .insert(schema.events)
      .values({
        creatorId: other.userId,
        templateId: template!.id,
        categoryId: template!.categoryId,
        model: 'group_trip',
        status: 'published',
        visibility: kind === 'private' ? 'private' : 'public',
        slug: `${run}-${kind}`,
        title: `${run} ${kind}`,
        startsAt: new Date(Date.now() + (kind === 'past' ? -5 : 5) * 86_400_000),
        registrationType: 'free_rsvp',
      })
      .returning({ id: schema.events.id });
    trips[kind] = event!.id;
  }
  const [row] = await db
    .insert(schema.places)
    .values({
      osmType: 'node',
      osmId: -201,
      category: 'nature',
      kind: 'cave',
      name: run,
      location: { lat: 38.6, lng: 9.2 },
      governorate: 'TN-23',
      tags: {},
      lastSeenAt: new Date(),
    })
    .returning({ id: schema.places.id });
  place = row!.id;
  await db.insert(schema.plans).values({
    publicId: plan,
    userId: other.userId,
    answers: readPlannerAnswers({ intent: 'nature' }),
  });
});

afterAll(async () => {
  await db.delete(schema.events).where(inArray(schema.events.id, Object.values(trips)));
  await db.delete(schema.places).where(eq(schema.places.id, place));
  await db.delete(schema.users).where(inArray(schema.users.id, userIds));
});

it('keeps trips, places and shared plans, each once, and only for their member', async () => {
  const open = { kind: 'trip' as const, id: trips.open };
  await setFavorite(db, member, { kind: 'trip', id: trips.past, saved: true });
  await setFavorite(db, member, { ...open, saved: true });
  await setFavorite(db, member, { ...open, saved: true });
  await setFavorite(db, member, { kind: 'place', id: place, saved: true });
  await expect(
    setFavorite(db, member, { kind: 'trip', id: trips.private, saved: true }),
  ).rejects.toThrow('errors.notFound');
  // Not shared yet: its link does not work for anyone else.
  await expect(setFavorite(db, member, { kind: 'plan', id: plan, saved: true })).rejects.toThrow(
    'errors.notFound',
  );
  await db
    .update(schema.plans)
    .set({ sharedAt: new Date() })
    .where(eq(schema.plans.publicId, plan));
  await setFavorite(db, member, { kind: 'plan', id: plan, saved: true });

  const mine = await listFavorites(db, 'fr', member);
  // The one still to come first, whatever the order they were added in.
  expect(mine.trips.map(({ event, state }) => [event.id, state])).toEqual([
    [trips.open, 'open'],
    [trips.past, 'past'],
  ]);
  expect(mine.places.map(({ id }) => id)).toEqual([place]);
  expect(mine.plans).toMatchObject([{ id: plan, answers: { intent: 'nature' } }]);
  expect(await isFavorite(db, member, open)).toBe(true);
  expect(await isFavorite(db, other, open)).toBe(false);
  expect(await isFavorite(db, null, open)).toBe(false);
  expect((await listFavorites(db, 'fr', other)).trips).toEqual([]);
});

it('stops showing what is no longer public, and still lets go of it', async () => {
  await db
    .update(schema.events)
    .set({ visibility: 'private' })
    .where(eq(schema.events.id, trips.open));
  await db.update(schema.plans).set({ sharedAt: null }).where(eq(schema.plans.publicId, plan));
  await setPlaceHidden(db, place, true);
  const mine = await listFavorites(db, 'fr', member);
  expect(mine.trips.map(({ event }) => event.id)).toEqual([trips.past]);
  expect(mine.places).toEqual([]);
  expect(mine.plans).toEqual([]);

  await setFavorite(db, member, { kind: 'plan', id: plan, saved: false });
  expect(await isFavorite(db, member, { kind: 'plan', id: plan })).toBe(false);
});
