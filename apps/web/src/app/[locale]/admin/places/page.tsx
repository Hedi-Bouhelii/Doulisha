import { MapPin, Search } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/doulisha/empty-state';
import { OsmAttribution } from '@/components/doulisha/osm-attribution';
import { BackLink, PageHeader } from '@/components/doulisha/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { api } from '@/trpc/server';

/** PLC-02: find a place of the catalog, to complete it or take it off the site. */
export default async function AdminPlacesPage({
  params,
  searchParams,
}: PageProps<'/[locale]/admin/places'>) {
  await resolveLocale(params);
  const { q } = await searchParams;
  const query = typeof q === 'string' ? q.slice(0, 80) : '';
  const t = await getTranslations('AdminPlaces');
  const tAdmin = await getTranslations('Admin');
  const tPlaces = await getTranslations('Places');
  const places = await (await api()).admin.places({ query });
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <BackLink href="/admin">{tAdmin('title')}</BackLink>
      <PageHeader title={t('title')} description={t('hint')} />
      <form role="search" className="mt-6 flex max-w-md gap-2">
        <Input
          type="search"
          name="q"
          defaultValue={query}
          aria-label={t('search')}
          placeholder={t('search')}
          className="h-11"
        />
        <Button type="submit" variant="outline" size="icon" className="size-11" title={t('search')}>
          <Search aria-hidden="true" />
          <span className="sr-only">{t('search')}</span>
        </Button>
      </form>
      {places.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon={MapPin} title={query ? t('none') : t('noneYet')} />
        </div>
      ) : (
        <>
          {query ? null : <h2 className="mt-8 font-sans text-lg font-semibold">{t('recent')}</h2>}
          <ul className="mt-6 space-y-3">
            {places.map((place) => {
              const kind = tPlaces(`kinds.${place.kind as 'beach'}`);
              return (
                <li key={place.id}>
                  <Link
                    href={`/admin/places/${place.id}`}
                    className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-border/70 bg-card px-4 py-3 transition-colors hover:border-primary/25"
                    data-testid="admin-place"
                  >
                    <bdi className="font-semibold break-words">{place.name ?? kind}</bdi>
                    <span className="text-sm text-muted-foreground">
                      {[
                        place.name && kind,
                        place.governorate,
                        t('photoCount', { count: place.photos }),
                        place.described && t('described'),
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                    {place.missing ? <Badge variant="outline">{t('missing')}</Badge> : null}
                    {place.status === 'imported' ? null : (
                      <Badge variant={place.status === 'hidden' ? 'destructive' : 'success'}>
                        {t(`statuses.${place.status}`)}
                      </Badge>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <OsmAttribution className="mt-4" />
        </>
      )}
    </div>
  );
}
