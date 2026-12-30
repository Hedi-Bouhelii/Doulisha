import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { cityPosition, nearestCity, type Locale } from '@doulisha/i18n';
import {
  anchorOf,
  HERE,
  placeKinds,
  plannerQuestionSchema,
  questionBank,
  readPlannerAnswers,
  wantedActivities,
  type PlannerAnswers,
  type PlannerQuestion,
} from '@doulisha/templates';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';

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
import type { Actor } from '../permissions';
import { AppError } from '../errors';
import { getTripCard, listPlannerTrips, type EventCardDto } from './events';
import { invitationToken } from './invitations';
import { placesByIds, proposablePlace, toPlannerPlace, type PlannerPlace } from './places';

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

/** `km` is the distance from the previous stop. */
export type PlanStop = PlannerPlace & { km: number | null };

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
    stops: PlanStop[];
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
  const anchor = await findAnchor(db, locale, answers.area);
  const center =
    answers.area === HERE
      ? (input.position ?? null)
      : (anchor?.point ?? (answers.area ? cityPosition(answers.area) : null));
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
    tripRows.filter((row) => row.card.id !== anchor?.id).map((row) => row.facts),
    answers,
    center,
    now,
    TRIPS,
  );
  const around = findPlaces(
    placeRows.filter((row) => row.id !== anchor?.id).map(placeFacts),
    answers,
    center,
    PLACES,
  );

  const plan = await readyPlan();
  return {
    center,
    trips: found.trips.map(({ item, reasons }) => ({
      event: cards.get(item.id)!,
      point: item.point,
      reasons,
    })),
    tripsWidened: found.widened,
    places: around.places.map(({ item, reasons }) => ({
      ...toPlannerPlace(rows.get(item.id)!, locale),
      reasons,
    })),
    placesWidened: around.widened,
    plan,
  };

  async function readyPlan(): Promise<PlannerResults['plan']> {
    // A trip that needed no widening leads the plan; else the first named place.
    const trip = found.widened === null ? found.trips.find(({ item }) => item.point) : undefined;
    const place = around.places.find(({ item }) => item.name)?.item;
    const first = anchor
      ? { id: anchor.id, kind: anchor.placeKind, point: anchor.point }
      : trip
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
    // The plan opens with what the visitor started from, else with the trip.
    const card =
      anchor?.kind === 'trip'
        ? (await getTripCard(db, locale, anchor.id))?.event
        : anchor
          ? undefined
          : trip && cards.get(trip.item.id);
    const stops = next.map((row) => toPlannerPlace(row, locale));
    if (!card) {
      const own = rows.get(first.id);
      const [opening] = own
        ? [toPlannerPlace(own, locale)]
        : await placesByIds(db, locale, [first.id]);
      if (opening) stops.unshift(opening);
    }
    return {
      trip: card ? { id: card.id, title: card.title, slug: card.slug } : null,
      stops: withDistances(stops, card ? first.point : null),
    };
  }
}

function withDistances(places: PlannerPlace[], start: Point | null): PlanStop[] {
  let previous = start;
  return places.map((place) => {
    const km = previous && distanceKm(previous, place.point);
    previous = place.point;
    return { ...place, km: km === null ? null : Math.round(km * 10) / 10 };
  });
}

/**
 * Answers as they are kept: "around me" is left out, because the position
 * belongs to nobody but the visitor, and "around this place" becomes its town,
 * which still means something when the place or the trip is gone.
 */
async function keptAnswers(
  db: Executor,
  locale: Locale,
  answers: PlannerAnswers,
): Promise<PlannerAnswers> {
  const anchor = anchorOf(answers.area);
  if (answers.area !== HERE && !anchor) return answers;
  const { area: _area, radiusKm, ...rest } = answers;
  const point = anchor && (await findAnchor(db, locale, answers.area))?.point;
  return point ? { ...rest, area: nearestCity(point), radiusKm } : rest;
}

export interface Anchor {
  kind: 'place' | 'trip';
  id: string;
  /** Null for a place without a name: show its kind. */
  name: string | null;
  placeKind: string | null;
  point: Point;
}

