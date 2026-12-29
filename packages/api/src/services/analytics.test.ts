import { describe, expect, it, vi } from 'vitest';

import { readVisit, track } from './analytics';

describe('analytics (F-04)', () => {
  it('never breaks the action it describes', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const event = { name: 'event_created', by: { userId: 'u' }, eventId: 'e' } as const;
    expect(() => track({}, event)).not.toThrow();
    expect(() =>
      track(
        {
          track: () => {
            throw new Error('down');
          },
        },
        event,
      ),
    ).not.toThrow();
    log.mockRestore();
  });

  it('accepts only the random visit id of the web app', () => {
    const visit = '0b9e4c1a-7d2f-4a53-9c1e-5f0a6b7c8d9e';
    expect(readVisit(new Headers({ 'x-doulisha-visit': visit }))).toBe(visit);
    expect(readVisit(new Headers({ 'x-doulisha-visit': 'someone@example.tn' }))).toBeNull();
    expect(readVisit(new Headers())).toBeNull();
  });
});
