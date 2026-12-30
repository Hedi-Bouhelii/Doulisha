import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { cityName, cityPosition, GOVERNORATES, type Locale } from '@doulisha/i18n';
import {
  HERE,
  placeKinds,
  plannerQuestionSchema,
  questionBank,
  wantedActivities,
  type PlannerAnswers,
  type PlannerQuestion,
} from '@doulisha/templates';
import { and, asc, inArray, sql } from 'drizzle-orm';

import {
  distanceKm,
  findPlaces,
  findTrips,
  INDOOR_KINDS,
  PLAN_KINDS,
  PLAN_RADIUS_KM,
  planStops,
  type PlaceFacts,
  type Point,
  type Reason,
  type Widened,
} from '../domain/planner-rank';
import { listPlannerTrips, type EventCardDto } from './events';
import { placeName, proposablePlace } from './places';

const TRIPS = 6;
const PLACES = 9;
/** Read for ranking: the nearest ones, or the best known without a position. */
const PLACE_CANDIDATES = 150;

/**
 * REC-03: the questions admins keep in the database. A row the current code
 * does not understand is left out; an empty table gives the starting bank, so
 * the Planner always has something to ask.
 */
export async function loadQuestionBank(db: Executor): Promise<PlannerQuestion[]> {
  const q = schema.plannerQuestions;
  const rows = await db.select().from(q).orderBy(asc(q.sort), asc(q.key));
  const bank = rows.flatMap((row) => {
    const parsed = plannerQuestionSchema.safeParse(row);
    return parsed.success ? [{ key: row.key, ...parsed.data }] : [];
  });
  return bank.length > 0 ? bank : questionBank;
}

export interface PlannerPlace {
  id: string;
  /** Null when OpenStreetMap has no name: show its kind. */
  name: string | null;
  kind: string;
  governorate: string;
  point: Point;
}

export interface PlannerResults {
  /** The town or position distances are measured from. */
  center: Point | null;
  trips: {
    event: EventCardDto;
    /** The town alone when the organizer hides the address. */
    point: Point | null;
    reasons: Reason[];
  }[];
  tripsWidened: Widened | null;
  places: (PlannerPlace & { reasons: Reason[] })[];
  placesWidened: Widened | null;
  /** One combination to start from: the first choice, then things close to it. */
  plan: {
    trip: { id: string; title: string; slug: string } | null;
    /** `km` is the distance from the previous stop. */
    stops: (PlannerPlace & { km: number | null })[];
  } | null;
}

type PlaceRow = typeof schema.places.$inferSelect;

async function readPlaces(
  db: Executor,
  kinds: string[],
  near: Point | null,
  options: { withinKm?: number; limit: number },
): Promise<PlaceRow[]> {
  const p = schema.places;
  const from = near && sql`ST_SetSRID(ST_MakePoint(${near.lng}, ${near.lat}), 4326)::geography`;
  return db
    .select()
    .from(p)
    .where(
      and(
        proposablePlace(),
        inArray(p.kind, kinds),
        from && options.withinKm
          ? sql`ST_DWithin(${p.location}, ${from}, ${options.withinKm * 1000})`
          : undefined,
      ),
    )
    .orderBy(
      ...(from
        ? [sql`${p.location} <-> ${from}`]
        : [sql`(${p.tags} ? 'wikidata' or ${p.tags} ? 'wikipedia') desc`, sql`${p.name} is null`]),
      p.id,
    )
    .limit(options.limit);
}

/**
 * To about a kilometre: a failed query is logged with its values, and an exact
 * position must not be. Distances are then measured from the exact one.
 */
const roughly = ({ lat, lng }: Point): Point => ({
  lat: Math.round(lat * 100) / 100,
  lng: Math.round(lng * 100) / 100,
});

const placeFacts = (row: PlaceRow): PlaceFacts => ({
  id: row.id,
  name: row.name,
  kind: row.kind,
  tags: row.tags,
  status: row.status,
  point: row.location,
});

/**
 * REC-04: trips to join, places to go, and a ready plan. Everything comes from
 * the database; `position` is used for this search only and is not stored.
 */
export async function plannerResults(
  db: Executor,
  locale: Locale,
  input: { answers: PlannerAnswers; position?: Point | undefined },
  now = new Date(),
): Promise<PlannerResults> {
  const { answers } = input;
  const center =
    answers.area === HERE
      ? (input.position ?? null)
      : answers.area
        ? cityPosition(answers.area)
        : null;
  const kinds = placeKinds(answers);
  if (answers.refine.includes('indoor')) kinds.push(...INDOOR_KINDS);

  const [tripRows, placeRows] = await Promise.all([
    listPlannerTrips(
      db,
      locale,
      // The whole intent is read: it is what an empty search widens to.
      { activities: wantedActivities({ ...answers, activity: undefined }) },
      now,
    ),
    readPlaces(db, [...new Set(kinds)], center && roughly(center), { limit: PLACE_CANDIDATES }),
  ]);
  const cards = new Map(tripRows.map((row) => [row.card.id, row.card]));
  const rows = new Map(placeRows.map((row) => [row.id, row]));
  const found = findTrips(
    tripRows.map((row) => row.facts),
    answers,
    center,
    now,
    TRIPS,
  );
  const around = findPlaces(placeRows.map(placeFacts), answers, center, PLACES);

  const show = (row: PlaceRow): PlannerPlace => ({
    id: row.id,
    name: placeName(row, locale),
    kind: row.kind,
    governorate: cityName(GOVERNORATES[row.governorate] ?? row.governorate, locale),
    point: row.location,
  });
  const plan = await readyPlan();
  return {
    center,
    trips: found.trips.map(({ item, reasons }) => ({
      event: cards.get(item.id)!,
      point: item.point,
      reasons,
    })),
    tripsWidened: found.widened,
    places: around.places.map(({ item, reasons }) => ({ ...show(rows.get(item.id)!), reasons })),
    placesWidened: around.widened,
    plan,
  };

  async function readyPlan(): Promise<PlannerResults['plan']> {
    // A trip that needed no widening leads the plan; else the first named place.
    const trip = found.widened === null ? found.trips.find(({ item }) => item.point) : undefined;
    const place = around.places.find(({ item }) => item.name)?.item;
    const first = trip
      ? { id: trip.item.id, kind: null, point: trip.item.point! }
      : place && { id: place.id, kind: place.kind, point: place.point };
    if (!first) return null;
    const nearby = await readPlaces(db, PLAN_KINDS, first.point, {
      withinKm: PLAN_RADIUS_KM,
      limit: PLACE_CANDIDATES,
    });
    const byId = new Map(nearby.map((row) => [row.id, row]));
    const next = planStops(first, nearby.map(placeFacts)).map((stop) => byId.get(stop.id)!);
    if (next.length === 0) return null;
    const stops = [...(trip ? [] : [rows.get(first.id)!]), ...next];
    const card = trip && cards.get(trip.item.id)!;
    let previous: Point | null = trip ? first.point : null;
    return {
      trip: card ? { id: card.id, title: card.title, slug: card.slug } : null,
      stops: stops.map((row) => {
        const km = previous && distanceKm(previous, row.location);
        previous = row.location;
        return { ...show(row), km: km === null ? null : Math.round(km * 10) / 10 };
      }),
    };
  }
}
