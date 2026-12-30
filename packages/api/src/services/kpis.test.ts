import { describe, expect, it } from 'vitest';

import { lastMonths } from './kpis';

describe('months of the figures page (ADM-02)', () => {
  it('cross the year and follow the clock in Tunisia', () => {
    expect(lastMonths(new Date('2027-02-10T12:00:00Z'), 4)).toEqual([
      '2026-11',
      '2026-12',
      '2027-01',
      '2027-02',
    ]);
    // Half past midnight on 1 March in Tunis.
    expect(lastMonths(new Date('2027-02-28T23:30:00Z'), 2)).toEqual(['2027-02', '2027-03']);
  });
});
