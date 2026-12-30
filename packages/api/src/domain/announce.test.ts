import { describe, expect, it } from 'vitest';

import { pendingAnnouncement } from './announce';

const event = {
  startsAt: new Date('2027-03-06T07:00:00Z'),
  venueName: 'Parking',
  address: null,
  city: 'Zaghouan',
  status: 'published' as const,
  placesTaken: 3,
  announced: null,
};
const told = {
  startsAt: '2027-03-06T07:00:00.000Z',
  venueName: 'Parking',
  address: null,
  city: 'Zaghouan',
};

describe('changes participants must hear about (F-05)', () => {
  it('remembers what they were told when the date or place changes', () => {
    expect(pendingAnnouncement(event, { ...event, city: 'Hammamet' })).toEqual(told);
    const twice = { ...event, city: 'Hammamet', announced: told };
    expect(pendingAnnouncement(twice, { ...twice, city: 'Nabeul' })).toEqual(told);
  });

  it('forgets a change that was undone, and ignores what does not matter', () => {
    const changed = { ...event, city: 'Hammamet', announced: told };
    expect(pendingAnnouncement(changed, { ...changed, city: 'Zaghouan' })).toBeNull();
    expect(pendingAnnouncement(event, event)).toBeNull();
    expect(pendingAnnouncement(event, { ...event, address: '' })).toBeNull();
  });

  it('has nobody to tell about a draft or an event without bookings', () => {
    const next = { ...event, city: 'Hammamet' };
    expect(pendingAnnouncement({ ...event, status: 'draft' }, next)).toBeUndefined();
    expect(pendingAnnouncement({ ...event, placesTaken: 0 }, next)).toBeNull();
  });
});
