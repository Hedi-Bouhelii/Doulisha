/** Fewer events than this do not fill a row: the section is hidden (F-07). */
export const MIN_SECTION = 3;

interface Card {
  id: string;
  startsAt: Date;
  placesTaken: number;
}

/**
 * What the home page shows (F-07): each event once. "Tonight" and "This
 * weekend" choose first, because they say more; "Trending" gets the rest, the
 * most booked first. When every section would be too short, the events there
 * are still shown, under "Trending".
 */
export function homeSections<T extends Card>(lists: { next: T[]; tonight: T[]; weekend: T[] }) {
  const used = new Set<string>();
  const take = (events: T[], limit: number) => {
    const fresh = events.filter((event) => !used.has(event.id)).slice(0, limit);
    if (fresh.length < MIN_SECTION) return [];
    fresh.forEach((event) => used.add(event.id));
    return fresh;
  };
  const tonight = take(lists.tonight, 4);
  const weekend = take(lists.weekend, 4);
  const popular = [...lists.next].sort(
    (a, b) => b.placesTaken - a.placesTaken || a.startsAt.getTime() - b.startsAt.getTime(),
  );
  const alone = tonight.length + weekend.length === 0;
  const trending = alone ? popular.slice(0, 8) : take(popular, 8);
  return { trending, tonight, weekend };
}
