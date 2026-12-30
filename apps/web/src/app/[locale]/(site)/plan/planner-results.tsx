'use client';

import { formatNumber, type Locale } from '@doulisha/i18n';
import {
  answersToQuery,
  askAgain,
  HERE,
  REFINEMENTS,
  type PlannerAnswers,
} from '@doulisha/templates';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { CalendarDays, Navigation, PartyPopper, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useState, type ReactNode } from 'react';

import { EmptyState } from '@/components/doulisha/empty-state';
import { EventCard, EventCardSkeleton } from '@/components/doulisha/event-card';
import { locate } from '@/components/doulisha/near-me';
import { OsmAttribution } from '@/components/doulisha/osm-attribution';
import { SectionHeading } from '@/components/doulisha/page';
import { PlaceIcon } from '@/components/doulisha/planner-icons';
import { ResultsMap, type MapPin } from '@/components/doulisha/results-map';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { captureUtm } from '@/lib/utm';
import { useTRPCClient } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

import { chipClass, StepLink } from './step-link';
import { LocateButton, RadiusChips, type Position } from './where-step';

type Results = RouterOutputs['planner']['results'];
type Reason = Results['trips'][number]['reasons'][number];
type Place = Pick<Results['places'][number], 'id' | 'name' | 'kind' | 'governorate' | 'point'>;

/** SHR-04: a booking that starts here counts for the Planner, unless a shared link came first. */
const fromPlanner = () => captureUtm(new URLSearchParams('utm_source=planner'));

/** "Make it my trip" (J10): the invitation form, filled with these places. */
function myTrip({ activity, when }: PlannerAnswers, places: string[]) {
  const params = new URLSearchParams();
  if (activity) params.set('act', activity);
  if (when) params.set('when', when);
  return `/host/new?places=${places.join(',')}&${params.toString()}`.replace(/&$/, '');
}

