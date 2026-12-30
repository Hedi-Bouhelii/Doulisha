import { TRPCError } from '@trpc/server';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import { EventCard } from '@/components/doulisha/event-card';
import { FollowButton } from '@/components/doulisha/follow-button';
import { OrganizerProfileView } from '@/components/doulisha/organizer-profile-view';
import { RatingLine } from '@/components/doulisha/rating';
import { ReviewList } from '@/components/doulisha/reviews';
import { ReportButton } from '@/components/doulisha/safety';
import { resolveLocale } from '@/i18n/locale';
import { getSession } from '@/server/auth';
import { api } from '@/trpc/server';
import { sharePreview, shareText } from '@/lib/share-metadata';

const loadOrganizer = cache(async (slug: string) => {
  try {
    return await (await api()).organizers.bySlug({ slug });
  } catch (error) {
    if (error instanceof TRPCError && error.code === 'NOT_FOUND') notFound();
    throw error;
  }
});

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/organizers/[slug]'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const organizer = await loadOrganizer(slug);
  const t = await getTranslations({ locale, namespace: 'Share' });
  const description = shareText(organizer.bio) || t('organizerLine');
  const path = `/${locale}/organizers/${slug}`;
  return {
    title: organizer.name,
    description,
    alternates: { canonical: path },
    ...sharePreview({
      locale,
      title: organizer.name,
      description,
      url: path,
      image: `/api/og/page?for=organizer&slug=${encodeURIComponent(slug)}&locale=${locale}`,
      alt: organizer.name,
    }),
  };
}

/** ACC-03 public organizer page: profile, photos, upcoming and past events, follow (SOC-01). */
export default async function OrganizerPage({ params }: PageProps<'/[locale]/organizers/[slug]'>) {
  await resolveLocale(params);
  const { slug } = await params;
  const [organizer, categories] = await Promise.all([
    loadOrganizer(slug),
    (await api()).catalog.categories(),
  ]);
  const reviews = await (await api()).reviews.forOrganizer({ organizerProfileId: organizer.id });
  const session = await getSession();
  const signedIn = Boolean(session && !session.user.isAnonymous);
  const t = await getTranslations('OrganizerProfile');
  const tFollow = await getTranslations('Follow');
  const tStates = await getTranslations('States');
  const tReviews = await getTranslations('Reviews');
  const names = new Map(categories.map((c) => [c.slug, c.name]));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <OrganizerProfileView
        profile={{
          ...organizer,
          categories: organizer.categories.map((c) => names.get(c) ?? c),
        }}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {organizer.viewerIsOwner ? null : (
              <FollowButton
                organizerProfileId={organizer.id}
                following={organizer.viewerFollows}
                signedIn={signedIn}
                returnPath={`/organizers/${organizer.slug}`}
              />
            )}
            <span className="text-sm text-muted-foreground" data-testid="follower-count">
              {tFollow('followers', { count: organizer.followers })}
            </span>
            {reviews.rating ? <RatingLine rating={reviews.rating} /> : null}
            {signedIn && !organizer.viewerIsOwner ? (
              <ReportButton target={{ type: 'organizer', id: organizer.id }} />
            ) : null}
          </div>
        }
      >
        <section aria-labelledby="upcoming" className="mt-10">
          <h2 id="upcoming" className="mb-4 font-sans text-xl font-semibold">
            {t('upcoming')}
          </h2>
          {organizer.events.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-background/60 px-5 py-6 text-sm text-muted-foreground">
              {tStates('emptyEventsHint')}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {organizer.events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </section>
        {organizer.pastEvents.length > 0 ? (
          <section aria-labelledby="past" className="mt-12" data-testid="past-events">
            <h2 id="past" className="mb-4 font-sans text-xl font-semibold">
              {t('past', { count: organizer.pastEvents.length })}
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {organizer.pastEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </section>
        ) : null}
        {reviews.items.length > 0 ? (
          <section aria-labelledby="reviews" className="mt-12">
            <h2 id="reviews" className="mb-4 font-sans text-xl font-semibold">
              {tReviews('title')}
            </h2>
            <ReviewList reviews={reviews} signedIn={signedIn} />
          </section>
        ) : null}
      </OrganizerProfileView>
    </div>
  );
}
