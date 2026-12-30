import { describe, expect, it } from 'vitest';

import { type PublishCheckInput, publishProblems } from './publish';

const now = new Date('2026-12-30T09:00:00Z');
const event: PublishCheckInput = {
  title: 'Rando à Zaghouan',
  startsAt: new Date('2027-01-10T07:00:00Z'),
  endsAt: null,
  city: 'Zaghouan',
  venueName: null,
  model: 'group_trip',
  registrationType: 'free_rsvp',
  organizerProfileId: null,
  capacity: null,
  minToConfirm: null,
  visibility: 'public',
  activity: 'hiking',
  theme: 'outdoor',
  details: {},
  tickets: [],
};
const problems = (patch: Partial<PublishCheckInput>) =>
  publishProblems({ ...event, ...patch }, { fields: [] }, now);

describe('publishProblems', () => {
  it('accepts a complete free event', () => {
    expect(problems({})).toEqual([]);
  });

  it('needs an activity on listed events only (EVT-08)', () => {
    expect(problems({ activity: null })).toEqual(['activity']);
    expect(problems({ activity: null, visibility: 'unlisted' })).toEqual([]);
  });

  it('refuses a past date and paid events without a price or an organizer', () => {
    expect(problems({ startsAt: now })).toEqual(['startsAt']);
    expect(problems({ registrationType: 'paid' })).toEqual(['tickets', 'organizer']);
  });
});