/** REC-04, REC-05: trips to join, places to go, a ready plan, and one-tap refinements. */
export function PlannerResults({
  answers,
  position,
  onPosition,
}: {
  answers: PlannerAnswers;
  position: Position | null;
  onPosition: (position: Position) => void;
}) {
  const t = useTranslations('Planner.flow');
  const tStates = useTranslations('States');
  const locale = useLocale() as Locale;
  const client = useTRPCClient();
  const needsPosition = answers.area === HERE && !position;

  // After a reload, a position already allowed is read again without a tap.
  useEffect(() => {
    if (!needsPosition || !navigator.permissions) return;
    let active = true;
    void navigator.permissions
      .query({ name: 'geolocation' })
      .then((permission) => (permission.state === 'granted' ? locate() : null))
      .then((found) => {
        if (found && active) onPosition(found);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once each time a position is missing
  }, [needsPosition]);

  const results = useQuery({
    queryKey: ['planner', locale, answersToQuery(answers), answers.area === HERE ? position : null],
    queryFn: () =>
      client.planner.results.mutate({
        answers: { ...answers },
        position: answers.area === HERE ? (position ?? undefined) : undefined,
      }),
    enabled: !needsPosition,
    placeholderData: keepPreviousData,
  });

  const tKinds = useTranslations('Places.kinds');
  const { data } = results;
  const pins = useMemo((): MapPin[] => {
    if (!data) return [];
    const cards = [
      ...data.trips.map(({ event, point }) => ({
        id: event.id,
        label: event.title,
        point,
        tone: 'trip' as const,
        far: data.center !== null && data.tripsWidened !== null,
      })),
      ...data.places.map(({ id, name, kind, point }) => ({
        id,
        label: name ?? tKinds(kind as 'beach'),
        point,
        tone: 'place' as const,
        far: false,
      })),
    ];
    return cards.flatMap(({ point, ...card }, i) =>
      point ? [{ ...card, point, number: i + 1 }] : [],
    );
  }, [data, tKinds]);
  const [selected, setSelected] = useState<string | null>(null);

  function showCard(id: string) {
    setSelected(id);
    const card = document.getElementById(`card-${id}`);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card?.scrollIntoView({
      behavior: still ? 'auto' : 'smooth',
      block: 'center',
      inline: 'center',
    });
    card?.focus({ preventScroll: true });
  }

  if (needsPosition) {
    return (
      <div className="space-y-5 rounded-3xl border border-border/70 bg-card/70 p-5">
        <p>{t('locationAgain')}</p>
        <LocateButton onPosition={onPosition} />
        <Button asChild variant="outline">
          <StepLink to={askAgain(answers, 'area')}>{t('chooseCity')}</StepLink>
        </Button>
      </div>
    );
  }
  if (results.isPending) {
    return (
      <div role="status">
        <span className="sr-only">{t('searching')}</span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }
  if (results.isError) {
    return (
      <EmptyState
        tone="alert"
        title={tStates('errorTitle')}
        hint={tStates('errorHint')}
        action={<Button onClick={() => void results.refetch()}>{tStates('retry')}</Button>}
      />
    );
  }

  const { trips, tripsWidened, places, placesWidened, plan } = results.data;
  const nothing = trips.length === 0 && places.length === 0;
  return (
    <div
      className={cn(
        'space-y-10 transition-opacity',
        results.isPlaceholderData && 'pointer-events-none opacity-60',
      )}
      aria-busy={results.isPlaceholderData}
      data-testid="planner-results"
    >
      <Refinements answers={answers} />

      {pins.length > 0 ? (
        <ResultsMap pins={pins} center={results.data.center} onSelect={showCard} />
      ) : null}

      {trips.length > 0 ? (
        <section aria-labelledby="planner-trips">
          <SectionHeading
            id="planner-trips"
            title={t('trips')}
            description={tripsWidened ? t(`tripsWidened.${tripsWidened}`) : undefined}
          />
          <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
            {trips.map(({ event, point, reasons }, i) => (
              <li
                key={event.id}
                id={`card-${event.id}`}
                onClickCapture={fromPlanner}
                tabIndex={-1}
                className={cn(
                  'relative flex w-[78vw] max-w-80 shrink-0 snap-start flex-col gap-2 rounded-2xl outline-none sm:w-auto sm:max-w-none',
                  selected === event.id && 'ring-4 ring-highlight/40',
                )}
                data-testid="planner-trip"
              >
                <EventCard event={event} className="flex-1" />
                <div className="flex items-start gap-2 px-1 pb-1">
                  {point ? <PinNumber number={i + 1} className="bg-primary" /> : null}
                  <Reasons reasons={reasons} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {places.length > 0 ? (
        <section aria-labelledby="planner-places">
          <SectionHeading
            id="planner-places"
            title={t('places')}
            description={
              [trips.length === 0 && t('noTrips'), placesWidened && t('placesWidened')]
                .filter(Boolean)
                .join(' ') || undefined
            }
          />
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {places.map(({ reasons, ...place }, i) => (
              <li
                key={place.id}
                id={`card-${place.id}`}
                tabIndex={-1}
                className={cn(
                  'relative rounded-2xl border border-border/70 bg-card p-4 shadow-card outline-none',
                  selected === place.id && 'ring-4 ring-highlight/40',
                )}
                data-testid="planner-place"
              >
                <PinNumber
                  number={trips.length + i + 1}
                  className="absolute end-3 top-3 bg-highlight"
                />
                <PlaceLine place={place}>
                  <Reasons reasons={reasons} place />
                  <Link
                    href={myTrip(answers, [place.id])}
                    aria-label={t('makeMineOf', {
                      place: place.name ?? tKinds(place.kind as 'beach'),
                    })}
                    className="-mb-2 me-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
                    data-testid="make-mine"
                  >
                    <PartyPopper className="size-4" aria-hidden="true" />
                    {t('makeMine')}
                  </Link>
                </PlaceLine>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {plan ? (
        <section aria-labelledby="planner-plan" data-testid="planner-plan">
          <SectionHeading id="planner-plan" title={t('plan')} description={t('planHint')} />
          <ol className="space-y-3">
            {plan.trip ? (
              <li className="rounded-2xl border border-primary/25 bg-primary-soft/40 p-4">
                <Link
                  href={`/events/${plan.trip.slug}`}
                  onClick={fromPlanner}
                  className="flex min-h-11 items-center gap-3 font-semibold"
                >
                  <PartyPopper className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <bdi className="min-w-0">{plan.trip.title}</bdi>
                </Link>
              </li>
            ) : null}
            {plan.stops.map(({ km, ...stop }) => (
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
          </ol>
          <Button asChild size="lg" className="mt-4 w-full sm:w-auto">
            {plan.trip ? (
              <Link href={`/events/${plan.trip.slug}`} onClick={fromPlanner}>
                {t('join')}
              </Link>
            ) : (
              <Link
                href={myTrip(
                  answers,
                  plan.stops.map(({ id }) => id),
                )}
                data-testid="plan-make-mine"
              >
                <PartyPopper aria-hidden="true" />
                {t('makeMine')}
              </Link>
            )}
          </Button>
        </section>
      ) : null}

      {places.length > 0 ? (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">{t('distanceNote')}</p>
          <OsmAttribution />
        </div>
      ) : null}

      <EmptyState
        size="compact"
        icon={PartyPopper}
        title={nothing ? t('nothingTitle') : t('ownTitle')}
        hint={nothing ? t('nothingHint') : t('ownHint')}
        action={
          <Button asChild variant={nothing ? 'default' : 'outline'}>
            <Link href="/host/new">{t('ownAction')}</Link>
          </Button>
        }
      />
    </div>
  );
}

function Refinements({ answers }: { answers: PlannerAnswers }) {
  const t = useTranslations('Planner.flow');
  return (
    <section aria-label={t('refineTitle')} className="space-y-4">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {REFINEMENTS.filter((refine) => refine !== 'closer' || answers.area).map((refine) => {
          const active = answers.refine.includes(refine);
          return (
            <StepLink
              key={refine}
              to={{
                ...answers,
                refine: active
                  ? answers.refine.filter((r) => r !== refine)
                  : [...answers.refine, refine],
              }}
              keepScroll
              aria-current={active ? 'true' : undefined}
              className={chipClass(active)}
              data-testid={`refine-${refine}`}
            >
              {t(`refine.${refine}`)}
            </StepLink>
          );
        })}
        <StepLink to={askAgain(answers, 'when')} className={chipClass(false)}>
          <CalendarDays className="size-4" aria-hidden="true" />
          {t('anotherDay')}
        </StepLink>
      </div>
      {answers.area ? <RadiusChips answers={answers} label={t('radius')} /> : null}
    </section>
  );
}

/** The number of the card's pin on the map. */
function PinNumber({ number, className }: { number: number; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white',
        className,
      )}
    >
      {number}
    </span>
  );
}

/** Why this one: the facts that ranked it, in one line. */
function Reasons({ reasons, place = false }: { reasons: Reason[]; place?: boolean }) {
  const t = useTranslations('Planner');
  const locale = useLocale() as Locale;
  if (reasons.length === 0) return null;
  const text = (reason: Reason) => {
    switch (reason.code) {
      case 'distance':
        return t('flow.reasons.distance', { km: formatNumber(reason.km, locale) });
      case 'level':
        return t('flow.reasons.level', {
          level: t(`levels.${reason.level}`).toLocaleLowerCase(locale),
        });
      case 'placesLeft':
        return t('flow.reasons.placesLeft', { count: reason.count });
      case 'verified':
        return t(place ? 'flow.reasons.verifiedPlace' : 'flow.reasons.verified');
      default:
        return t(`flow.reasons.${reason.code}`);
    }
  };
  return (
    <p className="flex items-start gap-1.5 text-sm text-muted-foreground" data-testid="reasons">
      <Sparkles className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden="true" />
      <span className="first-letter:uppercase">{reasons.map(text).join(' · ')}</span>
    </p>
  );
}

function PlaceLine({ place, children }: { place: Place; children: ReactNode }) {
  const t = useTranslations('Places');
  const kind = t(`kinds.${place.kind as 'beach'}`);
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <PlaceIcon kind={place.kind} className="size-5" />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="pe-5 leading-snug font-semibold">
          <bdi>{place.name ?? kind}</bdi>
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
