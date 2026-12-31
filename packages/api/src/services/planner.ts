import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { cityPosition, nearestCity, type Locale } from '@doulisha/i18n';
import {
  anchorArea,
  anchorOf,
  GOOGLE_ID,
  HERE,
  placeKinds,
  plannerQuestionSchema,
  questionBank,
  readPlannerAnswers,
  wantedActivities,
  TRIPADVISOR_ID,
  type AnchorKind,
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
  planKindsAfter,
  plannerRange,
  planStops,
  type PlaceFacts,
  type Point,
  type Reason,
  type Widened,
} from '../domain/planner-rank';
import type { ServiceDeps } from '../deps';
import type { Actor } from '../permissions';
import { AppError } from '../errors';
import { fromGoogle, fromTripadvisor, type DiscoveredPlace } from './discovery';
import { getTripCard, listPlannerTrips, type EventCardDto } from './events';
import { askGoogle } from './google-calls';
import { invitationToken } from './invitations';
import { placesByIds, proposablePlace, toPlannerPlace, type PlannerPlace } from './places';
import { readTripadvisorPlace } from './tripadvisor';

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
  /** The place chosen on the map, when Google Maps or Tripadvisor knows it and not our catalog. */
  chosen: Omit<DiscoveredPlace, 'readyPlan'> | null;
  /** One combination to start from: the first choice, then things close to it. */
  plan: {
    trip: { id: string; title: string; slug: string } | null;
    stops: PlanStop[];
  } | null;
}

type PlaceRow = typeof schema.places.$inferSelect;

/** Where a place that is not ours is read again. */
type Outside = Pick<ServiceDeps, 'google' | 'tripadvisor'>;

