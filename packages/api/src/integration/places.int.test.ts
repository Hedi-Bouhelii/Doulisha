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
