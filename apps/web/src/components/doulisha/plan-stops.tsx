import { formatNumber, type Locale } from '@doulisha/i18n';
import { Navigation } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Link } from '@/i18n/navigation';
import { placePath } from '@/lib/place-path';
import type { RouterOutputs } from '@/trpc/types';

import { PlaceIcon } from './planner-icons';

type Stop = RouterOutputs['planner']['plan']['stops'][number];

/** The places of a plan (REC-06), as items of an ordered list. */
export function PlanStops({ stops }: { stops: Stop[] }) {
  const t = useTranslations('Planner.flow');
  const locale = useLocale() as Locale;
  return (
    <>
      {stops.map(({ km, ...stop }) => (
        <li key={stop.id} className="rounded-2xl border border-border/70 bg-card p-4">
          <PlaceLine place={stop}>
            {km !== null ? (
              <p className="text-sm text-muted-foreground">
                {t('stopDistance', { km: formatNumber(km, locale) })}
              </p>
            ) : null}
          </PlaceLine>
        </li>
      ))}
    </>
  );
}

/** A place of the catalog: what it is, where, and how to get there. */
export function PlaceLine({ place, children }: { place: Omit<Stop, 'km'>; children?: ReactNode }) {
  const t = useTranslations('Places');
  const kind = t(`kinds.${place.kind as 'beach'}`);
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <PlaceIcon kind={place.kind} className="size-5" />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="pe-5 leading-snug font-semibold">
          <Link
            href={placePath(place)}
            className="underline-offset-4 hover:text-primary hover:underline"
            data-testid="place-link"
          >
            <bdi>{place.name ?? kind}</bdi>
          </Link>
        </p>
        <p className="text-sm text-muted-foreground">
          {place.name ? `${kind} · ${place.governorate}` : place.governorate}
        </p>
        {children}
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${place.point.lat},${place.point.lng}`}
          target="_blank"
          rel="noreferrer"
          className="-mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          <Navigation className="size-4" aria-hidden="true" />
          {t('directions')}
        </a>
      </div>
    </div>
  );
}
