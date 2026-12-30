/**
 * Integration test on a real database: saving an OpenStreetMap import (PLC-01).
 * Everything runs in one transaction that is rolled back, so the imported
 * catalog of the database is left as it was.
 */
import { schema, withTransaction } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { savePlaces } from '@doulisha/db/places';
import { eq, inArray } from 'drizzle-orm';
import { expect, it } from 'vitest';

import type { ServiceDeps } from '../deps';
import type { Actor } from '../permissions';
import { updateEvent } from '../services/event-editor';
import { searchPlaces } from '../services/places';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}

type Found = Parameters<typeof savePlaces>[1];
/** Negative ids: OpenStreetMap never uses them. */
const place = (osmId: number, name: string): Found[number] => ({
  osmType: 'node',
  osmId,
  category: 'nature',
  kind: 'beach',
  name,
  nameAr: null,
  nameFr: name,
  nameEn: null,
  location: { lat: 37, lng: 9 },
  governorate: 'TN-23',
  tags: {},
});

class Rollback extends Error {}

it('adds, refreshes and marks places missing, without touching our own columns', async () => {
  const p = schema.places;
  const test = withTransaction(requireEnv('DATABASE_URL'), async (tx) => {
    await tx.delete(p);
    const run = (found: Found, day: number, complete = true) =>
      savePlaces(tx, found, { complete, startedAt: new Date(Date.UTC(2026, 11, day)) });
    const rows = async () => {
      const all = await tx
        .select()
        .from(p)
        .where(inArray(p.osmId, [-1, -2, -3, -4]));
      return new Map(all.map((row) => [row.osmId, row]));
    };

    const four = [place(-1, 'A'), place(-2, 'B'), place(-3, 'C'), place(-4, 'D')];
    // Found in two governorates: kept once.
    expect(await run([...four, place(-1, 'A again')], 1)).toMatchObject({ added: 4, missing: 0 });
    await tx.update(p).set({ status: 'verified' }).where(eq(p.osmId, -1));

    // An incomplete import marks nothing missing.
    expect(await run(four.slice(0, 3), 2, false)).toMatchObject({ missing: 0, complete: false });
    // One that finds far too little is not believed.
    expect(await run([place(-1, 'A')], 3)).toMatchObject({ missing: 0, complete: false });

    expect(await run([place(-1, 'Renamed'), ...four.slice(1, 3)], 4)).toEqual({
      found: 3,
      added: 0,
      updated: 3,
      missing: 1,
      complete: true,
    });
    let now = await rows();
    expect(now.get(-1)).toMatchObject({ name: 'Renamed', status: 'verified' });
    expect(now.get(-4)?.missingSince).not.toBeNull();

    // It comes back.
    await run(four, 5);
    now = await rows();
    expect(now.get(-4)?.missingSince).toBeNull();
    throw new Rollback();
  });
  await expect(test).rejects.toBeInstanceOf(Rollback);
});

it('finds a place in any language, and gives its position to the event that picks it (EVT-02)', async () => {
  const p = schema.places;
  const test = withTransaction(requireEnv('DATABASE_URL'), async (tx) => {
    await tx.delete(p);
    const [museum, hidden] = await tx
      .insert(p)
      .values(
        [
          { ...place(-1, 'المتحف الوطني'), nameFr: 'Musée national', nameAr: 'المتحف الوطني' },
          { ...place(-2, 'Musée fermé'), status: 'hidden' as const },
          { ...place(-3, 'Musée disparu'), missingSince: new Date() },
        ].map((row) => ({ ...row, lastSeenAt: new Date() })),
      )
      .returning();
    const names = async (query: string) =>
      (await searchPlaces(tx, 'fr', query)).map((hit) => hit.name);
    // Any order, no accents, and Arabic letters typed another way.
    expect(await names('national musee')).toEqual(['Musée national']);
    expect(await names('المتحف الوطنى')).toEqual(['Musée national']);
    expect(await names('m')).toEqual([]);
    expect(await names('100%')).toEqual([]);
    expect((await searchPlaces(tx, 'ar', 'musee'))[0]).toMatchObject({
      name: 'المتحف الوطني',
      governorate: 'بنزرت',
    });

    const [user] = await tx
      .insert(schema.users)
      .values({ name: 'Places', email: `it-places-${Date.now()}@test.doulisha.invalid` })
      .returning();
    const [template] = await tx.select().from(schema.templates).limit(1);
    const [event] = await tx
      .insert(schema.events)
      .values({
        slug: `it-places-${Date.now()}`,
        creatorId: user!.id,
        templateId: template!.id,
        categoryId: template!.categoryId,
        model: 'ticketed',
        title: 'Places',
        startsAt: new Date(Date.now() + 86_400_000),
      })
      .returning();
    const actor: Actor = { userId: user!.id, roles: [], isAnonymous: false };
    const deps = { storage: {} as ServiceDeps['storage'] };
    const patch = async (placeId: string | null) => {
      await updateEvent(tx, deps, actor, event!.id, { placeId });
      const [row] = await tx.select().from(schema.events).where(eq(schema.events.id, event!.id));
      return { placeId: row!.placeId, location: row!.location };
    };
    expect(await patch(museum!.id)).toEqual({
      placeId: museum!.id,
      location: { lat: 37, lng: 9 },
    });
    expect(await patch(null)).toEqual({ placeId: null, location: null });
    await expect(patch(hidden!.id)).rejects.toMatchObject({ messageKey: 'errors.notFound' });
    throw new Rollback();
  });
  await expect(test).rejects.toBeInstanceOf(Rollback);
});
