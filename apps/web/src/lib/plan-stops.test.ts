import { describe, expect, it } from 'vitest';

import { stopMoment, stopsToSave, suggestedStart } from './plan-stops';

// Wednesday 6 January 2027, 13:20 in Tunis.
const wednesday = new Date('2027-01-06T12:20:00Z');

describe('the date suggested for an invitation (J10)', () => {
  it('follows the answer given to the Planner', () => {
    expect(suggestedStart('tomorrow', {}, wednesday)).toBe('2027-01-07T09:00');
    expect(suggestedStart('weekend', {}, wednesday)).toBe('2027-01-09T09:00');
    expect(suggestedStart('2027-02-01', { evening: true }, wednesday)).toBe('2027-02-01T20:00');
    expect(suggestedStart(undefined, {}, wednesday)).toBe('2027-01-09T09:00');
  });

  it('is never in the past', () => {
    expect(suggestedStart('today', {}, wednesday)).toBe('2027-01-06T15:00');
    expect(suggestedStart('today', { evening: true }, wednesday)).toBe('2027-01-06T20:00');
    const saturday = new Date('2027-01-09T14:00:00Z');
    expect(suggestedStart('weekend', {}, saturday)).toBe('2027-01-10T09:00');
    expect(suggestedStart(undefined, {}, saturday)).toBe('2027-01-16T09:00');
    const sunday = new Date('2027-01-10T14:00:00Z');
    expect(suggestedStart('weekend', {}, sunday)).toBe('2027-01-10T16:00');
    expect(suggestedStart(undefined, {}, sunday)).toBe('2027-01-16T09:00');
  });
});

describe('the time of a stop', () => {
  const start = new Date('2027-01-09T19:00:00Z'); // 20:00 in Tunis
  it('is the day of the event, or the next day after midnight', () => {
    expect(stopMoment('21:30', start)).toEqual(new Date('2027-01-09T20:30:00Z'));
    expect(stopMoment('01:00', start)).toEqual(new Date('2027-01-10T00:00:00Z'));
    expect(stopMoment('', start)).toBeNull();
  });

  it('is optional, unlike the title', () => {
    const stop = { key: 'a', placeId: null, time: '' };
    expect(
      stopsToSave(
        [
          { ...stop, title: ' Café ' },
          { ...stop, title: ' ' },
        ],
        start,
      ),
    ).toEqual([{ title: 'Café', placeId: null, startsAt: null }]);
  });
});
