/**
 * Integration test on a real database: the Where step shows only places that
 * suit the activity, from Google Maps while its budget lasts and from our
 * catalog otherwise. Needs an imported catalog.
 */
import { createHttpDb, schema } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { toTunisInput } from '@doulisha/i18n';
import { ACTIVITIES, placesFor, readPlannerAnswers } from '@doulisha/templates';
import { and, count, eq } from 'drizzle-orm';
import { afterAll, describe, expect, it, vi } from 'vitest';

import { distanceKm } from '../domain/planner-rank';
import type { GoogleMaps, GooglePlace } from '../google-maps';
import { discoverPlaces, placeAddress, suggestPlaces, townAt } from '../services/discovery';
import { searchPlaces } from '../services/places';
import { findAnchor, plannerResults } from '../services/planner';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const db = createHttpDb(requireEnv('DATABASE_URL'));
const TUNIS = { lat: 36.8065, lng: 10.1815 };
const [catalog] = await db.select({ n: count() }).from(schema.places);
const imported = catalog!.n > 0;

const day = toTunisInput(new Date()).slice(0, 10);
const c = schema.googleCalls;
const before = await db.select().from(c).where(eq(c.day, day));
afterAll(async () => {
  await db.delete(c).where(eq(c.day, day));
  if (before.length > 0) await db.insert(c).values(before);
});

const GOOGLE: GooglePlace = {
  id: 'ChIJ_integration',
  name: 'Dar Google',
  kind: 'Restaurant',
  types: ['restaurant'],
  address: 'Avenue Habib Bourguiba, Tunis',
  point: TUNIS,
  rating: 4.5,
  ratings: 20,
  phone: null,
  website: null,
  mapsUrl: null,
  photo: { name: 'places/x/photos/y', authors: [] },
};
function google(over: Partial<GoogleMaps> = {}): GoogleMaps {
  const unused = () => Promise.reject(new Error('not expected'));
  return {
    search: vi.fn(() => Promise.resolve([GOOGLE])),
    details: () => Promise.resolve(GOOGLE),
    reviews: unused,
    suggest: () => Promise.resolve([{ id: GOOGLE.id, name: GOOGLE.name, detail: 'Tunis' }]),
    addressOf: () => Promise.resolve({ address: 'Rue X, Tunis', city: 'Tunis', point: TUNIS }),
    townAt: () => Promise.resolve('La Goulette'),
    photo: unused,
    photoUrl: (name) => `/signed/${name}`,
    dailyBudgetUsd: 1000,
    ...over,
  };
}
const answers = (input: Record<string, unknown>) => readPlannerAnswers(input);

describe.runIf(imported)('from our catalog', () => {
  it('shows the kinds of the activity, and nothing else', async () => {
    const found = await Promise.all(
      ACTIVITIES.map(async (activity) => {
        const input = answers({ activity, near: 'Tunis' });
        const { places, source } = await discoverPlaces(db, {}, 'fr', { answers: input });
        return { activity, kinds: placesFor(input).kinds, places, source };
      }),
    );
    for (const { activity, kinds, places, source } of found) {
      expect(source).toBe('catalog');
      for (const { kind } of places) expect(kinds, activity).toContain(kind);
    }
    const filled = found.filter(({ places }) => places.length > 0).map(({ activity }) => activity);
    expect(filled).toEqual(
      expect.arrayContaining(['restaurant', 'cinema', 'hiking', 'swimming', 'museum', 'brunch']),
    );
  });

  it('searches around the visitor, nearest places in reach', async () => {
    const { center, places } = await discoverPlaces(db, {}, 'fr', {
      answers: answers({ activity: 'restaurant', near: 'here' }),
      position: TUNIS,
    });
    expect(distanceKm(center!, TUNIS)).toBeLessThan(2);
    expect(places.length).toBeGreaterThan(0);
    for (const { km } of places) expect(km).toBeLessThanOrEqual(50);
    // Restaurants of the capital have things to see around them.
    expect(places.some(({ readyPlan }) => readyPlan)).toBe(true);
  });

  it('gives an address and a town for a place that was picked', async () => {
    const [hit] = await searchPlaces(db, 'fr', 'Djebel Zaghouan');
    const found = await placeAddress(db, {}, 'fr', { id: hit!.id });
    expect(found.city).toBe('Zaghouan');
    expect(found.address).toContain('Zaghouan');
  });
});

describe('the town around the visitor', () => {
  it('is the closest one, and nothing abroad', async () => {
    expect(await townAt(db, {}, 'fr', TUNIS)).toMatchObject({ city: 'Tunis' });
    expect(await townAt(db, { google: google() }, 'fr', TUNIS)).toEqual({
      city: 'Tunis',
      name: 'La Goulette',
    });
    expect(await townAt(db, {}, 'fr', { lat: 48.85, lng: 2.35 })).toBeNull();
  });
});

describe('from Google Maps', () => {
  const where = { answers: answers({ activity: 'restaurant', near: 'Tunis' }) };

  it('asks for the types of the activity and counts the call', async () => {
    const maps = google();
    const calls = () =>
      db
        .select()
        .from(c)
        .where(and(eq(c.day, day), eq(c.kind, 'search')))
        .then(([row]) => row?.count ?? 0);
    const already = await calls();
    const found = await discoverPlaces(db, { google: maps }, 'fr', where);
    expect(maps.search).toHaveBeenCalledWith(
      expect.objectContaining({ types: placesFor(where.answers).types }),
    );
    expect(found.source).toBe('google');
    expect(found.places[0]).toMatchObject({
      ref: 'google:ChIJ_integration',
      name: 'Dar Google',
      rating: 4.5,
      photo: { url: '/signed/places/x/photos/y' },
    });
    expect(await calls()).toBe(already + 1);
  });

  it.runIf(imported)('gives way to the catalog when it fails or costs too much', async () => {
    const quiet = [vi.spyOn(console, 'error'), vi.spyOn(console, 'warn')];
    quiet.forEach((spy) => spy.mockImplementation(() => undefined));
    const failing = google({ search: () => Promise.reject(new Error('HTTP 500')) });
    const poor = google({ dailyBudgetUsd: 0 });
    expect((await discoverPlaces(db, { google: failing }, 'fr', where)).source).toBe('catalog');
    expect((await discoverPlaces(db, { google: poor }, 'fr', where)).source).toBe('catalog');
    expect(poor.search).not.toHaveBeenCalled();
    quiet.forEach((spy) => spy.mockRestore());
  });

  it('starts the results from the place that was chosen', async () => {
    const deps = { google: google() };
    const area = `google:${GOOGLE.id}`;
    expect(await findAnchor(db, deps, 'fr', area)).toMatchObject({ name: 'Dar Google' });
    const results = await plannerResults(db, deps, 'fr', {
      answers: answers({ activity: 'restaurant', area }),
    });
    expect(results.chosen).toMatchObject({ name: 'Dar Google', ref: area });
    expect(results.center).toEqual(TUNIS);
  });

  it('proposes venues and fills their address in', async () => {
    const deps = { google: google() };
    const found = await suggestPlaces(db, deps, 'fr', 'dar goo');
    expect(found).toMatchObject({ source: 'google', places: [{ googleId: GOOGLE.id }] });
    expect(await placeAddress(db, deps, 'fr', { googleId: GOOGLE.id })).toEqual({
      address: 'Rue X, Tunis',
      city: 'Tunis',
      point: TUNIS,
    });
    await expect(placeAddress(db, {}, 'fr', { googleId: GOOGLE.id })).rejects.toThrow();
  });
});
