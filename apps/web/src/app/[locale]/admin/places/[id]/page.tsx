import { TRPCError } from '@trpc/server';
import { ExternalLink } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { OsmAttribution } from '@/components/doulisha/osm-attribution';
import { BackLink, PageHeader } from '@/components/doulisha/page';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { placeIdOf, placePath } from '@/lib/place-path';
import { api } from '@/trpc/server';

import { PlaceEditor } from './place-editor';

const link =
  'inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline';

/** PLC-02: what the team adds to one place. Its name and position stay OpenStreetMap's. */
export default async function AdminPlacePage({ params }: PageProps<'/[locale]/admin/places/[id]'>) {
  await resolveLocale(params);
  const id = placeIdOf((await params).id);
  if (!id) notFound();
  const t = await getTranslations('AdminPlaces');
  const tPlaces = await getTranslations('Places');
  const caller = await api();
  const place = await caller.admin.place({ id }).catch((error: unknown) => {
    if (error instanceof TRPCError && error.code === 'NOT_FOUND') notFound();
    throw error;
  });
  const kind = tPlaces(`kinds.${place.kind as 'beach'}`);
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <BackLink href="/admin/places">{t('title')}</BackLink>
      <PageHeader title={place.name ?? kind} description={`${kind} · ${place.governorate}`} />
      <div className="mt-2 flex flex-wrap items-center gap-x-6">
        {place.status === 'hidden' ? null : (
          <Link href={placePath(place)} className={link}>
            {t('see')}
          </Link>
        )}
        <a href={place.osm} target="_blank" rel="noreferrer" className={link}>
          {t('osm')}
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      </div>
      <PlaceEditor place={place} />
      <OsmAttribution className="mt-6" />
    </div>
  );
}
