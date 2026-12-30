import { cityName, formatEventDateTime, type Locale } from '@doulisha/i18n';
import { ScanLine } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { api } from '@/trpc/server';

/** Trips where the member helps at the door (TKT-05), with the way to it. Nothing for others. */
export async function HelpingTrips() {
  const helping = await (await api()).staff.mine();
  if (helping.length === 0) return null;
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('Organizer');
  const tStaff = await getTranslations('Staff');
  return (
    <section aria-labelledby="helping-title">
      <h2 id="helping-title" className="mb-4 font-sans text-xl font-semibold tracking-tight">
        {tStaff('helpingAt')}
      </h2>
      <ul className="space-y-3" data-testid="helping-at">
        {helping.map((trip) => (
          <li
            key={trip.id}
            className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-card sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1">
              <p dir="auto" className="truncate font-semibold">
                {trip.title}
              </p>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">
                {formatEventDateTime(trip.startsAt, locale)}
                {trip.city ? ` · ${cityName(trip.city, locale)}` : ''}
              </p>
            </div>
            <Button asChild>
              <Link href={`/organizer/events/${trip.id}/check-in`}>
                <ScanLine aria-hidden="true" />
                {t('checkIn')}
              </Link>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
