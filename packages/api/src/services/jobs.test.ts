import { describe, expect, it } from 'vitest';

import { tomorrowInTunis } from './jobs';

describe('tomorrow in Tunisia', () => {
  it('runs from midnight to midnight, Tunis time', () => {
    const { from, to } = tomorrowInTunis(new Date('2027-03-05T07:00:00Z'));
    expect(from.toISOString()).toBe('2027-03-05T23:00:00.000Z');
    expect(to.toISOString()).toBe('2027-03-06T23:00:00.000Z');
  });

  it('is already the next day there just before midnight UTC', () => {
    const { from } = tomorrowInTunis(new Date('2027-03-05T23:30:00Z'));
    expect(from.toISOString()).toBe('2027-03-06T23:00:00.000Z');
  });
});
