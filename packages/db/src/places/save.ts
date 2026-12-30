import { and, count, inArray, isNull, lt, sql } from 'drizzle-orm';

import type { Executor } from '../client';
import { placeImports, places } from '../schema';
import type { OsmPlace } from './osm';

const BATCH = 500;
/** A complete import that finds less than this share of the known places is not believed. */
const BELIEVABLE_SHARE = 0.7;

/**
 * PLC-01: adds new places and refreshes known ones by their OpenStreetMap id.
 * Places a complete import no longer finds are marked, never deleted, and
 * Doulisha's own columns (status) are never touched.
 */
export async function savePlaces(
  db: Executor,
  found: OsmPlace[],
  { complete, startedAt }: { complete: boolean; startedAt: Date },
) {
  // A reserve on two governorates is found twice: the first one keeps it.
  const unique = [...new Map([...found].reverse().map((p) => [`${p.osmType}/${p.osmId}`, p]))];
  const rows = unique.reverse().map(([, place]) => ({ ...place, lastSeenAt: startedAt }));

  const [known] = await db.select({ n: count() }).from(places).where(isNull(places.missingSince));
  const believable = rows.length >= (known?.n ?? 0) * BELIEVABLE_SHARE;

  let added = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const saved = await db
      .insert(places)
      .values(rows.slice(i, i + BATCH))
      .onConflictDoUpdate({
        target: [places.osmType, places.osmId],
        set: {
          category: sql`excluded.category`,
          kind: sql`excluded.kind`,
          name: sql`excluded.name`,
          nameAr: sql`excluded.name_ar`,
          nameFr: sql`excluded.name_fr`,
          nameEn: sql`excluded.name_en`,
          location: sql`excluded.location`,
          governorate: sql`excluded.governorate`,
          tags: sql`excluded.tags`,
          lastSeenAt: sql`excluded.last_seen_at`,
          missingSince: null,
          updatedAt: startedAt,
        },
      })
      // Postgres sets xmax on rows that already existed.
      .returning({ isNew: sql<boolean>`xmax = 0` });
    added += saved.filter((row) => row.isNew).length;
  }

  let missing = 0;
  if (complete && believable) {
    const gone = await db
      .update(places)
      .set({ missingSince: startedAt })
      .where(and(lt(places.lastSeenAt, startedAt), isNull(places.missingSince)))
      .returning({ id: places.id });
    missing = gone.length;
  }
  const result = {
    found: rows.length,
    added,
    updated: rows.length - added,
    missing,
    complete: complete && believable,
  };
  await db.insert(placeImports).values({ ...result, startedAt });
  return result;
}

/** Places we propose, counted by category, kind and governorate, for the coverage report. */
export async function placeCoverage(db: Executor) {
  return db
    .select({
      category: places.category,
      kind: places.kind,
      governorate: places.governorate,
      total: count(),
      named: count(places.name),
    })
    .from(places)
    .where(
      and(isNull(places.missingSince), inArray(places.status, ['imported', 'verified', 'claimed'])),
    )
    .groupBy(places.category, places.kind, places.governorate);
}
