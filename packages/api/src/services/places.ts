import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { cityName, GOVERNORATES, type Locale } from '@doulisha/i18n';
import { and, eq, inArray, isNotNull, isNull, ne, type SQL, sql } from 'drizzle-orm';

import { AppError } from '../errors';
import { escapeLike } from './events';

const SEARCH_LIMIT = 8;

type PlaceRow = typeof schema.places.$inferSelect;

/** Places we may propose: not hidden by the team, and still on OpenStreetMap. */
export function proposablePlace(): SQL {
  return and(ne(schema.places.status, 'hidden'), isNull(schema.places.missingSince))!;
}

/** The place's name in the reader's language, else the one OpenStreetMap shows. */
export function placeName(
  place: Pick<PlaceRow, 'name' | 'nameAr' | 'nameFr' | 'nameEn'>,
  locale: Locale,
): string | null {
  const wanted = { ar: place.nameAr, fr: place.nameFr, en: place.nameEn ?? place.nameFr };
  return wanted[locale] ?? place.name;
}

/** Ignores case, accents and the Arabic letters people type in several ways. */
const folded = (value: SQL) =>
  sql`translate(immutable_unaccent(lower(${value})), 'أإآةى', 'اااهي')`;

/** One of the place's names, in any language, contains every word typed; null for less than two letters. */
export function placeNamed(query: string): SQL | null {
  const p = schema.places;
  const words = query.trim().split(/\s+/).filter(Boolean).slice(0, 6);
  if (words.join('').length < 2) return null;
  const names = folded(sql`concat_ws(' ', ${p.name}, ${p.nameFr}, ${p.nameEn}, ${p.nameAr})`);
  return and(
    ...words.map((word) => sql`${names} like ${folded(sql`${`%${escapeLike(word)}%`}`)}`),
  )!;
}

/**
 * EVT-02: places of the catalog whose names, in any language, contain every
 * word typed. The closest names come first: starting with the text, then short.
 */
export async function searchPlaces(db: Executor, locale: Locale, query: string) {
  const p = schema.places;
  const named = placeNamed(query);
  if (!named) return [];
  const starts = folded(sql`${`${escapeLike(query.trim())}%`}`);
  const rows = await db
    .select()
    .from(p)
    .where(and(proposablePlace(), isNotNull(p.name), named))
    .orderBy(
      sql`(${folded(sql`coalesce(${p.nameFr}, '')`)} like ${starts} or ${folded(sql`coalesce(${p.nameAr}, '')`)} like ${starts} or ${folded(sql`${p.name}`)} like ${starts}) desc`,
      sql`length(${p.name})`,
      p.id,
    )
    .limit(SEARCH_LIMIT);
  return rows.map((row) => ({
    id: row.id,
    name: placeName(row, locale) ?? '',
    category: row.category,
    kind: row.kind,
    governorate: cityName(GOVERNORATES[row.governorate] ?? row.governorate, locale),
  }));
}

export interface PlannerPlace {
  id: string;
  /** Null when OpenStreetMap has no name: show its kind. */
  name: string | null;
  kind: string;
  governorate: string;
  point: { lat: number; lng: number };
}

export function toPlannerPlace(row: PlaceRow, locale: Locale): PlannerPlace {
  return {
    id: row.id,
    name: placeName(row, locale),
    kind: row.kind,
    governorate: cityName(GOVERNORATES[row.governorate] ?? row.governorate, locale),
    point: row.location,
  };
}

/** Places by id, in the order asked; those no longer proposed are left out. */
export async function placesByIds(db: Executor, locale: Locale, ids: string[]) {
  if (ids.length === 0) return [];
  const rows = await db
    .select()
    .from(schema.places)
    .where(and(inArray(schema.places.id, ids), proposablePlace()));
  return ids.flatMap((id) => {
    const row = rows.find((place) => place.id === id);
    if (!row) return [];
    return toPlannerPlace(row, locale);
  });
}

/** Where a catalog place is, for the event that picks it. */
export async function placeLocation(db: Executor, id: string) {
  const [place] = await db
    .select({ location: schema.places.location })
    .from(schema.places)
    .where(and(eq(schema.places.id, id), proposablePlace()));
  if (!place) throw new AppError('NOT_FOUND', 'errors.notFound');
  return place.location;
}
