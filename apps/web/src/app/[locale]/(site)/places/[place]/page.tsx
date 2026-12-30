import { formatDate, formatPrice, getDirection, type Locale } from '@doulisha/i18n';
import { anchorArea } from '@doulisha/templates';
import { TRPCError } from '@trpc/server';
import { BadgeCheck, Compass, Info, PartyPopper } from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';

import { DirectionsLink } from '@/components/doulisha/directions-link';
import { EventCard } from '@/components/doulisha/event-card';
import { FavoriteButton } from '@/components/doulisha/favorite-button';
import { MediaImage } from '@/components/doulisha/media-image';
import { Container, SectionHeading } from '@/components/doulisha/page';
import { PlaceLine } from '@/components/doulisha/plan-stops';
import { PlaceIcon } from '@/components/doulisha/planner-icons';
import { ReportButton } from '@/components/doulisha/safety';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { placeIdOf, placePath } from '@/lib/place-path';
import { shareText } from '@/lib/share-metadata';
import { getSession } from '@/server/auth';
import { api } from '@/trpc/server';
import type { RouterOutputs } from '@/trpc/types';

type Place = RouterOutputs['places']['page'];

const loadPlace = cache(async (segment: string) => {
  const id = placeIdOf(segment);
  if (!id) notFound();
  try {
    return await (await api()).places.page({ id });
  } catch (error) {
    if (error instanceof TRPCError && error.code === 'NOT_FOUND') notFound();
    throw error;
  }
});

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/places/[place]'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const place = await loadPlace((await params).place);
  const t = await getTranslations({ locale, namespace: 'Places' });
  const kind = t(`kinds.${place.kind as 'beach'}`);
  const { governorate } = place;
  return {
    title: place.name ?? `${kind} · ${governorate}`,
    description:
      shareText(place.description?.text) || t('page.metaDescription', { kind, governorate }),
    alternates: { canonical: `/${locale}${placePath(place)}` },
    // Thousands of places have a name and nothing else: not worth a search result.
    ...(place.photos.length === 0 && !place.description && { robots: { index: false } }),
  };
}

