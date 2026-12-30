import type { Activity, Level, PlannerAnswers } from '@doulisha/templates';
import { BUDGET_MILLIMES, wantedActivities } from '@doulisha/templates';

import { whenRange } from './dates';

/**
 * REC-04, REC-05: how the Planner chooses and orders. Pure functions: the same
 * answers and data always give the same list. Every reason shown on a card is
 * produced here from the fact that earned the points, never written by an AI.
 */

const DAY = 86_400_000;

export interface Point {
  lat: number;
  lng: number;
}

/** Straight-line distance in kilometres. */
export function distanceKm(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Dates asked for; without an answer, the next 30 days. */
export function plannerRange(when: PlannerAnswers['when'], now: Date): { from: Date; to: Date } {
  if (!when) return whenRange('month', now);
  if (when === 'today' || when === 'weekend') return whenRange(when, now);
  const start =
    when === 'tomorrow'
      ? whenRange('today', now).to.getTime()
      : Date.parse(`${when}T00:00:00+01:00`);
  return { from: new Date(Math.max(start, now.getTime())), to: new Date(start + DAY) };
}

/** A line of facts under a card; the site translates it. */
export type Reason =
  | { code: 'distance'; km: number }
  | { code: 'free' }
  | { code: 'withinBudget' }
  | { code: 'level'; level: Level }
  | { code: 'placesLeft'; count: number }
  | { code: 'verified' }
  | { code: 'rated'; average: number; count: number }
  | { code: 'famous' }
  | { code: 'family' }
  | { code: 'indoor' }
  | { code: 'scenic' };

export interface Rating {
  /** To one decimal. */
  average: number;
  count: number;
}

/** What the ranking needs to know of an event. */
export interface TripFacts {
  id: string;
  startsAt: Date;
  activity: string | null;
  level: Level | null;
  audience: string[];
  priceFromMillimes: number | null;
  placesLeft: number | null;
  verified: boolean;
  hasCover: boolean;
  /** What people say of the organizer's earlier trips (TRS-02). */
  rating: Rating | null;
  organizer: string;
  /** The town when the organizer hides the exact place until booking. */
  point: Point | null;
}

export interface PlaceFacts {
  id: string;
  name: string | null;
  kind: string;
  tags: Record<string, string>;
  status: string;
  point: Point;
}

export interface Ranked<T> {
  item: T;
  distanceKm: number | null;
  score: number;
  reasons: Reason[];
}

const SCENIC_KINDS = ['viewpoint', 'peak', 'beach', 'waterfall', 'nature_reserve'];
export const INDOOR_KINDS = [
  'museum',
  'gallery',
  'public_bath',
  'spa',
  'sports_centre',
  'gym',
  'bowling',
  'cinema',
  'theatre',
  'restaurant',
  'cafe',
];
const FAMILY_KINDS = [
  'park',
  'playground',
  'zoo',
  'aquarium',
  'theme_park',
  'water_park',
  'beach',
  'museum',
];
const SCENIC_ACTIVITIES = ['hiking', 'viewpoint', 'waterfall', 'beach', 'forest_walk'];
const INDOOR_ACTIVITIES = [
  'cooking_class',
  'brunch',
  'museum',
  'workshop',
  'wellness',
  'concert',
  'party',
  'show',
  'cinema',
  'bowling',
  'restaurant',
] as const;

/** 1 next door, about a third at 50 km. */
const nearness = (km: number) => Math.exp(-km / 50);
const roundKm = (km: number) =>
  km < 10 ? Math.max(0.1, Math.round(km * 10) / 10) : Math.round(km);

function distanceScore(km: number | null, answers: PlannerAnswers) {
  if (km === null) return 0;
  return nearness(km) * (answers.refine.includes('closer') ? 60 : 20);
}

/** Under this, an average says more about luck than about the organizer. */
export const ENOUGH_REVIEWS = 3;

/**
 * -15 to 9 points. A few reviews weigh little: as if five people had already
 * given 3.5, so one unhappy or one friendly review does not decide.
 */
export function ratingScore({ average, count }: Rating) {
  return ((3.5 * 5 + average * count) / (5 + count) - 3.5) * 6;
}

/** Card lines stay short: the three reasons that say most, in this order. */
const best = (reasons: Reason[]) => reasons.slice(0, 3);

export function rankTrip(
  trip: TripFacts,
  answers: PlannerAnswers,
  center: Point | null,
  now: Date,
): Ranked<TripFacts> {
  const km = center && trip.point ? distanceKm(center, trip.point) : null;
  const refine = new Set(answers.refine);
  const price = trip.priceFromMillimes ?? 0;
  const reasons: Reason[] = [];
  let score = distanceScore(km, answers);
  if (km !== null) reasons.push({ code: 'distance', km: roundKm(km) });
  if (answers.activity && trip.activity === answers.activity) score += 30;
  else if (wantedActivities(answers).includes(trip.activity as Activity)) score += 18;

  const cheaper = refine.has('cheaper') ? 40 : 8;
  if (price === 0) {
    score += cheaper;
    reasons.push({ code: 'free' });
  } else {
    score += cheaper * Math.max(0, 1 - price / 150_000) * 0.7;
    if (answers.budget) reasons.push({ code: 'withinBudget' });
  }

  const level = refine.has('easier') ? 'easy' : answers.level;
  if (level && trip.level) {
    const apart = Math.abs(LEVEL_ORDER[level] - LEVEL_ORDER[trip.level]);
    score += [12, 0, -12][apart]! * (refine.has('easier') ? 3 : 1);
    if (apart === 0) reasons.push({ code: 'level', level: trip.level });
  }
  const family = trip.audience.some((who) => who === 'family' || who === 'kids');
  if (answers.who && trip.audience.includes(answers.who)) score += 8;
  if (family && (refine.has('family') || answers.who === 'family' || answers.who === 'kids')) {
    score += refine.has('family') ? 30 : 0;
    reasons.push({ code: 'family' });
  }
  if (refine.has('scenic') && SCENIC_ACTIVITIES.includes(trip.activity ?? '')) score += 30;
  if (refine.has('indoor') && isIndoor(trip.activity)) {
    score += 30;
    reasons.push({ code: 'indoor' });
  }

  // Quality: someone we know, a real photo; then sooner rather than later.
  if (trip.verified) {
    score += 10;
    reasons.push({ code: 'verified' });
  }
  if (trip.rating) {
    score += ratingScore(trip.rating);
    const { average, count } = trip.rating;
    if (count >= ENOUGH_REVIEWS && average >= 4) reasons.push({ code: 'rated', average, count });
  }
  if (trip.hasCover) score += 4;
  score += 6 * Math.max(0, 1 - (trip.startsAt.getTime() - now.getTime()) / (30 * DAY));
  if (trip.placesLeft !== null) {
    if (trip.placesLeft <= 10) reasons.push({ code: 'placesLeft', count: trip.placesLeft });
    if (trip.placesLeft >= 3) score += 3;
  }
  return { item: trip, distanceKm: km, score, reasons: best(reasons) };
}

const LEVEL_ORDER: Record<Level, number> = { easy: 0, moderate: 1, challenging: 2 };
const isIndoor = (activity: string | null) =>
  (INDOOR_ACTIVITIES as readonly string[]).includes(activity ?? '');

export function rankPlace(
  place: PlaceFacts,
  answers: PlannerAnswers,
  center: Point | null,
): Ranked<PlaceFacts> {
  const km = center ? distanceKm(center, place.point) : null;
  const refine = new Set(answers.refine);
  const reasons: Reason[] = [];
  let score = distanceScore(km, answers);
  if (km !== null) reasons.push({ code: 'distance', km: roundKm(km) });
  if (place.tags.fee === 'no') {
    score += refine.has('cheaper') ? 40 : 4;
    reasons.push({ code: 'free' });
  }
  // Written about on Wikipedia: known well beyond its town.
  if (place.tags.wikidata || place.tags.wikipedia) {
    score += 14;
    reasons.push({ code: 'famous' });
  }
  if (place.status === 'verified') {
    score += 15;
    reasons.push({ code: 'verified' });
  }
  if (place.name) score += 10;
  if (place.tags.website || place.tags.opening_hours) score += 3;
  if (refine.has('scenic') && SCENIC_KINDS.includes(place.kind)) {
    score += 30;
    if (place.kind !== 'viewpoint') reasons.push({ code: 'scenic' });
  }
  if (refine.has('indoor') && INDOOR_KINDS.includes(place.kind)) {
    score += 60;
    reasons.push({ code: 'indoor' });
  }
  const withChildren = answers.who === 'family' || answers.who === 'kids';
  if ((refine.has('family') || withChildren) && FAMILY_KINDS.includes(place.kind)) {
    score += refine.has('family') ? 30 : 6;
    reasons.push({ code: 'family' });
  }
  return { item: place, distanceKm: km, score, reasons: best(reasons) };
}

/**
 * The best first, then the best that looks different: each one already chosen
 * of the same group costs points, so a list never shows five similar items.
 * Equal scores are settled by id, to always give the same list.
 */
export function pickDiverse<T extends { id: string }>(
  ranked: Ranked<T>[],
  groupOf: (item: T) => string,
  limit: number,
): Ranked<T>[] {
  const left = [...ranked];
  const seen = new Map<string, number>();
  const picked: Ranked<T>[] = [];
  const value = (r: Ranked<T>) => r.score - 8 * (seen.get(groupOf(r.item)) ?? 0);
  while (picked.length < limit && left.length > 0) {
    let next = 0;
    for (let i = 1; i < left.length; i++) {
      const gain = value(left[i]!) - value(left[next]!);
      if (gain > 0 || (gain === 0 && left[i]!.item.id < left[next]!.item.id)) next = i;
    }
    const [chosen] = left.splice(next, 1);
    const group = groupOf(chosen!.item);
    seen.set(group, (seen.get(group) ?? 0) + 1);
    picked.push(chosen!);
  }
  return picked;
}

/** What had to be relaxed to find something, said on the page. */
export type Widened = 'distance' | 'dates' | 'activity';

/**
 * Trips for these answers. When none fits, the search opens step by step:
 * further away, then later, then anything close to the same wish (R4). A
 * budget or a full trip is never relaxed.
 */
export function findTrips(
  trips: TripFacts[],
  answers: PlannerAnswers,
  center: Point | null,
  now: Date,
  limit: number,
): { trips: Ranked<TripFacts>[]; widened: Widened | null } {
  const range = plannerRange(answers.when, now);
  const wanted = wantedActivities(answers);
  const intent = wantedActivities({ ...answers, activity: undefined });
  const radius = center ? (answers.radiusKm ?? 50) : null;
  const affordable = trips.filter(
    (trip) =>
      trip.startsAt > now &&
      trip.placesLeft !== 0 &&
      (!answers.budget || (trip.priceFromMillimes ?? 0) <= BUDGET_MILLIMES[answers.budget]) &&
      (!answers.refine.includes('indoor') || isIndoor(trip.activity)),
  );
  const matches = (activities: Activity[]) => (trip: TripFacts) =>
    activities.length === 0 || activities.includes(trip.activity as Activity);
  const inTime = (trip: TripFacts) => trip.startsAt >= range.from && trip.startsAt < range.to;
  const near = (km: number | null) => (trip: TripFacts) =>
    km === null || (trip.point !== null && distanceKm(center!, trip.point) <= km);

  const steps: [Widened | null, TripFacts[]][] = [
    [null, affordable.filter((t) => matches(wanted)(t) && inTime(t) && near(radius)(t))],
    ['distance', affordable.filter((t) => matches(wanted)(t) && inTime(t))],
    ['dates', affordable.filter((t) => matches(wanted)(t))],
    ['activity', affordable.filter(matches(intent))],
  ];
  const [widened, found] = steps.find(([, list]) => list.length > 0) ?? [null, []];
  const ranked = found.map((trip) => rankTrip(trip, answers, center, now));
  return { trips: pickDiverse(ranked, (trip) => trip.organizer, limit), widened };
}

/** Places for these answers; the nearest ones when none is within the radius. */
export function findPlaces(
  places: PlaceFacts[],
  answers: PlannerAnswers,
  center: Point | null,
  limit: number,
): { places: Ranked<PlaceFacts>[]; widened: Widened | null } {
  // "Free" leaves out only what is known to charge: the others say nothing about it.
  const possible = places.filter((p) => answers.budget !== 'free' || p.tags.fee !== 'yes');
  const ranked = possible.map((place) => rankPlace(place, answers, center));
  const radius = center ? (answers.radiusKm ?? 50) : null;
  const near = ranked.filter((r) => radius === null || (r.distanceKm ?? 0) <= radius);
  const pool = near.length > 0 ? near : ranked;
  return {
    places: pickDiverse(pool, (place) => place.kind, limit),
    widened: near.length === 0 && pool.length > 0 ? 'distance' : null,
  };
}

/** Good next to something else, in the order of a day: see, eat, then the view. */
const PLAN_ROLES = [
  ['archaeological_site', 'museum', 'historic_site', 'attraction', 'waterfall', 'zoo'],
  ['picnic_site', 'park', 'beach'],
  ['viewpoint', 'peak'],
] as const;
export const PLAN_KINDS: string[] = PLAN_ROLES.flat();
/** What may follow a place of this kind: never the same sort of thing again. */
export const planKindsAfter = (kind: string | null): string[] =>
  PLAN_ROLES.filter((role) => !kind || !(role as readonly string[]).includes(kind)).flat();

/**
 * A ready plan: the first choice, then up to two different things close to
 * it. No time is proposed, because none of them comes from the data.
 */
export function planStops(
  first: { id: string; kind: string | null; point: Point },
  nearby: PlaceFacts[],
): PlaceFacts[] {
  const stops: PlaceFacts[] = [];
  for (const role of PLAN_ROLES) {
    if (stops.length === 2) break;
    if (first.kind && (role as readonly string[]).includes(first.kind)) continue;
    const [closest] = nearby
      .filter((p) => p.name && p.id !== first.id && (role as readonly string[]).includes(p.kind))
      .map((p) => ({ p, km: distanceKm(first.point, p.point) }))
      .filter(({ km }) => km <= PLAN_RADIUS_KM)
      .sort((a, b) => a.km - b.km || a.p.id.localeCompare(b.p.id));
    if (closest) stops.push(closest.p);
  }
  return stops;
}
export const PLAN_RADIUS_KM = 12;
