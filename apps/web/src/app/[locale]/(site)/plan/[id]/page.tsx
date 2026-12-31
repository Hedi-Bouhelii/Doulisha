import { type PlannerAnswers } from '@doulisha/templates';
import { TRPCError } from '@trpc/server';
import { PartyPopper, Sparkles } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import { EventCard } from '@/components/doulisha/event-card';
import { FavoriteButton } from '@/components/doulisha/favorite-button';
import { OsmAttribution } from '@/components/doulisha/osm-attribution';
import { BackLink, Container, PageHeader } from '@/components/doulisha/page';
import { OutsidePlaceLine, PlanStops } from '@/components/doulisha/plan-stops';
import { Button } from '@/components/ui/button';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { myTripHref } from '@/lib/plan-stops';
import { planTitle } from '@/lib/planner-text';
import { sharePreview, shareText } from '@/lib/share-metadata';
import { absoluteUrl } from '@/lib/site';
import { getSession } from '@/server/auth';
import { api } from '@/trpc/server';

import { planHref } from '../plan-href';
import { PlanOwner } from './plan-owner';

const loadPlan = cache(async (id: string) => {
  try {
    return await (await api()).planner.plan({ id });
  } catch (error) {
    if (
      error instanceof TRPCError &&
      (error.code === 'NOT_FOUND' || error.code === 'BAD_REQUEST')
    ) {
      notFound();
    }
    throw error;
  }
});

/** A plan is for the people who have its link: never indexed (R7). */
export async function generateMetadata({
  params,
}: PageProps<'/[locale]/plan/[id]'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { id } = await params;
  const plan = await loadPlan(id);
  const t = await getTranslations({ locale, namespace: 'Planner' });
  const title = planTitle(t, locale, plan.answers);
  const description = shareText(
    ...[plan.trip?.event.title, ...plan.stops.map((stop) => stop.name)],
    t('plan.by'),
  );
  return {
    title,
    description,
    robots: { index: false, follow: false },
    ...sharePreview({
      locale,
      title,
      description,
      image: `/api/og/page?for=plan&id=${id}&locale=${locale}`,
      alt: title,
    }),
  };
}

/** REC-06: a saved plan, read from today's data; anyone with a shared link can start from it. */
export default async function PlanByLinkPage({ params }: PageProps<'/[locale]/plan/[id]'>) {
  const locale = await resolveLocale(params);
  const { id } = await params;
  const plan = await loadPlan(id);
  const t = await getTranslations('Planner');
  const title = planTitle(t, locale, plan.answers);
  const session = await getSession();
  const signedIn = Boolean(session && !session.user.isAnonymous);
  const favorite =
    signedIn && !plan.isOwner && (await (await api()).favorites.has({ kind: 'plan', id: plan.id }));
  const { trip, start, stops } = plan;
  // The same wish, for the reader's own day and place.
  const { intent, activity, who, level, budget } = plan.answers;
  const similar: PlannerAnswers = { intent, activity, who, level, budget, refine: [], skipped: [] };

  return (
    <Container size="narrow" className="space-y-8">
      <div>
        {plan.isOwner ? <BackLink href="/plan/mine">{t('plan.mine')}</BackLink> : null}
        <PageHeader eyebrow={t('plan.by')} title={title} description={t('plan.lead')} />
      </div>

      {plan.isOwner ? (
        <PlanOwner
          id={plan.id}
          shared={plan.shared}
          url={absoluteUrl(`/${locale}/plan/${plan.id}`)}
          message={t('plan.message', { title })}
        />
      ) : null}

      <section aria-label={t('plan.stops')} className="space-y-3">
        {trip ? (
          <div className="space-y-2">
            {trip.state === 'open' ? null : (
              <p
                role="status"
                className="rounded-2xl bg-warning-soft px-4 py-3 text-sm text-warning"
              >
                {t(`plan.${trip.state}`)}
              </p>
            )}
            <EventCard event={trip.event} />
          </div>
        ) : null}
        {stops.length > 0 || start ? (
          <ol className="space-y-3" data-testid="plan-stops">
            {start ? (
              <li className="rounded-2xl border border-border/70 bg-card p-4">
                <OutsidePlaceLine place={start} />
              </li>
            ) : null}
            <PlanStops stops={stops} />
          </ol>
        ) : trip ? null : (
          <p className="text-muted-foreground">{t('plan.emptied')}</p>
        )}
        {stops.length > 0 ? (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">{t('flow.distanceNote')}</p>
            <OsmAttribution />
          </div>
        ) : null}
      </section>

      <div className="flex flex-wrap gap-2">
        {stops.length > 0 || plan.googlePlaceId ? (
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link
              href={myTripHref(
                plan.answers,
                stops.map((stop) => stop.id),
                plan.googlePlaceId,
              )}
            >
              <PartyPopper aria-hidden="true" />
              {t('flow.makeMine')}
            </Link>
          </Button>
        ) : null}
        <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
          <Link href={planHref(similar)} data-testid="plan-similar">
            <Sparkles aria-hidden="true" />
            {t('plan.similar')}
          </Link>
        </Button>
        {plan.isOwner ? null : (
          <FavoriteButton
            target={{ kind: 'plan', id: plan.id }}
            saved={favorite}
            signedIn={signedIn}
            returnPath={`/plan/${plan.id}`}
            className="w-full sm:w-auto"
          />
        )}
      </div>
    </Container>
  );
}
