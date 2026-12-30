import { fromTunisInput, toTunisInput } from '@doulisha/i18n';
import type { PlannerAnswers } from '@doulisha/templates';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** A stop while it is edited; `time` is HH:MM in Tunisia, or empty. */
export interface PlanStop {
  key: string;
  title: string;
  placeId: string | null;
  time: string;
}

/** Its moment: the event's day, or the next one for a time before the start. */
export function stopMoment(time: string, start: Date): Date | null {
  if (!/^\d{2}:\d{2}$/.test(time)) return null;
  const moment = fromTunisInput(`${toTunisInput(start).slice(0, 10)}T${time}`);
  if (!moment) return null;
  return moment < start ? new Date(moment.getTime() + DAY) : moment;
}

/** What the API saves; stops left without a title are dropped. */
export function stopsToSave(stops: PlanStop[], start: Date) {
  return stops
    .filter((stop) => stop.title.trim())
    .map(({ title, placeId, time }) => ({
      title: title.trim(),
      placeId,
      startsAt: stopMoment(time, start),
    }));
}

/**
 * A first date and time for the invitation, in Tunisia, from the Planner's
 * "when": an evening out starts at 20:00, the rest at 9:00, and today within
 * two hours. The host changes it in one tap.
 */
export function suggestedStart(
  when: PlannerAnswers['when'],
  { evening = false } = {},
  now = new Date(),
): string {
  const today = toTunisInput(now).slice(0, 10);
  const dayAfter = (days: number) =>
    toTunisInput(new Date(now.getTime() + days * DAY)).slice(0, 10);
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const day =
    when === 'today'
      ? today
      : when === 'tomorrow'
        ? dayAfter(1)
        : when && when !== 'weekend'
          ? when
          : weekday === 0
            ? // Sunday is still this weekend, but too late to invite for without a date.
              when === 'weekend'
              ? today
              : dayAfter(6)
            : dayAfter(6 - weekday || (when === 'weekend' ? 1 : 7));
  const usual = `${day}T${evening ? '20:00' : '09:00'}`;
  if (fromTunisInput(usual)! > now) return usual;
  // Already past: the next round hour, at least an hour away.
  return toTunisInput(new Date(Math.ceil(now.getTime() / HOUR) * HOUR + HOUR));
}

/** "Make it my trip" (J10): the invitation form, filled with these places. */
export function myTripHref(
  { activity, when }: PlannerAnswers,
  places: string[],
  /** Where it happens, when that is a place of Google Maps. */
  googlePlaceId?: string | null,
) {
  const params = new URLSearchParams();
  if (googlePlaceId) params.set('gplace', googlePlaceId);
  if (activity) params.set('act', activity);
  if (when) params.set('when', when);
  return `/host/new?places=${places.join(',')}&${params.toString()}`.replace(/&$/, '');
}
