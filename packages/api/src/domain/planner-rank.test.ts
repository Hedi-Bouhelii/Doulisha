import { readPlannerAnswers, type PlannerAnswers } from '@doulisha/templates';
import { describe, expect, it } from 'vitest';

import {
  distanceKm,
  findPlaces,
  findTrips,
  pickDiverse,
  plannerRange,
  planStops,
  rankPlace,
  rankTrip,
  ratingScore,
  type PlaceFacts,
  type TripFacts,
} from './planner-rank';

const TUNIS = { lat: 36.8, lng: 10.186 };
const ZAGHOUAN = { lat: 36.399, lng: 10.145 };
const TOZEUR = { lat: 33.924, lng: 8.137 };
// A Wednesday at noon in Tunis.
const now = new Date('2027-01-06T11:00:00Z');
const inDays = (n: number) => new Date(now.getTime() + n * 86_400_000);
const answers = (input: Partial<PlannerAnswers>) => readPlannerAnswers(input);

let n = 0;
const trip = (values: Partial<TripFacts> = {}): TripFacts => ({
  id: `trip-${String(++n).padStart(3, '0')}`,
  startsAt: inDays(3),
  activity: 'hiking',
  level: 'moderate',
  audience: [],
  priceFromMillimes: 40_000,
  placesLeft: 12,
  verified: false,
  hasCover: true,
  rating: null,
  organizer: `organizer-${n}`,
  point: ZAGHOUAN,
  ...values,
});
const place = (values: Partial<PlaceFacts> = {}): PlaceFacts => ({
  id: `place-${String(++n).padStart(3, '0')}`,
  name: 'Un lieu',
  kind: 'peak',
  tags: {},
  status: 'imported',
  point: ZAGHOUAN,
  ...values,
});
const hiking = { intent: 'nature', activity: 'hiking' } as const;
const ids = (list: { item: { id: string } }[]) => list.map(({ item }) => item.id);

describe('dates in Tunisia', () => {
  it('cover the day asked for, and never the past', () => {
    expect(plannerRange('tomorrow', now)).toEqual({
      from: new Date('2027-01-06T23:00:00Z'),
      to: new Date('2027-01-07T23:00:00Z'),
    });
    expect(plannerRange('2027-01-09', now).from).toEqual(new Date('2027-01-08T23:00:00Z'));
    expect(plannerRange('2027-01-06', now).from).toEqual(now);
    expect(plannerRange('today', now).from).toEqual(now);
  });
});

describe('trips to join (REC-04)', () => {
  it('fit the wish, the dates, the area and the budget', () => {
    const good = trip();
    const list = [
      good,
      trip({ activity: 'beach' }),
      trip({ startsAt: inDays(12) }),
      trip({ point: TOZEUR }),
      trip({ priceFromMillimes: 200_000 }),
      trip({ placesLeft: 0 }),
    ];
    const asked = answers({ ...hiking, when: 'weekend', budget: 'under100' });
    const found = findTrips(list, asked, TUNIS, now, 6);
    expect(ids(found.trips)).toEqual([good.id]);
    expect(found.widened).toBeNull();
    expect(found.trips[0]!.reasons).toContainEqual({ code: 'distance', km: 45 });
    expect(found.trips[0]!.reasons).toContainEqual({ code: 'withinBudget' });
  });

  it('look further, then later, then close to the wish, and say so (R4)', () => {
    const asked = answers({ ...hiking, when: 'weekend' });
    const search = (list: TripFacts[]) => findTrips(list, asked, TUNIS, now, 6).widened;
    expect(search([trip({ point: TOZEUR }), trip({ startsAt: inDays(12) })])).toBe('distance');
    expect(search([trip({ startsAt: inDays(12) }), trip({ activity: 'camping' })])).toBe('dates');
    expect(search([trip({ activity: 'camping' })])).toBe('activity');
    expect(findTrips([], asked, TUNIS, now, 6)).toEqual({ trips: [], widened: null });
  });

  it('never widen a budget or offer a full trip', () => {
    const list = [
      trip({ priceFromMillimes: 40_000 }),
      trip({ priceFromMillimes: 0, placesLeft: 0 }),
    ];
    expect(findTrips(list, answers({ ...hiking, budget: 'free' }), null, now, 6).trips).toEqual([]);
  });

  it('do not guess the distance of a trip without a place', () => {
    const nowhere = trip({ point: null });
    expect(findTrips([nowhere], answers(hiking), TUNIS, now, 6)).toMatchObject({
      widened: 'distance',
      trips: [{ distanceKm: null }],
    });
  });
});

