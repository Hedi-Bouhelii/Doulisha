import { schema, type Executor } from '@doulisha/db';
import { cityName, cityPosition, GOVERNORATES, nearestCity, type Locale } from '@doulisha/i18n';
import type { MediaRef } from '@doulisha/storage';
import { anchorArea, HERE, placesFor, type PlannerAnswers } from '@doulisha/templates';
import { inArray } from 'drizzle-orm';

import type { ServiceDeps } from '../deps';
import { distanceKm, findPlaces, type Point } from '../domain/planner-rank';
import { AppError } from '../errors';
import type { GoogleMaps, GooglePlace } from '../google-maps';
import type { TripadvisorPlace } from '../travel-advisor';
import { askGoogle } from './google-calls';
import { loadMediaRefs } from './media-refs';
import { publicFacts } from './place-page';
import { placeLocation, searchPlaces, toPlannerPlace } from './places';
import { placeFacts, readPlaces, roughly, withReadyPlan } from './planner';
import { searchTripadvisor } from './tripadvisor';

const LIMIT = 15;
/** Read for ranking, the nearest ones. */
const CANDIDATES = 200;
/** Tried in turn around a town: next door first, then as far as Google goes. */
const RADII_KM = [15, 50];
/** Further than this from every town we know, the visitor is not in Tunisia. */
const NOT_HERE_KM = 80;

/** Fewer than this from Tripadvisor, and our own catalog may do better. */
const ENOUGH = 3;

type Google = Pick<ServiceDeps, 'google'>;

/** A place to look at before choosing, from Google Maps, Tripadvisor or our own catalog. */
export interface DiscoveredPlace {
  /** What the answers keep: `google:…`, `tripadvisor:…` or `place:…`. */
  ref: string;
  /** Null when OpenStreetMap has no name: show its kind. */
  name: string | null;
  /** A kind of our catalog, translated by the site; null for the others. */
  kind: string | null;
  /** What Google or Tripadvisor calls it, already in the reader's language. */
  kindText: string | null;
  address: string | null;
  /** Null when Tripadvisor does not know it: said on screen, never guessed. */
  point: Point | null;
  km: number | null;
  /** Reviews of Google Maps or Tripadvisor; null when unknown. */
  rating: number | null;
  ratings: number;
  phone: string | null;
  website: string | null;
  mapsUrl: string | null;
  /** Its page on Tripadvisor, due wherever it shows. */
  tripadvisorUrl: string | null;
  photo:
    | { from: 'google'; url: string; authors: { name: string; url: string | null }[] }
    | { from: 'tripadvisor'; url: string }
    | { from: 'team'; media: MediaRef; credit: string | null }
    | null;
  /** There are things to see around it: we can propose a plan that starts there. */
  readyPlan: boolean;
}

export interface Discovery {
  /** Decides the map and the credits: Google's places may only be drawn on theirs. */
  source: 'google' | 'tripadvisor' | 'catalog';
  center: Point | null;
  places: DiscoveredPlace[];
  /** Nothing of this kind close by: these are the closest. */
  widened: boolean;
}

const rounded = (km: number) => Math.round(km * 10) / 10;

/** Where the visitor is looking: the position is used for this search and kept nowhere. */
function centerOf(near: string | undefined, position: Point | undefined): Point | null {
  if (near === HERE) return position ? roughly(position) : null;
  return near ? cityPosition(near) : null;
}

/**
 * The Where step: places that suit the chosen activity, around a town or the
 * visitor. Only that activity's places, even when there are none.
 */
export async function discoverPlaces(
  db: Executor,
  deps: Google & Pick<ServiceDeps, 'tripadvisor'>,
  locale: Locale,
  input: { answers: PlannerAnswers; position?: Point | undefined },
): Promise<Discovery> {
  const { answers } = input;
  const center = centerOf(answers.near, input.position);
  const fromGoogle = await searchGoogle(db, deps, locale, answers, center);
  const found = fromGoogle ?? (await searchWithoutGoogle(db, deps, locale, answers, center));
  const plans = await withReadyPlan(
    db,
    found.places.flatMap(({ ref, kind, point }) => (point ? [{ ref, kind, point }] : [])),
  );
  return {
    center,
    ...found,
    places: found.places.map((place) => ({ ...place, readyPlan: plans.has(place.ref) })),
  };
}

