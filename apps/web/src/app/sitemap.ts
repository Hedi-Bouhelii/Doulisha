import { defaultLocale, locales } from '@doulisha/i18n';
import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';

import { placePath } from '@/lib/place-path';
import { absoluteUrl } from '@/lib/site';
import { apiForLocale } from '@/trpc/server';

const pages = [
  '',
  '/plan',
  '/explore',
  '/terms',
  '/organizer-agreement',
  '/privacy',
  '/data-deletion',
];

function entry(path: string, lastModified?: Date): MetadataRoute.Sitemap[number] {
  return {
    url: absoluteUrl(`/${defaultLocale}${path}`),
    lastModified,
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [l, absoluteUrl(`/${l}${path}`)])),
    },
  };
}

/** Public pages and public upcoming events only: private and unlisted events are never listed (TRS-06). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Read the request first so a build without database secrets stays dynamic.
  await headers();
  const caller = await apiForLocale(defaultLocale);
  const [events, places] = await Promise.all([caller.events.sitemap(), caller.places.sitemap()]);
  return [
    ...pages.map((path) => entry(path)),
    ...events.map((event) => entry(`/events/${event.slug}`, event.updatedAt)),
    ...places.map((place) => entry(encodeURI(placePath(place)), place.updatedAt)),
  ];
}
