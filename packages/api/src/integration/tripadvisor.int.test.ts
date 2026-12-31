/**
 * Integration test on a real database: places of Tripadvisor stand between
 * Google and our catalog, within a monthly count of requests (ADR 0034). The
 * service itself is never called.
 */
import { createHttpDb, schema } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { readPlannerAnswers } from '@doulisha/templates';
import { count, eq } from 'drizzle-orm';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { discoverPlaces } from '../services/discovery';
import { findAnchor, plannerResults } from '../services/planner';
import { askTripadvisor } from '../services/tripadvisor';
import type { TravelAdvisor, TripadvisorPlace } from '../travel-advisor';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const db = createHttpDb(requireEnv('DATABASE_URL'));
const [catalog] = await db.select({ n: count() }).from(schema.places);
const imported = catalog!.n > 0;

// A month nobody uses, so the real count is never touched.
const NOW = new Date('2001-06-15T12:00:00Z');
const c = schema.tripadvisorCalls;
const clear = () => db.delete(c).where(eq(c.month, '2001-06'));
const counted = async () => {
  const [row] = await db.select().from(c).where(eq(c.month, '2001-06'));
  return row?.count ?? 0;
};
beforeEach(async () => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});
afterAll(async () => {
  await clear();
});

const HERE = { lat: 36.85, lng: 10.2 };
const place = (id: string, over: Partial<TripadvisorPlace> = {}): TripadvisorPlace => ({
  id,
  name: `Lieu ${id}`,
  kind: 'Tunisienne',
  point: null,
  address: null,
  rating: 4.5,
  ratings: 10,
  phone: null,
  website: null,
  photo: 'https://dynamic-media-cdn.tripadvisor.com/a.jpg',
  url: 'https://www.tripadvisor.com/1',
  ...over,
});
const FOUR = ['restaurant-1', 'restaurant-2', 'restaurant-3', 'restaurant-4'].map((id) =>
  place(id),
);
function tripadvisor(over: Partial<TravelAdvisor> = {}): TravelAdvisor {
  return {
    list: vi.fn(() => Promise.resolve(FOUR)),
    nearby: vi.fn(() => Promise.resolve([place('restaurant-3', { point: HERE })])),
    details: vi.fn((id) => Promise.resolve(place(id, { point: HERE, address: 'Rue X' }))),
    quota: () => null,
    monthlyLimit: 100,
    ...over,
  };
}
const where = (activity: string, near: string | undefined = 'Tunis') => ({
  answers: readPlannerAnswers({ activity, near }),
});

describe('the Where step', () => {
  it('lists every place, those with a position first, for two requests', async () => {
    const found = await discoverPlaces(
      db,
      { tripadvisor: tripadvisor() },
      'fr',
      where('restaurant'),
    );
    expect(found.source).toBe('tripadvisor');
    expect(found.places.map(({ ref }) => ref)).toEqual([
      'tripadvisor:restaurant-3',
      'tripadvisor:restaurant-1',
      'tripadvisor:restaurant-2',
      'tripadvisor:restaurant-4',
    ]);
    expect(found.places[0]!.point).toEqual(HERE);
    expect(found.places[0]!.km).toBeGreaterThan(0);
    expect(found.places[1]).toMatchObject({ point: null, km: null, readyPlan: false });
    expect(await counted()).toBe(2);
  });

  it('comes after Google', async () => {
    const service = tripadvisor();
    const google = { search: () => Promise.resolve([]), dailyBudgetUsd: 1000 };
    const found = await discoverPlaces(
      db,
      { tripadvisor: service, google: google as never },
      'fr',
      where('restaurant'),
    );
    expect(found.source).toBe('google');
    expect(service.list).not.toHaveBeenCalled();
    await db.delete(schema.googleCalls).where(eq(schema.googleCalls.day, '2001-06-15'));
  });

  it('is not asked without a town, nor for an activity it has no category for', async () => {
    const service = tripadvisor();
    const deps = { tripadvisor: service };
    const anywhere = { answers: readPlannerAnswers({ activity: 'restaurant' }) };
    expect((await discoverPlaces(db, deps, 'fr', anywhere)).source).toBe('catalog');
    expect((await discoverPlaces(db, deps, 'fr', where('running'))).source).toBe('catalog');
    expect(service.list).not.toHaveBeenCalled();
    expect(await counted()).toBe(0);
  });

  it('gives way to the catalog when it fails, finds nothing or only noise', async () => {
    const noise = [place('restaurant-1', { photo: null, rating: null })];
    for (const list of [
      () => Promise.reject(new Error('HTTP 429')),
      () => Promise.resolve([]),
      () => Promise.resolve(noise),
    ]) {
      const deps = { tripadvisor: tripadvisor({ list }) };
      expect((await discoverPlaces(db, deps, 'fr', where('restaurant'))).source).toBe('catalog');
    }
  });

  it.runIf(imported)('gives way to a longer list of our own', async () => {
    const deps = { tripadvisor: tripadvisor({ list: () => Promise.resolve(FOUR.slice(0, 2)) }) };
    expect((await discoverPlaces(db, deps, 'fr', where('restaurant'))).source).toBe('catalog');
  });

  it('still lists the places when their positions cannot be read', async () => {
    const service = tripadvisor({ nearby: () => Promise.reject(new Error('no data')) });
    const found = await discoverPlaces(db, { tripadvisor: service }, 'fr', where('restaurant'));
    expect(found.source).toBe('tripadvisor');
    expect(found.places.every(({ point }) => point === null)).toBe(true);
  });
});