type Found = Pick<Discovery, 'source' | 'widened'> & {
  places: Omit<DiscoveredPlace, 'readyPlan'>[];
};

export function fromGoogle(
  maps: Pick<GoogleMaps, 'photoUrl'>,
  place: GooglePlace,
  center: Point | null,
): Omit<DiscoveredPlace, 'readyPlan'> {
  return {
    ref: anchorArea('google', place.id),
    name: place.name,
    kind: null,
    kindText: place.kind,
    address: place.address,
    point: place.point,
    km: center && rounded(distanceKm(center, place.point)),
    rating: place.rating,
    ratings: place.ratings,
    phone: place.phone,
    website: place.website,
    mapsUrl: place.mapsUrl,
    tripadvisorUrl: null,
    photo: place.photo && {
      from: 'google',
      url: maps.photoUrl(place.photo.name),
      authors: place.photo.authors,
    },
  };
}

export function fromTripadvisor(
  place: TripadvisorPlace,
  center: Point | null,
): Omit<DiscoveredPlace, 'readyPlan'> {
  const { name, point, address, rating, ratings, phone, website, photo, url } = place;
  return {
    ref: anchorArea('tripadvisor', place.id),
    name,
    kind: null,
    kindText: place.kind,
    address,
    point,
    km: center && point && rounded(distanceKm(center, point)),
    rating,
    ratings,
    phone,
    website,
    mapsUrl: null,
    tripadvisorUrl: url,
    photo: photo ? { from: 'tripadvisor', url: photo } : null,
  };
}

/**
 * Tripadvisor when it is on and finds something close, else our catalog. A
 * list has one source: the credits, and the map it may be drawn on, depend on it.
 */
async function searchWithoutGoogle(
  db: Executor,
  { tripadvisor }: Pick<ServiceDeps, 'tripadvisor'>,
  locale: Locale,
  answers: PlannerAnswers,
  center: Point | null,
): Promise<Found> {
  // Around nothing, 30 places of the whole country would cost as much and say little.
  const theirs = center
    ? await searchTripadvisor(db, tripadvisor, locale, placesFor(answers).tripadvisor ?? [], {
        center,
        radiusKm: RADII_KM[0]!,
      })
    : null;
  const found: Found = {
    source: 'tripadvisor',
    widened: false,
    places: (theirs ?? []).slice(0, LIMIT).map((place) => fromTripadvisor(place, center)),
  };
  if (found.places.length >= ENOUGH) return found;
  const own = await searchCatalog(db, locale, answers, center);
  const ownIsBetter = !own.widened && own.places.length >= found.places.length;
  return found.places.length === 0 || ownIsBetter ? own : found;
}

/** Null when Google cannot answer: no key, budget spent, or a failure. */
async function searchGoogle(
  db: Executor,
  { google }: Google,
  locale: Locale,
  answers: PlannerAnswers,
  center: Point | null,
): Promise<Found | null> {
  const { types, query } = placesFor(answers);
  for (const radiusKm of center ? RADII_KM : [0]) {
    const places = await askGoogle(db, google, 'search', (maps) =>
      maps
        .search({ types, query, center, radiusKm, locale, limit: LIMIT })
        .then((found) => found.map((place) => fromGoogle(maps, place, center))),
    );
    if (places === null) return null;
    if (places.length > 0) {
      return {
        source: 'google',
        widened: radiusKm > RADII_KM[0]!,
        places,
      };
    }
  }
  return { source: 'google', widened: false, places: [] };
}

