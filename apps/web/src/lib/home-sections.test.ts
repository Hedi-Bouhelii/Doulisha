import { describe, expect, it } from 'vitest';

import { homeSections } from './home-sections';

const event = (id: number, placesTaken = 0) => ({
  id: String(id),
  startsAt: new Date(Date.UTC(2027, 0, id)),
  placesTaken,
});
const ids = (events: { id: string }[]) => events.map((e) => e.id).join();

describe('home sections (F-07)', () => {
  it('never shows an event twice', () => {
    const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => event(i));
    const home = homeSections({ next: all, tonight: all.slice(0, 3), weekend: all.slice(0, 7) });
    expect(ids(home.tonight)).toBe('1,2,3');
    expect(ids(home.weekend)).toBe('4,5,6,7');
    expect(ids(home.trending)).toBe('8,9,10');
  });

  it('hides short sections and gives their events to "Trending"', () => {
    const all = [1, 2, 3, 4].map((i) => event(i));
    const home = homeSections({ next: all, tonight: all.slice(0, 2), weekend: [] });
    expect(home.tonight).toEqual([]);
    expect(ids(home.trending)).toBe('1,2,3,4');
  });

  it('puts the most booked first', () => {
    const next = [event(1), event(2, 9), event(3, 4), event(4)];
    expect(ids(homeSections({ next, tonight: [], weekend: [] }).trending)).toBe('2,3,1,4');
  });

  it('puts featured trips before the most booked, even far ahead', () => {
    const next = [event(1), event(2, 9), event(3, 4)];
    const home = homeSections({
      featured: [event(3, 4), event(30)],
      next,
      tonight: [],
      weekend: [],
    });
    expect(ids(home.trending)).toBe('3,30,2,1');
  });

  it('still shows one or two events when there is nothing else', () => {
    expect(homeSections({ next: [event(1)], tonight: [], weekend: [] }).trending).toHaveLength(1);
    expect(homeSections({ next: [], tonight: [], weekend: [] }).trending).toEqual([]);
  });
});