describe('the quota', () => {
  const ask = (client: TravelAdvisor, requests: number) =>
    askTripadvisor(db, client, requests, () => Promise.resolve('answer'));

  it('stops before a search that does not fit, and calls nobody', async () => {
    const service = tripadvisor({ monthlyLimit: 3 });
    expect(await ask(service, 2)).toBe('answer');
    expect(await ask(service, 2)).toBeNull();
    expect(await ask(service, 1)).toBe('answer');
    expect(await counted()).toBe(3);
    const found = await discoverPlaces(db, { tripadvisor: service }, 'fr', where('restaurant'));
    expect(found.source).toBe('catalog');
    expect(service.list).not.toHaveBeenCalled();
  });

  it('is never passed by visitors who come together', async () => {
    const service = tripadvisor({ monthlyLimit: 5 });
    const answers = await Promise.all(Array.from({ length: 12 }, () => ask(service, 1)));
    expect(answers.filter(Boolean)).toHaveLength(5);
    expect(await counted()).toBe(5);
  });

  it('follows what the provider says is left, until its own month ends', async () => {
    const left = (resetsAt: Date) => tripadvisor({ quota: () => ({ remaining: 0, resetsAt }) });
    expect(await ask(left(new Date(NOW.getTime() + 60_000)), 1)).toBe('answer');
    expect(await ask(tripadvisor(), 1)).toBeNull();
    vi.setSystemTime(new Date(NOW.getTime() + 61_000));
    expect(await ask(tripadvisor(), 1)).toBe('answer');
  });

  it('is off without a client', async () => {
    expect(await askTripadvisor(db, undefined, 1, () => Promise.resolve(1))).toBeNull();
  });
});

describe('a place that was chosen', () => {
  const results = (service: TravelAdvisor | undefined, area: string) =>
    plannerResults(db, { tripadvisor: service }, 'fr', {
      answers: readPlannerAnswers({ activity: 'restaurant', area, near: 'Tunis' }),
    });

  it('is read again: one request for a restaurant, two for an attraction', async () => {
    const found = await results(tripadvisor(), 'tripadvisor:restaurant-9');
    expect(found.chosen).toMatchObject({ ref: 'tripadvisor:restaurant-9', address: 'Rue X' });
    expect(found.center).toEqual(HERE);
    expect(await counted()).toBe(1);

    const attraction = tripadvisor({
      details: (id) => Promise.resolve(place(id)),
      nearby: (id) => Promise.resolve([place(id, { point: HERE })]),
    });
    const anchor = await findAnchor(
      db,
      { tripadvisor: attraction },
      'fr',
      'tripadvisor:attraction-9',
    );
    expect(anchor?.point).toEqual(HERE);
    expect(await counted()).toBe(3);
  });

  it('starts from the town when nobody knows where it is, and says no distance from it', async () => {
    const service = tripadvisor({
      details: (id) => Promise.resolve(place(id)),
      nearby: () => Promise.resolve([]),
    });
    const found = await results(service, 'tripadvisor:attraction-9');
    expect(found.chosen?.point).toBeNull();
    expect(found.center).toMatchObject({ lat: expect.closeTo(36.8, 1) as number });
    if (found.plan) expect(found.plan.stops[0]!.km).toBeNull();
  });

  it('leaves a page of results when it cannot be read', async () => {
    const found = await results(undefined, 'tripadvisor:restaurant-9');
    expect(found.chosen).toBeNull();
    expect(found.center).not.toBeNull();
  });
});
