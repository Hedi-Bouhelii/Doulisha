import { describe, expect, it } from 'vitest';

import {
  ACTIVITY_PLACES,
  activitiesForTheme,
  placesFor,
  suitsTheme,
  themeChoices,
} from './activity-places';
import { categories } from './categories';
import { templateDefinitions } from './definitions';
import { ACTIVITIES, templateActivity } from './planner';
import { anchorOf, PLANNER_INTENTS, readPlannerAnswers } from './planner-answers';

describe('event themes and their activities (EVT-08)', () => {
  it('gives every theme its own activities, each once', () => {
    for (const { slug } of categories) {
      const allowed = activitiesForTheme(slug);
      expect(allowed.length).toBeGreaterThan(0);
      expect(allowed.length).toBeLessThan(ACTIVITIES.length);
      expect(new Set(allowed).size).toBe(allowed.length);
      expect(themeChoices(slug).flatMap((group) => group.activities)).toHaveLength(allowed.length);
    }
  });

  it('keeps sport with sport', () => {
    expect(themeChoices('sports').map(({ intent }) => intent)).toEqual(['sport']);
    expect(suitsTheme('sports', 'cooking_class')).toBe(false);
    expect(suitsTheme('entertainment', 'hiking')).toBe(false);
    expect(suitsTheme('outdoor', 'hiking')).toBe(true);
  });

  it('never starts an event with an activity its theme refuses', () => {
    for (const { key, categorySlug } of templateDefinitions) {
      const activity = templateActivity[key];
      if (activity) expect(suitsTheme(categorySlug, activity)).toBe(true);
    }
  });

  it('leaves a theme added later open', () => {
    expect(activitiesForTheme('new-theme')).toEqual(ACTIVITIES);
  });
});

it('can search Google for every activity', () => {
  for (const activity of ACTIVITIES) {
    const { query, types } = ACTIVITY_PLACES[activity];
    expect(query).not.toBe('');
    expect(types.length).toBeLessThanOrEqual(50);
  }
});

describe('lists of Tripadvisor (ADR 0034)', () => {
  it('leaves out the activities it has no category for', () => {
    for (const activity of ['running', 'camping', 'guest_house', 'concert'] as const) {
      expect(ACTIVITY_PLACES[activity].tripadvisor).toBeUndefined();
    }
  });

  it('asks for beaches only when a beach is wanted', () => {
    const { tripadvisor } = placesFor(readPlannerAnswers({ activity: 'beach' }));
    expect(tripadvisor).toEqual([{ of: 'attraction', category: '57', type: '52' }]);
  });

  it('never costs more than three lists', () => {
    for (const intent of PLANNER_INTENTS) {
      const lists = placesFor(readPlannerAnswers({ intent })).tripadvisor ?? [];
      expect(lists.length).toBeLessThanOrEqual(3);
      expect(new Set(lists.map((list) => JSON.stringify(list))).size).toBe(lists.length);
    }
  });
});

it('reads a place of Tripadvisor by its number and kind, and nothing else', () => {
  expect(anchorOf('tripadvisor:restaurant-123')).toEqual({
    kind: 'tripadvisor',
    id: 'restaurant-123',
  });
  for (const id of ['123', 'hotel-123', 'restaurant-', 'restaurant-1/../2']) {
    expect(anchorOf(`tripadvisor:${id}`)).toBeNull();
  }
});
