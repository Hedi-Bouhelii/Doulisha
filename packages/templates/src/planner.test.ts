import { describe, expect, it } from 'vitest';

import { templateDefinitions } from './definitions';
import { ACTIVITIES, levelForDifficulty, templateActivity } from './planner';

describe('Planner metadata (EVT-08)', () => {
  it('lists each activity once', () => {
    expect(new Set(ACTIVITIES).size).toBe(ACTIVITIES.length);
  });

  it('pre-fills activities for templates that exist', () => {
    const keys = templateDefinitions.map((t) => t.key);
    for (const key of Object.keys(templateActivity)) expect(keys).toContain(key);
  });

  it('reads a level from the difficulty of a hike', () => {
    expect([1, 2, 3, 4, 5].map(levelForDifficulty)).toEqual([
      'easy',
      'easy',
      'moderate',
      'challenging',
      'challenging',
    ]);
    expect(levelForDifficulty(undefined)).toBeNull();
  });
});
