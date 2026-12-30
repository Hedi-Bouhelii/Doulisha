import { schema, type Executor } from '@doulisha/db';
import type { Locale } from '@doulisha/i18n';
import type { PlaceDetailsInput } from '@doulisha/validators';
import { and, desc, eq, inArray, isNotNull, or, sql } from 'drizzle-orm';

import type { ServiceDeps } from '../deps';
import { AppError } from '../errors';
import type { Actor } from '../permissions';
import { listUpcomingPublicEvents } from './events';
import { loadMediaRefs, loadOwnMedia } from './media-refs';
import { placeName, placeNamed, proposablePlace, toPlannerPlace } from './places';

const NEARBY_KM = 30;
const NEARBY_PLACES = 6;

type Tags = Record<string, string>;

/** A web address as people type it in OpenStreetMap, or null when it is not one. */
export function webAddress(value: string | undefined): string | null {
  if (!value) return null;
  const first = value.split(';')[0]!.trim();
  try {
    const url = new URL(/^https?:\/\//i.test(first) ? first : `https://${first}`);
    return url.hostname.includes('.') && !url.username ? url.href : null;
  } catch {
    return null;
  }
}

/** Facts mappers wrote down, for a visitor to use. */
export function publicFacts(tags: Tags) {
  const phone = (tags.phone ?? tags['contact:phone'])?.split(';')[0]?.replace(/[^\d+]/g, '');
  return {
    /** In the notation of OpenStreetMap, e.g. "Tu-Su 09:00-17:00". */
    openingHours: tags.opening_hours?.slice(0, 120) ?? null,
    website: webAddress(tags.website ?? tags['contact:website']),
    phone: phone && phone.length >= 8 ? phone : null,
    wheelchair: tags.wheelchair === 'yes',
    /** Whether there is something to pay, when nobody wrote how much. */
    fee: tags.fee === 'yes' ? true : tags.fee === 'no' ? false : null,
  };
}

/** DSC-04: a place of the catalog, what the team added to it, and what is around. */
export async function getPlacePage(db: Executor, locale: Locale, id: string) {
  const p = schema.places;
  const [row] = await db
    .select({ place: p, details: schema.placeDetails })
    .from(p)
    .leftJoin(schema.placeDetails, eq(schema.placeDetails.placeId, p.id))
    .where(and(eq(p.id, id), proposablePlace()));
  if (!row) throw new AppError('NOT_FOUND', 'errors.notFound');
  const { place, details } = row;
  const here = sql`ST_SetSRID(ST_MakePoint(${place.location.lng}, ${place.location.lat}), 4326)::geography`;
  const [photos, trips, nearby] = await Promise.all([
    loadMediaRefs(db, details?.photoIds ?? []),
    listUpcomingPublicEvents(db, locale, {
      limit: 4,
      near: { ...place.location, radiusKm: NEARBY_KM },
    }),
    db
      .select()
      .from(p)
      .where(
        and(
          proposablePlace(),
          isNotNull(p.name),
          sql`${p.id} <> ${id}`,
          sql`ST_DWithin(${p.location}, ${here}, ${NEARBY_KM * 1000})`,
        ),
      )
      .orderBy(sql`${p.location} <-> ${here}`)
      .limit(NEARBY_PLACES * 5),
  ]);
  return {
    ...toPlannerPlace(place, locale),
    verified: place.status === 'verified' || place.status === 'claimed',
    description: ownWords(details?.description, locale),
    details: details && {
      access: details.access,
      parking: details.parking,
      seasons: details.seasons,
      difficulty: details.difficulty,
      shade: details.shade,
      familyFriendly: details.familyFriendly,
      feeMillimes: details.feeMillimes,
      photoCredit: details.photoCredit,
      verifiedAt: details.verifiedAt,
    },
    facts: publicFacts(place.tags),
    photos: (details?.photoIds ?? []).flatMap((photo) => photos.get(photo) ?? []),
    trips,
    nearby: withoutRepeats(place, nearby)
      .slice(0, NEARBY_PLACES)
      .map((other) => toPlannerPlace(other, locale)),
  };
}

/** Mappers draw one site in several parts with the same name: only the closest is shown. */
function withoutRepeats<T extends { name: string | null }>(place: T, nearby: T[]): T[] {
  const seen = new Set([place.name]);
  return nearby.filter(({ name }) => !seen.has(name) && seen.add(name));
}

/** The description in the reader's language, else in one the team wrote, with its language. */
function ownWords(description: Partial<Record<Locale, string | null>> | undefined, locale: Locale) {
  for (const language of [locale, 'fr', 'ar', 'en'] as const) {
    const text = description?.[language];
    if (text) return { text, language };
  }
  return null;
}

/** Places worth a search engine's time: with a photo or a description. */
export async function placesForSitemap(db: Executor, locale: Locale) {
  const p = schema.places;
  const d = schema.placeDetails;
  const rows = await db
    .select({ place: p, updatedAt: d.updatedAt })
    .from(d)
    .innerJoin(p, eq(p.id, d.placeId))
    .where(
      and(
        proposablePlace(),
        or(
          sql`cardinality(${d.photoIds}) > 0`,
          sql`coalesce(${d.description} ->> 'fr', ${d.description} ->> 'ar', ${d.description} ->> 'en') is not null`,
        ),
      ),
    )
    .limit(5000);
  return rows.map(({ place, updatedAt }) => ({
    id: place.id,
    name: placeName(place, locale),
    updatedAt,
  }));
}

/** ADM-01, PLC-02: places by name, hidden ones included; without words, the last ones completed. */
export async function listPlacesForAdmin(db: Executor, locale: Locale, query?: string) {
  const p = schema.places;
  const d = schema.placeDetails;
  const named = query ? placeNamed(query) : null;
  const rows = await db
    .select({ place: p, details: d })
    .from(p)
    .leftJoin(d, eq(d.placeId, p.id))
    .where(named ?? isNotNull(d.placeId))
    .orderBy(...(named ? [sql`length(${p.name})`] : [desc(d.updatedAt)]), p.id)
    .limit(30);
  return rows.map(({ place, details }) => ({
    ...toPlannerPlace(place, locale),
    status: place.status,
    missing: place.missingSince !== null,
    photos: details?.photoIds.length ?? 0,
    described: ownWords(details?.description, locale) !== null,
  }));
}

export async function getPlaceForAdmin(db: Executor, locale: Locale, id: string) {
  const p = schema.places;
  const [row] = await db
    .select({ place: p, details: schema.placeDetails })
    .from(p)
    .leftJoin(schema.placeDetails, eq(schema.placeDetails.placeId, p.id))
    .where(eq(p.id, id));
  if (!row) throw new AppError('NOT_FOUND', 'errors.notFound');
  const photos = await loadMediaRefs(db, row.details?.photoIds ?? []);
  return {
    ...toPlannerPlace(row.place, locale),
    status: row.place.status,
    osm: `https://www.openstreetmap.org/${row.place.osmType}/${row.place.osmId}`,
    details: row.details,
    photos: (row.details?.photoIds ?? []).flatMap((photo) => {
      const media = photos.get(photo);
      return media ? [{ id: photo, media }] : [];
    }),
  };
}

/** PLC-02: saves what the team knows. A place marked verified gets today as its date. */
export async function updatePlace(
  deps: Pick<ServiceDeps, 'transaction'>,
  actor: Actor,
  id: string,
  { status, ...details }: PlaceDetailsInput,
  now = new Date(),
) {
  await deps.transaction(async (tx) => {
    const [place] = await tx
      .update(schema.places)
      .set({ status })
      .where(eq(schema.places.id, id))
      .returning({ id: schema.places.id });
    if (!place) throw new AppError('NOT_FOUND', 'errors.notFound');
    const d = schema.placeDetails;
    const [before] = await tx.select({ photoIds: d.photoIds }).from(d).where(eq(d.placeId, id));
    // Photos another admin added stay; a new one is this admin's own upload.
    for (const photo of details.photoIds) {
      if (!before?.photoIds.includes(photo)) await loadOwnMedia(tx, actor, photo, ['place']);
    }
    const values = {
      ...details,
      updatedBy: actor.userId,
      ...(status === 'verified' && { verifiedAt: now }),
    };
    await tx
      .insert(d)
      .values({ placeId: id, ...values })
      .onConflictDoUpdate({ target: d.placeId, set: { ...values, updatedAt: now } });
  });
}

/** PLC-02: takes a closed, wrong or unsafe place off the site, or puts it back as it was. */
export async function setPlaceHidden(db: Executor, id: string, hidden: boolean) {
  const p = schema.places;
  const checked = db
    .select({ id: schema.placeDetails.placeId })
    .from(schema.placeDetails)
    .where(isNotNull(schema.placeDetails.verifiedAt));
  const [row] = await db
    .update(p)
    .set({
      status: hidden
        ? 'hidden'
        : sql`case when ${inArray(p.id, checked)} then 'verified' else 'imported' end::place_status`,
    })
    .where(eq(p.id, id))
    .returning({ id: p.id });
  if (!row) throw new AppError('NOT_FOUND', 'errors.notFound');
}