async function searchCatalog(
  db: Executor,
  locale: Locale,
  answers: PlannerAnswers,
  center: Point | null,
): Promise<Found> {
  const kinds = [...placesFor(answers).kinds];
  if (kinds.length === 0) return { source: 'catalog', widened: false, places: [] };
  const rows = await readPlaces(db, kinds, center, { limit: CANDIDATES });
  const byId = new Map(rows.map((row) => [row.id, row]));
  const { places, widened } = findPlaces(rows.map(placeFacts), answers, center, LIMIT);
  const d = schema.placeDetails;
  const ids = places.map(({ item }) => item.id);
  const details = ids.length > 0 ? await db.select().from(d).where(inArray(d.placeId, ids)) : [];
  const firstPhoto = new Map(details.map((row) => [row.placeId, row.photoIds[0]]));
  const media = await loadMediaRefs(db, [...firstPhoto.values()]);
  return {
    source: 'catalog',
    widened: widened !== null,
    places: places.map(({ item }) => {
      const row = byId.get(item.id)!;
      const { id, name, kind, point } = toPlannerPlace(row, locale);
      const { phone, website } = publicFacts(row.tags);
      const photo = media.get(firstPhoto.get(id) ?? '');
      return {
        ref: anchorArea('place', id),
        name,
        kind,
        kindText: null,
        address: catalogAddress(row, locale).address,
        point,
        km: center && rounded(distanceKm(center, point)),
        rating: null,
        ratings: 0,
        phone,
        website,
        mapsUrl: null,
        tripadvisorUrl: null,
        photo: photo
          ? {
              from: 'team',
              media: photo,
              credit: details.find(({ placeId }) => placeId === id)?.photoCredit ?? null,
            }
          : null,
      };
    }),
  };
}

type PlaceRow = typeof schema.places.$inferSelect;

/**
 * What is known of where a catalog place is. Mappers seldom write the street;
 * the town is then the closest one we know, and the organizer completes it.
 */
export function catalogAddress(
  { tags, location, governorate }: Pick<PlaceRow, 'tags' | 'location' | 'governorate'>,
  locale: Locale,
): { address: string; city: string } {
  const typed = tags['addr:city'];
  const city = typed && cityPosition(typed) ? typed : nearestCity(location);
  const town = cityName(city, locale);
  const region = cityName(GOVERNORATES[governorate] ?? governorate, locale);
  const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ');
  const parts = [street, tags['addr:postcode'], town, region].filter(Boolean) as string[];
  return { address: [...new Set(parts)].join(locale === 'ar' ? '، ' : ', '), city: town };
}

/**
 * The town around the visitor, to fill the field in; null outside Tunisia.
 * `city` is the closest one of our list, `name` the one Google gives.
 */
export async function townAt(
  db: Executor,
  { google }: Google,
  locale: Locale,
  position: Point,
): Promise<{ city: string; name: string } | null> {
  const point = roughly(position);
  const closest = nearestCity(point);
  if (distanceKm(point, cityPosition(closest)!) > NOT_HERE_KM) return null;
  const name = await askGoogle(db, google, 'geocode', (maps) => maps.townAt(point, locale));
  return { city: closest, name: cityName(name ?? closest, locale) };
}

export interface PlaceSuggestion {
  /** One of the two is set. */
  id: string | null;
  googleId: string | null;
  name: string;
  kind: string | null;
  detail: string;
}

/** EVT-02: places by name for the event form, from Google Maps when it answers. */
export async function suggestPlaces(
  db: Executor,
  { google }: Google,
  locale: Locale,
  query: string,
): Promise<{ source: 'google' | 'catalog'; places: PlaceSuggestion[] }> {
  const text = query.trim();
  // Each request is billed: two letters say too little.
  const found =
    text.length >= 3
      ? await askGoogle(db, google, 'suggest', (maps) => maps.suggest(text, locale))
      : null;
  if (found && found.length > 0) {
    return {
      source: 'google',
      places: found.map(({ id, name, detail }) => ({
        id: null,
        googleId: id,
        name,
        kind: null,
        detail,
      })),
    };
  }
  const own = await searchPlaces(db, locale, text);
  return {
    source: 'catalog',
    places: own.map(({ id, name, kind, governorate }) => ({
      id,
      googleId: null,
      name,
      kind,
      detail: governorate,
    })),
  };
}

/** The address, town and position of a place that was picked. */
export async function placeAddress(
  db: Executor,
  { google }: Google,
  locale: Locale,
  picked: { id: string } | { googleId: string },
): Promise<{ address: string; city: string; point: Point }> {
  if ('id' in picked) {
    const point = await placeLocation(db, picked.id);
    const [row] = await db
      .select()
      .from(schema.places)
      .where(inArray(schema.places.id, [picked.id]));
    return { ...catalogAddress(row!, locale), point };
  }
  const found = await askGoogle(db, google, 'geocode', (maps) =>
    maps.addressOf(picked.googleId, locale),
  );
  if (!found) throw new AppError('NOT_FOUND', 'errors.placeAddress');
  return {
    address: found.address,
    city: cityName(found.city ?? nearestCity(found.point), locale),
    point: found.point,
  };
}