/** What "plan around this" points at, when anyone may see it. */
export async function findAnchor(
  db: Executor,
  locale: Locale,
  area: string | undefined,
): Promise<Anchor | null> {
  const anchor = anchorOf(area);
  if (!anchor) return null;
  if (anchor.kind === 'place') {
    const [place] = await placesByIds(db, locale, [anchor.id]);
    return place
      ? { ...anchor, name: place.name, placeKind: place.kind, point: place.point }
      : null;
  }
  const trip = await getTripCard(db, locale, anchor.id);
  return trip?.state === 'open' && trip.point
    ? { ...anchor, name: trip.event.title, placeKind: null, point: trip.point }
    : null;
}

const MAX_PLANS = 100;

/** REC-06: saves a plan of the results; shared at once when asked. */
export async function savePlan(
  db: Executor,
  actor: Actor,
  input: {
    answers: PlannerAnswers;
    placeIds: string[];
    eventId?: string | null | undefined;
    share: boolean;
  },
  locale: Locale,
) {
  const [places, trip, saved] = await Promise.all([
    placesByIds(db, locale, input.placeIds),
    input.eventId ? getTripCard(db, locale, input.eventId) : null,
    db.$count(schema.plans, eq(schema.plans.userId, actor.userId)),
  ]);
  if (places.length === 0 && !trip) throw new AppError('BAD_REQUEST', 'errors.notFound');
  if (saved >= MAX_PLANS) throw new AppError('TOO_MANY_REQUESTS', 'errors.tooManyPlans');
  const [plan] = await db
    .insert(schema.plans)
    .values({
      publicId: invitationToken(),
      userId: actor.userId,
      answers: await keptAnswers(db, locale, input.answers),
      placeIds: places.map((place) => place.id),
      eventId: trip?.event.id ?? null,
      sharedAt: input.share ? new Date() : null,
    })
    .returning({ publicId: schema.plans.publicId });
  return { id: plan!.publicId };
}

/** A plan by its link, read from today's data. Only its owner opens it until it is shared. */
export async function getPlan(db: Executor, locale: Locale, actor: Actor | null, id: string) {
  const [plan] = await db.select().from(schema.plans).where(eq(schema.plans.publicId, id));
  const isOwner = plan !== undefined && plan.userId === actor?.userId;
  if (!plan || (!isOwner && !plan.sharedAt)) throw new AppError('NOT_FOUND', 'errors.notFound');
  const [places, trip] = await Promise.all([
    placesByIds(db, locale, plan.placeIds),
    plan.eventId ? getTripCard(db, locale, plan.eventId) : null,
  ]);
  return {
    id: plan.publicId,
    isOwner,
    shared: plan.sharedAt !== null,
    // Read again: an answer the code no longer knows is left out.
    answers: readPlannerAnswers({ ...plan.answers }),
    trip,
    stops: withDistances(places, trip?.point ?? null),
  };
}

/** The member's plans, the latest first. */
export async function listPlans(db: Executor, actor: Actor) {
  const rows = await db
    .select()
    .from(schema.plans)
    .where(eq(schema.plans.userId, actor.userId))
    .orderBy(desc(schema.plans.createdAt))
    .limit(MAX_PLANS);
  return rows.map((plan) => ({
    id: plan.publicId,
    answers: readPlannerAnswers({ ...plan.answers }),
    shared: plan.sharedAt !== null,
    createdAt: plan.createdAt,
  }));
}

const ownPlan = (actor: Actor, id: string) =>
  and(eq(schema.plans.publicId, id), eq(schema.plans.userId, actor.userId));

export async function sharePlan(db: Executor, actor: Actor, id: string) {
  const changed = await db
    .update(schema.plans)
    .set({ sharedAt: new Date() })
    .where(ownPlan(actor, id))
    .returning({ id: schema.plans.id });
  if (changed.length === 0) throw new AppError('NOT_FOUND', 'errors.notFound');
}

/** Its link stops working for everyone. */
export async function deletePlan(db: Executor, actor: Actor, id: string) {
  await db.delete(schema.plans).where(ownPlan(actor, id));
}

/** REC-06: "I would like this trip", once per member and search. */
export async function wantTrip(
  db: Executor,
  actor: Actor,
  answers: PlannerAnswers,
  locale: Locale,
) {
  if (!answers.intent) throw new AppError('BAD_REQUEST', 'errors.notFound');
  await db
    .insert(schema.demandAlerts)
    .values({
      userId: actor.userId,
      answers: await keptAnswers(db, locale, { ...answers, refine: [], skipped: [] }),
    })
    .onConflictDoNothing();
}
