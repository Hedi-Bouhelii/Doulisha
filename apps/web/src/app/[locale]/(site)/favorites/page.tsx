import { ChevronRight, Heart } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/doulisha/empty-state';
import { EventCard } from '@/components/doulisha/event-card';
import { OsmAttribution } from '@/components/doulisha/osm-attribution';
import { Container, PageHeader, SectionHeading } from '@/components/doulisha/page';
import { PlaceLine } from '@/components/doulisha/plan-stops';
import { intentIcons } from '@/components/doulisha/planner-icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { resolveLocale } from '@/i18n/locale';
import { Link, redirect } from '@/i18n/navigation';
import { planTitle } from '@/lib/planner-text';
import { getSession } from '@/server/auth';
import { api } from '@/trpc/server';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/favorites'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'Favorites' });
  return { title: t('title'), robots: { index: false, follow: false } };
}

/** DSC-06: what the member keeps, read from today's data. */
export default async function FavoritesPage({ params }: PageProps<'/[locale]/favorites'>) {
  const locale = await resolveLocale(params);
  const session = await getSession();
  if (!session || session.user.isAnonymous) {
    redirect({ href: `/sign-in?next=${encodeURIComponent('/favorites')}`, locale });
  }
  const t = await getTranslations('Favorites');
  const tPlanner = await getTranslations('Planner');
  const { trips, places, plans } = await (await api()).favorites.list();
  return (
    <Container className="space-y-10">
      <PageHeader title={t('title')} />
      {trips.length + places.length + plans.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={t('none')}
          hint={t('noneHint')}
          action={
            <Button asChild>
              <Link href="/plan">{tPlanner('plan.start')}</Link>
            </Button>
          }
        />
      ) : null}
      {trips.length > 0 ? (
        <section aria-labelledby="trips">
          <SectionHeading id="trips" title={t('trips')} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map(({ event, state }) => (
              <li key={event.id} className="space-y-2" data-testid="favorite-trip">
                <EventCard event={event} />
                {state === 'open' ? null : <Badge variant="outline">{t(`states.${state}`)}</Badge>}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {places.length > 0 ? (
        <section aria-labelledby="places">
          <SectionHeading id="places" title={t('places')} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((place) => (
              <li
                key={place.id}
                className="rounded-2xl border border-border/70 bg-card p-4"
                data-testid="favorite-place"
              >
                <PlaceLine place={place} />
              </li>
            ))}
          </ul>
          <OsmAttribution className="mt-3" />
        </section>
      ) : null}
      {plans.length > 0 ? (
        <section aria-labelledby="plans">
          <SectionHeading id="plans" title={t('plans')} />
          <ul className="grid gap-3 sm:grid-cols-2">
            {plans.map((plan) => {
              const Icon = intentIcons[plan.answers.intent ?? 'surprise'];
              return (
                <li key={plan.id} data-testid="favorite-plan">
                  <Link
                    href={`/plan/${plan.id}`}
                    className="flex items-center gap-4 rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/35"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 font-semibold">
                      {planTitle(tPlanner, locale, plan.answers)}
                    </span>
                    <ChevronRight
                      className="size-5 text-muted-foreground rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </Container>
  );
}
