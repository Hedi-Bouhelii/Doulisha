import type { Db, Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { citiesMatching, cityName, cityPosition, citySpellings, type Locale } from '@doulisha/i18n';
import type { MediaRef } from '@doulisha/storage';
import { LEVELS, type Activity } from '@doulisha/templates';
import {
  and,
  arrayOverlaps,
  asc,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';

import { whenRange, type WhenFilter } from '../domain/dates';
import { loadMediaRefs, pickMedia } from './media-refs';
import { organizerRatings } from './reviews';

/** Data an event card needs (DSC-03 cards, template "Trending events"). */
export interface EventCardDto {
  id: string;
  slug: string;
  title: string;
  /** Covers uploaded before MED and demo covers in public/images. */
  coverUrl: string | null;
  /** The MED cover (ADR 0026); shown instead of `coverUrl` when set. */
  coverMedia: MediaRef | null;
  startsAt: Date;
  city: string | null;
  venueName: string | null;
  category: { slug: string; name: string; icon: string; accent: string };
  templateName: string;
  registrationType: (typeof schema.registrationType.enumValues)[number];
  priceFromMillimes: number | null;
  capacity: number | null;
  placesTaken: number;
  placesLeft: number | null;
  organizer: { name: string; slug: string; verified: boolean } | null;
  featured: boolean;
}

/** Places left for "18/25" counters; null when the event has no capacity limit. */
export function placesLeft(capacity: number | null, placesTaken: number): number | null {
  if (capacity === null) return null;
  return Math.max(0, capacity - placesTaken);
}

/**
 * Conditions every publicly listed event must meet. Private and unlisted
 * events are never listed (TRS-06), and past events are hidden (spec section 4).
 */
export function publicListingConditions(
  now: Date,
  /** Admins also see events taken off the site (TRS-01). */
  { hidden = false }: { hidden?: boolean } = {},
): SQL[] {
  return [
    ...(hidden ? [] : [isNull(schema.events.hiddenAt)]),
    eq(schema.events.visibility, 'public'),
    inArray(schema.events.status, ['published', 'full']),
    isNull(schema.events.deletedAt),
    gt(schema.events.startsAt, now),
  ];
}

export interface ListUpcomingInput {
  limit: number;
  categorySlug?: string | undefined;
  /** Free text matched against title and city, ignoring case and accents. */
  query?: string | undefined;
  /** Exact city, ignoring case and accents. */
  city?: string | undefined;
  /** DSC-02 date presets in Tunisia time. */
  when?: WhenFilter | undefined;
  price?: 'free' | 'paid' | undefined;
  maxPriceMillimes?: number | undefined;
  /** DSC-01 "for whom". */
  audience?: string[] | undefined;
  /** Only trips put forward by an admin (ADM-01). */
  featured?: boolean | undefined;
  /** Only events with places left. */
  available?: boolean | undefined;
  /** DSC-02 "near me": within `radiusKm` of a point (PostGIS). */
  near?:
    | {
        lat: number;
        lng: number;
        radiusKm: number;
      }
    | undefined;
  /** Events published by one organizer profile (public organizer page). */
  organizerProfileId?: string | undefined;
  /** Several organizers at once (SOC-03 feed); an empty list returns no events. */
  organizerProfileIds?: string[] | undefined;
  /** Only these events (a member's bookings); an empty list returns no events. */
  eventIds?: string[] | undefined;
}

/** DSC-01 filters as SQL conditions (pure, unit-tested). */
export function filterConditions(input: ListUpcomingInput, now: Date): SQL[] {
  const e = schema.events;
  const conditions: SQL[] = [];
  if (input.when) {
    const { from, to } = whenRange(input.when, now);
    conditions.push(gte(e.startsAt, from), lt(e.startsAt, to));
  }
  if (input.price === 'free') {
    conditions.push(sql`coalesce(${e.priceFromMillimes}, 0) = 0`);
  }
  if (input.price === 'paid') conditions.push(gt(e.priceFromMillimes, 0));
  if (input.maxPriceMillimes !== undefined) {
    conditions.push(sql`coalesce(${e.priceFromMillimes}, 0) <= ${input.maxPriceMillimes}`);
  }
  if (input.audience?.length) conditions.push(arrayOverlaps(e.audience, input.audience));
  if (input.available) {
    conditions.push(or(isNull(e.capacity), lt(e.placesTaken, e.capacity))!);
  }
  if (input.featured) conditions.push(isNotNull(e.featuredAt));
  if (input.near) {
    // An address given only after booking counts from a coarse grid (about 10 km).
    const where = sql`case when ${e.locationHiddenUntilBooking} then ST_SnapToGrid(${e.location}::geometry, 0.1)::geography else ${e.location} end`;
    conditions.push(
      sql`ST_DWithin(${where}, ST_SetSRID(ST_MakePoint(${input.near.lng}, ${input.near.lat}), 4326)::geography, ${input.near.radiusKm * 1000})`,
    );
  }
  return conditions;
}

/** Cities that have upcoming public events, for the search city picker. */
export async function listEventCities(db: Db, now = new Date()): Promise<string[]> {
  const rows = await db
    .selectDistinct({ city: schema.events.city })
    .from(schema.events)
    .where(and(...publicListingConditions(now)))
    .orderBy(asc(schema.events.city));
  // One entry per town, whichever language or spelling its organizers typed.
  const towns = new Map(rows.flatMap((r) => (r.city ? [[cityName(r.city, 'fr'), r.city]] : [])));
  return [...towns.values()];
}

/** Escapes LIKE wildcards so user input is matched literally. */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/** The event's city is one of these names, ignoring case and accents. */
function inAnySpelling(names: string[]): SQL {
  const list = sql.join(
    names.map((name) => sql`immutable_unaccent(lower(${name}))`),
    sql`, `,
  );
  return sql`immutable_unaccent(lower(${schema.events.city})) in (${list})`;
}

/** Accent- and case-insensitive match on title or city (uses the trigram index). */
export function textSearchCondition(query: string): SQL {
  const pattern = `%${escapeLike(query.trim())}%`;
  const needle = sql`immutable_unaccent(lower(${pattern}))`;
  // "سوسة" also finds an event saved in "Sousse" (F-12).
  const towns = citiesMatching(query);
  return or(
    sql`immutable_unaccent(lower(${schema.events.title})) like ${needle}`,
    sql`immutable_unaccent(lower(coalesce(${schema.events.city}, ''))) like ${needle}`,
    towns.length > 0 ? inAnySpelling(towns) : undefined,
  )!;
}

/** Upcoming public events, soonest first. */
export async function listUpcomingPublicEvents(
  db: Executor,
  locale: Locale,
  input: ListUpcomingInput,
  now = new Date(),
): Promise<EventCardDto[]> {
  const e = schema.events;
  const conditions = publicListingConditions(now);
  if (input.categorySlug) conditions.push(eq(schema.categories.slug, input.categorySlug));
  if (input.query?.trim()) conditions.push(textSearchCondition(input.query));
  if (input.city) {
    conditions.push(inAnySpelling(citySpellings(input.city)));
  }
  conditions.push(...filterConditions(input, now));
  if (input.organizerProfileId) {
    conditions.push(eq(e.organizerProfileId, input.organizerProfileId));
  }
  if (input.organizerProfileIds) {
    if (input.organizerProfileIds.length === 0) return [];
    conditions.push(inArray(e.organizerProfileId, input.organizerProfileIds));
  }
  if (input.eventIds) {
    if (input.eventIds.length === 0) return [];
    conditions.push(inArray(e.id, input.eventIds));
  }

  const rows = await db
    .select({
      event: e,
      category: schema.categories,
      templateName: schema.templates.name,
      organizer: schema.organizerProfiles,
    })
    .from(e)
    .innerJoin(schema.categories, eq(schema.categories.id, e.categoryId))
    .innerJoin(schema.templates, eq(schema.templates.id, e.templateId))
    .leftJoin(schema.organizerProfiles, eq(schema.organizerProfiles.id, e.organizerProfileId))
    .where(and(...conditions))
    .orderBy(asc(e.startsAt))
    .limit(input.limit);

  const media = await loadMediaRefs(
    db,
    rows.map((row) => row.event.coverMediaId),
  );
  return rows.map((row) => toEventCard(row, locale, media));
}

type CardRow = {
  event: typeof schema.events.$inferSelect;
  category: typeof schema.categories.$inferSelect;
  templateName: Record<Locale, string>;
  organizer: typeof schema.organizerProfiles.$inferSelect | null;
};

function toEventCard(
  { event, category, templateName, organizer }: CardRow,
  locale: Locale,
  media: Map<string, MediaRef>,
): EventCardDto {
  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    coverUrl: event.coverUrl,
    coverMedia: pickMedia(media, event.coverMediaId),
    startsAt: event.startsAt,
    city: event.city,
    venueName: event.venueName,
    category: {
      slug: category.slug,
      name: category.name[locale],
      icon: category.icon,
      accent: category.accent,
    },
    templateName: templateName[locale],
    registrationType: event.registrationType,
    priceFromMillimes: event.priceFromMillimes,
    capacity: event.capacity,
    placesTaken: event.placesTaken,
    placesLeft: placesLeft(event.capacity, event.placesTaken),
    organizer: organizer
      ? { name: organizer.name, slug: organizer.slug, verified: organizer.verifiedAt !== null }
      : null,
    featured: event.featuredAt !== null,
  };
}

/** Public trips by id, past and cancelled ones included, in the order asked. */
export async function listTripCards(db: Executor, locale: Locale, ids: string[], now = new Date()) {
  if (ids.length === 0) return [];
  const e = schema.events;
  const rows = await db
    .select({
      event: e,
      category: schema.categories,
      templateName: schema.templates.name,
      organizer: schema.organizerProfiles,
    })
    .from(e)
    .innerJoin(schema.categories, eq(schema.categories.id, e.categoryId))
    .innerJoin(schema.templates, eq(schema.templates.id, e.templateId))
    .leftJoin(schema.organizerProfiles, eq(schema.organizerProfiles.id, e.organizerProfileId))
    .where(
      and(
        inArray(e.id, ids),
        eq(e.visibility, 'public'),
        ne(e.status, 'draft'),
        isNull(e.deletedAt),
        isNull(e.hiddenAt),
      ),
    );
  const media = await loadMediaRefs(
    db,
    rows.map((row) => row.event.coverMediaId),
  );
  const cards = rows.map((row) => ({
    event: toEventCard(row, locale, media),
    state:
      row.event.status === 'cancelled'
        ? ('cancelled' as const)
        : row.event.startsAt <= now
          ? ('past' as const)
          : ('open' as const),
    point: tripPoint(row.event),
  }));
  return ids.flatMap((id) => cards.find((card) => card.event.id === id) ?? []);
}

/**
 * One public trip as a card, for a plan that keeps its id: also when it is
 * over or cancelled, which the card must then say. Null once it is off the site.
 */
export async function getTripCard(db: Executor, locale: Locale, id: string, now = new Date()) {
  const [card] = await listTripCards(db, locale, [id], now);
  return card ?? null;
}

/** Where a trip is; the town alone when the organizer reveals the address after booking. */
function tripPoint(event: typeof schema.events.$inferSelect) {
  const exact = event.locationHiddenUntilBooking ? null : event.location;
  return exact ?? (event.city ? cityPosition(event.city) : null);
}

/**
 * REC-04: upcoming public trips with what the Planner ranks on. The place is
 * the town alone when the organizer reveals the address after booking.
 */
export async function listPlannerTrips(
  db: Executor,
  locale: Locale,
  input: { activities: Activity[] },
  now: Date,
) {
  const e = schema.events;
  const rows = await db
    .select({
      event: e,
      category: schema.categories,
      templateName: schema.templates.name,
      organizer: schema.organizerProfiles,
    })
    .from(e)
    .innerJoin(schema.categories, eq(schema.categories.id, e.categoryId))
    .innerJoin(schema.templates, eq(schema.templates.id, e.templateId))
    .leftJoin(schema.organizerProfiles, eq(schema.organizerProfiles.id, e.organizerProfileId))
    .where(
      and(
        ...publicListingConditions(now),
        input.activities.length > 0 ? inArray(e.activity, input.activities) : undefined,
      ),
    )
    .orderBy(asc(e.startsAt), asc(e.id))
    .limit(300);
  const [media, ratings] = await Promise.all([
    loadMediaRefs(
      db,
      rows.map((row) => row.event.coverMediaId),
    ),
    organizerRatings(
      db,
      rows.flatMap((row) => row.organizer?.id ?? []),
    ),
  ]);
  return rows.map((row) => {
    const { event, organizer } = row;
    const card = toEventCard(row, locale, media);
    return {
      card,
      facts: {
        id: event.id,
        startsAt: event.startsAt,
        activity: event.activity,
        level: LEVELS.find((level) => level === event.level) ?? null,
        audience: event.audience,
        priceFromMillimes: event.priceFromMillimes,
        placesLeft: card.placesLeft,
        verified: Boolean(organizer?.verifiedAt),
        hasCover: Boolean(card.coverMedia ?? card.coverUrl),
        rating: ratings.get(organizer?.id ?? '') ?? null,
        organizer: organizer?.id ?? event.creatorId,
        point: tripPoint(event),
      },
    };
  });
}

/** Past public events of an organizer, latest first ("what they organized"). */
export async function listPastPublicEvents(
  db: Db,
  locale: Locale,
  input: { organizerProfileId: string; limit: number },
  now = new Date(),
): Promise<EventCardDto[]> {
  const e = schema.events;
  const rows = await db
    .select({
      event: e,
      category: schema.categories,
      templateName: schema.templates.name,
      organizer: schema.organizerProfiles,
    })
    .from(e)
    .innerJoin(schema.categories, eq(schema.categories.id, e.categoryId))
    .innerJoin(schema.templates, eq(schema.templates.id, e.templateId))
    .leftJoin(schema.organizerProfiles, eq(schema.organizerProfiles.id, e.organizerProfileId))
    .where(
      and(
        eq(e.visibility, 'public'),
        inArray(e.status, ['published', 'full', 'completed']),
        isNull(e.deletedAt),
        isNull(e.hiddenAt),
        lte(e.startsAt, now),
        eq(e.organizerProfileId, input.organizerProfileId),
      ),
    )
    .orderBy(desc(e.startsAt))
    .limit(input.limit);
  const media = await loadMediaRefs(
    db,
    rows.map((row) => row.event.coverMediaId),
  );
  return rows.map((row) => toEventCard(row, locale, media));
}

/** Public upcoming events for the sitemap (DSC-03 SEO). Private and unlisted events never appear. */
export async function listSitemapEvents(
  db: Db,
  now = new Date(),
): Promise<{ slug: string; updatedAt: Date }[]> {
  return db
    .select({ slug: schema.events.slug, updatedAt: schema.events.updatedAt })
    .from(schema.events)
    .where(and(...publicListingConditions(now)))
    .orderBy(asc(schema.events.startsAt))
    .limit(5000);
}
