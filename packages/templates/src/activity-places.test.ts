import { describe, expect, it } from 'vitest';

import { ACTIVITY_PLACES, activitiesForTheme, suitsTheme, themeChoices } from './activity-places';
import { categories } from './categories';
import { templateDefinitions } from './definitions';
import { ACTIVITIES, templateActivity } from './planner';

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