/** DSC-04: what we know about a place, how to get there, and what is around it. */
export default async function PlacePage({ params }: PageProps<'/[locale]/places/[place]'>) {
  await resolveLocale(params);
  const place = await loadPlace((await params).place);
  const session = await getSession();
  const signedIn = Boolean(session && !session.user.isAnonymous);
  const favorite = signedIn && (await (await api()).favorites.has({ kind: 'place', id: place.id }));
  const t = await getTranslations('Places');
  const kind = t(`kinds.${place.kind as 'beach'}`);
  const [cover, ...photos] = place.photos;

  return (
    <Container className="space-y-10">
      <header className="space-y-5">
        {cover ? (
          <div className="relative aspect-video overflow-hidden rounded-3xl bg-muted">
            <MediaImage
              media={cover}
              slot="cover"
              sizes="(min-width: 1152px) 1104px, 100vw"
              className="object-cover"
              priority
            />
          </div>
        ) : null}
        <div className="flex items-start gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <PlaceIcon kind={place.kind} className="size-7" />
          </span>
          <div className="min-w-0 space-y-1.5">
            <h1 className="font-display text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
              <bdi>{place.name ?? kind}</bdi>
            </h1>
            <p className="text-muted-foreground">
              {place.name ? `${kind} · ${place.governorate}` : place.governorate}
            </p>
            {place.verified ? (
              <Badge variant="success">
                <BadgeCheck aria-hidden="true" />
                {t('page.verified')}
              </Badge>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link
              href={`/plan?area=${anchorArea('place', place.id)}`}
              rel="nofollow"
              data-testid="plan-around"
            >
              <Compass aria-hidden="true" />
              {t('page.planAround')}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
            <Link href={`/host/new?places=${place.id}`} rel="nofollow" data-testid="make-mine">
              <PartyPopper aria-hidden="true" />
              {t('page.makeMine')}
            </Link>
          </Button>
          <FavoriteButton
            target={{ kind: 'place', id: place.id }}
            saved={favorite}
            signedIn={signedIn}
            returnPath={placePath(place)}
            className="w-full sm:w-auto"
          />
        </div>
        <DirectionsLink point={{ ...place.point, fromCatalog: true }} />
      </header>

      {place.description ? (
        <section aria-labelledby="about">
          <SectionHeading id="about" title={t('page.about')} />
          <p
            className="max-w-3xl leading-relaxed whitespace-pre-line"
            lang={place.description.language}
            dir={getDirection(place.description.language)}
          >
            {place.description.text}
          </p>
        </section>
      ) : null}

      <Practical place={place} />

      {photos.length > 0 ? (
        <section aria-labelledby="photos">
          <SectionHeading id="photos" title={t('page.photos')} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((photo) => (
              <li
                key={photo.key}
                className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted"
              >
                <MediaImage
                  media={photo}
                  slot="card"
                  sizes="(min-width: 640px) 33vw, 50vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {cover && place.details?.photoCredit ? (
        <p className="text-xs text-muted-foreground">
          {t('page.credit', { credit: place.details.photoCredit })}
        </p>
      ) : null}

      {place.trips.length > 0 ? (
        <section aria-labelledby="trips">
          <SectionHeading id="trips" title={t('page.trips')} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {place.trips.map((event) => (
              <li key={event.id}>
                <EventCard event={event} className="h-full" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {place.nearby.length > 0 ? (
        <section aria-labelledby="nearby">
          <SectionHeading id="nearby" title={t('page.nearby')} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {place.nearby.map((other) => (
              <li key={other.id} className="rounded-2xl border border-border/70 bg-card p-4">
                <PlaceLine place={other} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {signedIn ? (
        <div className="flex justify-end">
          <ReportButton target={{ type: 'place', id: place.id }} />
        </div>
      ) : null}
    </Container>
  );
}

/** Only what is known: a missing answer is left out, never guessed. */
async function Practical({ place }: { place: Place }) {
  const t = await getTranslations('Places');
  const tLevels = await getTranslations('Planner.levels');
  const locale = (await getLocale()) as Locale;
  const { details, facts } = place;
  const fee =
    details?.feeMillimes != null
      ? details.feeMillimes === 0
        ? t('page.free')
        : t('page.perPerson', { price: formatPrice(details.feeMillimes, locale) })
      : facts.fee === null
        ? null
        : t(facts.fee ? 'page.paid' : 'page.free');
  const rows: [label: string, value: ReactNode][] = [
    [
      t('page.access'),
      details?.access.map((way) => t(`accessKinds.${way as 'car'}`)).join(' · ') || null,
    ],
    [t('page.parking'), details?.parking && t(`parkingKinds.${details.parking as 'yes'}`)],
    [
      t('page.season'),
      details?.seasons.map((season) => t(`seasons.${season as 'spring'}`)).join(' · ') || null,
    ],
    [t('page.difficulty'), details?.difficulty && tLevels(details.difficulty as 'easy')],
    [t('page.shade'), details?.shade && t(`shadeKinds.${details.shade as 'yes'}`)],
    [
      t('page.family'),
      details?.familyFriendly == null
        ? null
        : t(details.familyFriendly ? 'page.familyYes' : 'page.familyNo'),
    ],
    [t('page.fee'), fee],
    [t('page.hours'), facts.openingHours && <bdi dir="ltr">{facts.openingHours}</bdi>],
    [t('page.wheelchair'), facts.wheelchair && t('page.accessible')],
    [
      t('page.phone'),
      facts.phone && (
        <a
          href={`tel:${facts.phone}`}
          dir="ltr"
          className="inline-flex min-h-11 items-center text-primary underline-offset-4 hover:underline"
        >
          {facts.phone}
        </a>
      ),
    ],
    [
      t('page.website'),
      facts.website && (
        <a
          href={facts.website}
          target="_blank"
          rel="noreferrer nofollow"
          dir="ltr"
          className="inline-flex min-h-11 items-center break-all text-primary underline-offset-4 hover:underline"
        >
          {new URL(facts.website).hostname.replace(/^www\./, '')}
        </a>
      ),
    ],
  ];
  const known = rows.filter(([, value]) => Boolean(value));
  return (
    <section aria-labelledby="practical">
      <SectionHeading id="practical" title={t('page.practical')} />
      {known.length > 0 ? (
        <dl
          className="grid gap-x-8 rounded-2xl border border-border/70 bg-card px-4 sm:grid-cols-2 sm:px-5"
          data-testid="practical"
        >
          {known.map(([label, value]) => (
            <div
              key={label}
              className="flex min-h-12 items-center justify-between gap-4 border-b border-border/60 py-2 text-sm last:border-b-0"
            >
              <dt className="shrink-0 text-muted-foreground">{label}</dt>
              <dd className="min-w-0 text-end font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          {t(known.length > 0 ? 'page.checkFirst' : 'page.nothingYet')}
          {details?.verifiedAt && place.verified
            ? ` ${t('page.verifiedOn', { date: formatDate(details.verifiedAt, locale) })}`
            : null}
        </span>
      </p>
    </section>
  );
}