export async function readPlaces(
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
export const roughly = ({ lat, lng }: Point): Point => ({
  lat: Math.round(lat * 100) / 100,
  lng: Math.round(lng * 100) / 100,
});

export const placeFacts = (row: PlaceRow): PlaceFacts => ({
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
  deps: Outside,
  locale: Locale,
  input: { answers: PlannerAnswers; position?: Point | undefined },
  now = new Date(),
): Promise<PlannerResults> {
  const { answers } = input;
  const anchor = await findAnchor(db, deps, locale, answers.area);
  const center =
    answers.area === HERE
      ? (input.position ?? null)
      : (anchor?.point ??
        (anchorOf(answers.area)?.kind === 'tripadvisor'
          ? lookedAround()
          : answers.area
            ? cityPosition(answers.area)
            : null));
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

  /** Tripadvisor does not know where all its places are: the town being looked at then does. */
  function lookedAround(): Point | null {
    if (answers.near === HERE) return input.position ?? null;
    return answers.near ? cityPosition(answers.near) : null;
  }

  /** Its card stands beside the stops, which are all of our catalog. */
  const outside = anchor?.place !== undefined;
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
    chosen: anchor?.place ?? null,
    plan,
  };

  async function readyPlan(): Promise<PlannerResults['plan']> {
    // A trip that needed no widening leads the plan; else the first named place.
    const trip = found.widened === null ? found.trips.find(({ item }) => item.point) : undefined;
    const place = around.places.find(({ item }) => item.name)?.item;
    const start = anchor && (anchor.point ?? center);
    if (anchor && !start) return null;
    const first = anchor
      ? { id: anchor.id, kind: anchor.placeKind, point: start! }
      : trip
        ? { id: trip.item.id, kind: null, point: trip.item.point! }
        : place && { id: place.id, kind: place.kind, point: place.point };
    if (!first) return null;
    const nearby = await readPlaces(db, PLAN_KINDS, first.point, {
      withinKm: PLAN_RADIUS_KM,
      limit: PLACE_CANDIDATES,
    });
    const byId = new Map(nearby.map((row) => [row.id, row]));
    // The same place may be in our catalog too: it is not a stop after itself.
    const others = nearby.filter(
      (row) => !outside || distanceKm(first.point, row.location) > SAME_PLACE_KM,
    );
    const next = planStops(first, others.map(placeFacts)).map((stop) => byId.get(stop.id)!);
    if (next.length === 0) return null;
    // The plan opens with what the visitor started from, else with the trip.
    const card =
      anchor?.kind === 'trip'
        ? (await getTripCard(db, locale, anchor.id))?.event
        : anchor
          ? undefined
          : trip && cards.get(trip.item.id);
    const stops = next.map((row) => toPlannerPlace(row, locale));
    if (!card && !outside) {
      const own = rows.get(first.id);
      const [opening] = own
        ? [toPlannerPlace(own, locale)]
        : await placesByIds(db, locale, [first.id]);
      if (opening) stops.unshift(opening);
    }
    return {
      trip: card ? { id: card.id, title: card.title, slug: card.slug } : null,
      // No distance from a place whose position nobody knows.
      stops: withDistances(stops, outside ? anchor.point : card ? first.point : null),
    };
  }
}

/** Beside the questions: the trips that fit so far, by day. Only real, open ones. */
export async function plannerOutlook(
  db: Executor,
  locale: Locale,
  answers: PlannerAnswers,
  now = new Date(),
) {
  const rows = await listPlannerTrips(db, locale, { activities: wantedActivities(answers) }, now);
  const open = rows.filter(({ facts }) => facts.startsAt > now && facts.placesLeft !== 0);
  const during = (when: PlannerAnswers['when']) => {
    const { from, to } = plannerRange(when, now);
    return open.filter(({ facts }) => facts.startsAt >= from && facts.startsAt < to);
  };
  const next = answers.when ? during(answers.when) : open;
  return {
    today: during('today').length,
    tomorrow: during('tomorrow').length,
    weekend: during('weekend').length,
    /** For the day already chosen, else for any. */
    trips: next.length,
    next: next.slice(0, 2).map(({ card }) => ({
      id: card.id,
      title: card.title,
      startsAt: card.startsAt,
      city: card.city,
    })),
  };
}

/** Two positions this close are one place, described by two sources. */
const SAME_PLACE_KM = 0.15;

/**
 * Which of these places a plan can start from: something else to see, eat at
 * or look at nearby, as `planStops` would choose it. One query for a list.
 */
export async function withReadyPlan(
  db: Executor,
  places: { ref: string; kind: string | null; point: Point }[],
): Promise<Set<string>> {
  if (places.length === 0) return new Set();
  const p = schema.places;
  const starts = sql.join(
    places.map(({ kind, point }, i) => {
      const kinds = planKindsAfter(kind);
      const list = sql.join(
        kinds.map((each) => sql`${each}`),
        sql`, `,
      );
      return sql`(${i}::int, ST_SetSRID(ST_MakePoint(${point.lng}::float8, ${point.lat}::float8), 4326)::geography, array[${list}]::text[])`;
    }),
    sql`, `,
  );
  const rows = await db
    .select({ i: sql<number>`v.i` })
    .from(sql`(values ${starts}) as v(i, here, kinds)`)
    .where(
      sql`exists (
        select 1 from ${p}
        where ${proposablePlace()} and ${p.name} is not null and ${p.kind} = any(v.kinds)
          and ST_DWithin(${p.location}, v.here, ${PLAN_RADIUS_KM * 1000})
          and not ST_DWithin(${p.location}, v.here, ${SAME_PLACE_KM * 1000})
      )`,
    );
  return new Set(rows.map(({ i }) => places[Number(i)]!.ref));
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
  deps: Outside,
  locale: Locale,
  answers: PlannerAnswers,
): Promise<PlannerAnswers> {
  const { near, ...own } = answers;
  const anchor = anchorOf(own.area);
  if (own.area !== HERE && !anchor) return own;
  const { area: _area, radiusKm, ...rest } = own;
  // The town it was found in is known: no need to spend a request on it.
  if (anchor?.kind === 'tripadvisor') {
    return near && near !== HERE ? { ...rest, area: near, radiusKm } : rest;
  }
  const point = anchor && (await findAnchor(db, deps, locale, answers.area))?.point;
  return point ? { ...rest, area: nearestCity(point), radiusKm } : rest;
}

export interface Anchor {
  kind: AnchorKind;
  id: string;
  /** Null for a place without a name: show its kind. */
  name: string | null;
  placeKind: string | null;
  /** Null for some places of Tripadvisor. */
  point: Point | null;
  /** For a place of Google Maps or Tripadvisor, all that its card shows. */
  place?: Omit<DiscoveredPlace, 'readyPlan'>;
}

/** What "plan around this" points at, when anyone may see it. */
export async function findAnchor(
  db: Executor,
  deps: Outside,
  locale: Locale,
  area: string | undefined,
): Promise<Anchor | null> {
  const anchor = anchorOf(area);
  if (!anchor) return null;
  if (anchor.kind === 'google') {
    const place = await askGoogle(db, deps.google, 'details', async (maps) => {
      const found = await maps.details(anchor.id, locale);
      return found && fromGoogle(maps, found, null);
    });
    return place && { ...anchor, name: place.name, placeKind: null, point: place.point, place };
  }
  if (anchor.kind === 'tripadvisor') {
    const found = await readTripadvisorPlace(db, deps.tripadvisor, locale, anchor.id);
    if (!found) return null;
    const place = fromTripadvisor(found, null);
    return { ...anchor, name: place.name, placeKind: null, point: place.point, place };
  }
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
  deps: Outside,
  actor: Actor,
  input: {
    answers: PlannerAnswers;
    placeIds: string[];
    googlePlaceId?: string | null | undefined;
    tripadvisorPlaceId?: string | null | undefined;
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
  const googlePlaceId = GOOGLE_ID.test(input.googlePlaceId ?? '') ? input.googlePlaceId! : null;
  const tripadvisorPlaceId = TRIPADVISOR_ID.test(input.tripadvisorPlaceId ?? '')
    ? input.tripadvisorPlaceId!
    : null;
  if (places.length === 0 && !trip && !googlePlaceId && !tripadvisorPlaceId)
    throw new AppError('BAD_REQUEST', 'errors.notFound');
  if (saved >= MAX_PLANS) throw new AppError('TOO_MANY_REQUESTS', 'errors.tooManyPlans');
  const [plan] = await db
    .insert(schema.plans)
    .values({
      publicId: invitationToken(),
      userId: actor.userId,
      answers: await keptAnswers(db, deps, locale, input.answers),
      placeIds: places.map((place) => place.id),
      googlePlaceId,
      tripadvisorPlaceId,
      eventId: trip?.event.id ?? null,
      sharedAt: input.share ? new Date() : null,
    })
    .returning({ publicId: schema.plans.publicId });
  return { id: plan!.publicId };
}

/** A plan by its link, read from today's data. Only its owner opens it until it is shared. */
export async function getPlan(
  db: Executor,
  deps: Outside,
  locale: Locale,
  actor: Actor | null,
  id: string,
) {
  const [plan] = await db.select().from(schema.plans).where(eq(schema.plans.publicId, id));
  const isOwner = plan !== undefined && plan.userId === actor?.userId;
  if (!plan || (!isOwner && !plan.sharedAt)) throw new AppError('NOT_FOUND', 'errors.notFound');
  const [places, trip, start] = await Promise.all([
    placesByIds(db, locale, plan.placeIds),
    plan.eventId ? getTripCard(db, locale, plan.eventId) : null,
    plan.googlePlaceId
      ? findAnchor(db, deps, locale, anchorArea('google', plan.googlePlaceId))
      : plan.tripadvisorPlaceId
        ? findAnchor(db, deps, locale, anchorArea('tripadvisor', plan.tripadvisorPlaceId))
        : null,
  ]);
  return {
    id: plan.publicId,
    isOwner,
    shared: plan.sharedAt !== null,
    // Read again: an answer the code no longer knows is left out.
    answers: readPlannerAnswers({ ...plan.answers }),
    trip,
    /** Read from Google Maps or Tripadvisor again; null when it does not answer. */
    start: start?.place ?? null,
    googlePlaceId: plan.googlePlaceId,
    stops: withDistances(places, trip?.point ?? start?.point ?? null),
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
  deps: Outside,
  actor: Actor,
  answers: PlannerAnswers,
  locale: Locale,
) {
  if (!answers.intent) throw new AppError('BAD_REQUEST', 'errors.notFound');
  await db
    .insert(schema.demandAlerts)
    .values({
      userId: actor.userId,
      answers: await keptAnswers(db, deps, locale, { ...answers, refine: [], skipped: [] }),
    })
    .onConflictDoNothing();
}