describe('refinements (REC-05)', () => {
  const first = (list: TripFacts[], refine: PlannerAnswers['refine']) =>
    ids(findTrips(list, answers({ ...hiking, refine }), TUNIS, now, 6).trips)[0];

  it('put the closest, easiest or cheapest first', () => {
    const near = trip({ point: { lat: 36.78, lng: 10.2 }, level: 'challenging', verified: false });
    const easy = trip({ level: 'easy' });
    const free = trip({ priceFromMillimes: 0, level: 'challenging' });
    const known = trip({ verified: true, activity: 'hiking' });
    const list = [near, easy, free, known];
    expect(first(list, ['closer'])).toBe(near.id);
    expect(first(list, ['easier'])).toBe(easy.id);
    expect(first(list, ['cheaper'])).toBe(free.id);
  });

  it('bring museums forward on a rainy day', () => {
    const list = [place({ tags: { wikidata: 'Q1' } }), place({ kind: 'museum' })];
    const { places } = findPlaces(list, answers({ ...hiking, refine: ['indoor'] }), null, 5);
    expect(places[0]).toMatchObject({ item: { kind: 'museum' }, reasons: [{ code: 'indoor' }] });
  });
});

describe('places to go', () => {
  it('claim only what the catalog says', () => {
    const plain = rankPlace(place(), answers({ ...hiking, budget: 'free' }), null);
    expect(plain.reasons).toEqual([]);
    const facts = rankPlace(
      place({ tags: { fee: 'no', wikipedia: 'fr:X' } }),
      answers(hiking),
      null,
    );
    expect(facts.reasons).toEqual([{ code: 'free' }, { code: 'famous' }]);
  });

  it('leave out what is known to charge when the budget is zero', () => {
    const list = [place({ tags: { fee: 'yes' } }), place()];
    const { places } = findPlaces(list, answers({ ...hiking, budget: 'free' }), null, 5);
    expect(places).toHaveLength(1);
  });

  it('show the nearest ones when none is in the area', () => {
    const found = findPlaces([place({ point: TOZEUR })], answers(hiking), TUNIS, 5);
    expect(found).toMatchObject({
      widened: 'distance',
      places: [{ distanceKm: expect.any(Number) }],
    });
  });
});

describe('diversity', () => {
  it('does not show five similar items when others are as good', () => {
    const ranked = [
      ...[50, 49, 48, 47].map((score) => ({ score, item: { id: `peak-${score}`, kind: 'peak' } })),
      { score: 45, item: { id: 'forest', kind: 'forest' } },
    ].map((r) => ({ ...r, distanceKm: null, reasons: [] }));
    const picked = pickDiverse(ranked, (item) => item.kind, 3);
    expect(picked.map((r) => r.item.id)).toEqual(['peak-50', 'forest', 'peak-49']);
  });

  it('always gives the same order for the same data', () => {
    const list = Array.from({ length: 8 }, () => place());
    const order = (from: PlaceFacts[]) => ids(findPlaces(from, answers(hiking), null, 5).places);
    expect(order([...list].reverse())).toEqual(order(list));
  });
});

describe('a ready plan', () => {
  it('adds different, named, close things, in the order of a day', () => {
    const near = (values: Partial<PlaceFacts>) =>
      place({ point: { lat: 36.41, lng: 10.15 }, ...values });
    const view = near({ kind: 'viewpoint' });
    const temple = near({ kind: 'archaeological_site' });
    const list = [
      view,
      temple,
      near({ kind: 'picnic_site', name: null }),
      place({ kind: 'park', point: TUNIS }),
    ];
    const first = { id: 'trip', kind: null, point: ZAGHOUAN };
    expect(planStops(first, list).map((p) => p.id)).toEqual([temple.id, view.id]);
    // A summit already gives the view.
    expect(planStops({ ...first, kind: 'peak' }, list).map((p) => p.id)).toEqual([temple.id]);
  });
});

it('measures distances', () => {
  expect(distanceKm(TUNIS, ZAGHOUAN)).toBeCloseTo(44.7, 0);
});

describe('reviews (TRS-02)', () => {
  it('weigh more as they are more, and are named once there are enough', () => {
    const gain = (average: number, count: number) => ratingScore({ average, count });
    expect(gain(5, 1)).toBeGreaterThan(0);
    expect(gain(5, 20)).toBeGreaterThan(gain(5, 2) * 2);
    expect(gain(1, 1)).toBeGreaterThan(-3);
    expect(gain(2, 20)).toBeLessThan(-5);
    const codes = (rating: TripFacts['rating']) =>
      rankTrip(trip({ rating }), answers(hiking), null, now).reasons.map(({ code }) => code);
    expect(codes({ average: 4.6, count: 12 })).toContain('rated');
    expect(codes({ average: 5, count: 1 })).not.toContain('rated');
    expect(codes({ average: 2.1, count: 12 })).not.toContain('rated');
  });
});
