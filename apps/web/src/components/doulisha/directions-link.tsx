import { Navigation } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { OsmAttribution } from './osm-attribution';

/** Opens the phone's map app at the event's exact position. */
export function DirectionsLink({
  point,
}: {
  point: { lat: number; lng: number; fromCatalog: boolean };
}) {
  const t = useTranslations('Places');
  return (
    <>
      <a
        href={`https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lng}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        data-testid="directions"
      >
        <Navigation className="size-4" aria-hidden="true" />
        {t('directions')}
      </a>
      {point.fromCatalog ? <OsmAttribution /> : null}
    </>
  );
}
