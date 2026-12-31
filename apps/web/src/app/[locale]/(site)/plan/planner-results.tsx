'use client';

import { formatNumber, type Locale } from '@doulisha/i18n';
import {
  anchorOf,
  answersToQuery,
  askAgain,
  HERE,
  REFINEMENTS,
  type PlannerAnswers,
} from '@doulisha/templates';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Bookmark, CalendarDays, Heart, PartyPopper, Share2, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';

import { EmptyState } from '@/components/doulisha/empty-state';
import { EventCard, EventCardSkeleton } from '@/components/doulisha/event-card';
import { locate } from '@/components/doulisha/near-me';
import { OsmAttribution } from '@/components/doulisha/osm-attribution';
import { SectionHeading } from '@/components/doulisha/page';
import { OutsidePlaceLine, PlaceLine, PlanStops } from '@/components/doulisha/plan-stops';
import type { MapPin } from '@/components/doulisha/map-pins';
import { ResultsMap } from '@/components/doulisha/results-map';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { myTripHref } from '@/lib/plan-stops';
import { cn } from '@/lib/utils';
import { captureUtm } from '@/lib/utm';
import { useTRPCClient } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

import { chipClass, StepLink } from './step-link';
import type { PlanActions } from './use-plan-actions';
import { usePlannerCount } from './use-planner-count';
import { LocateAgain, type Position } from './locate-button';

type Results = RouterOutputs['planner']['results'];
type Reason = Results['trips'][number]['reasons'][number];

/** REC-04, REC-05: trips to join, places to go, a ready plan, and one-tap refinements. */
export function PlannerResults({
  answers,
  position,
  onPosition,
  actions,
}: {
  answers: PlannerAnswers;
  position: Position | null;
  onPosition: (position: Position) => void;
  actions: PlanActions;
}) {
  const t = useTranslations('Planner.flow');
  const tStates = useTranslations('States');
  const locale = useLocale() as Locale;
  const client = useTRPCClient();
  const count = usePlannerCount();
  /** SHR-04: a booking that starts here counts for the Planner, unless a shared link came first. */
  function fromPlanner() {
    captureUtm(new URLSearchParams('utm_source=planner'));
    count({ step: 'trip', detail: '' });
  }
  const makingTrip = () => count({ step: 'make_trip', detail: '' });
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

  // A place of Tripadvisor without a position: around the visitor, if that is where it was found.
  const around =
    answers.area === HERE ||
    (answers.near === HERE && anchorOf(answers.area)?.kind === 'tripadvisor')
      ? position
      : null;
  const results = useQuery({
    queryKey: ['planner', locale, answersToQuery(answers), around],
    queryFn: () =>
      client.planner.results.mutate({
        answers: { ...answers },
        position: around ?? undefined,
      }),
    enabled: !needsPosition,
    placeholderData: keepPreviousData,
    // Reading a place of Tripadvisor again spends a small quota.
    ...(anchorOf(answers.area)?.kind === 'tripadvisor' && {
      staleTime: 10 * 60_000,
      refetchOnWindowFocus: false,
    }),
  });

  const tKinds = useTranslations('Places.kinds');
  const tPlan = useTranslations('Planner.plan');
  const { data } = results;
  const outside = anchorOf(answers.area)?.kind;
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
      ...(data.chosen
        ? [
            {
              id: data.chosen.ref,
              label: data.chosen.name ?? '',
              point: data.chosen.point,
              tone: 'place' as const,
              far: false,
            },
          ]
        : []),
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
        <LocateAgain onPosition={onPosition} />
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

  const { trips, tripsWidened, places, placesWidened, chosen, plan } = results.data;
  const chosenId = (kind: 'google' | 'tripadvisor') => {
    const anchor = anchorOf(chosen?.ref);
    return anchor?.kind === kind ? anchor.id : null;
  };
  const googleId = chosenId('google');
  const nothing = trips.length === 0 && places.length === 0 && !chosen;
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
        <ResultsMap
          pins={pins}
          center={results.data.center}
          selectedId={selected}
          onSelect={showCard}
          only={googleId ? 'google' : chosen ? 'free' : undefined}
        />
      ) : null}

      {outside === 'tripadvisor' && !chosen ? (
        <p
          role="status"
          className="rounded-2xl bg-warning-soft px-4 py-3 text-sm text-warning"
          data-testid="tripadvisor-gone"
        >
          {t('tripadvisorGone')}
        </p>
      ) : null}
      {chosen ? (
        <section aria-labelledby="planner-chosen">
          <SectionHeading id="planner-chosen" title={t('chosen')} />
          <div
            id={`card-${chosen.ref}`}
            tabIndex={-1}
            className={cn(
              'relative space-y-3 rounded-2xl border border-highlight/40 bg-card p-4 shadow-card outline-none',
              selected === chosen.ref && 'ring-4 ring-highlight/40',
            )}
            data-testid="planner-chosen"
          >
            {chosen.point ? (
              <PinNumber
                number={trips.length + places.length + 1}
                className="absolute end-3 top-3 bg-highlight"
              />
            ) : null}
            <OutsidePlaceLine place={chosen} />
            {chosen.point ? null : (
              <p className="text-sm text-muted-foreground" data-testid="chosen-no-position">
                {t('noPosition')}
              </p>
            )}
            {/* A trip would keep the name and address of a place of Tripadvisor, which we may not. */}
            {googleId ? (
              <Button asChild>
                <Link href={myTripHref(answers, [], googleId)} onClick={makingTrip}>
                  <PartyPopper aria-hidden="true" />
                  {t('makeMine')}
                </Link>
              </Button>
            ) : null}
          </div>
        </section>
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

      {(trips.length === 0 || tripsWidened) && answers.intent ? (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border bg-card/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">{actions.wanted ? tPlan('wanted') : tPlan('wantHint')}</p>
          {actions.wanted ? null : (
            <Button
              variant="outline"
              disabled={actions.busy}
              onClick={() => void actions.run({ do: 'want', answers })}
              data-testid="want-trip"
            >
              <Heart aria-hidden="true" />
              {tPlan('want')}
            </Button>
          )}
        </div>
      ) : null}

      {places.length > 0 ? (
        <section aria-labelledby="planner-places">
          <SectionHeading
            id="planner-places"
            title={t('places')}
            description={placesWidened ? t('placesWidened') : undefined}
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
                    href={myTripHref(answers, [place.id])}
                    onClick={makingTrip}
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
            {chosen ? (
              <li className="rounded-2xl border border-border/70 bg-card p-4">
                <OutsidePlaceLine place={chosen} />
              </li>
            ) : null}
            <PlanStops stops={plan.stops} />
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="lg" className="w-full sm:w-auto">
              {plan.trip ? (
                <Link href={`/events/${plan.trip.slug}`} onClick={fromPlanner}>
                  {t('join')}
                </Link>
              ) : (
                <Link
                  href={myTripHref(
                    answers,
                    plan.stops.map(({ id }) => id),
                    googleId,
                  )}
                  onClick={makingTrip}
                  data-testid="plan-make-mine"
                >
                  <PartyPopper aria-hidden="true" />
                  {t('makeMine')}
                </Link>
              )}
            </Button>
            {(['save', 'share'] as const).map((action) => (
              <Button
                key={action}
                variant="outline"
                size="lg"
                disabled={actions.busy}
                onClick={() =>
                  void actions.run({
                    do: 'save',
                    answers,
                    placeIds: plan.stops.map(({ id }) => id),
                    googlePlaceId: googleId,
                    tripadvisorPlaceId: chosenId('tripadvisor'),
                    eventId: plan.trip?.id ?? null,
                    share: action === 'share',
                  })
                }
                data-testid={`plan-${action}`}
              >
                {action === 'save' ? (
                  <Bookmark aria-hidden="true" />
                ) : (
                  <Share2 aria-hidden="true" />
                )}
                {tPlan(action)}
              </Button>
            ))}
          </div>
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
            <Link href="/host/new" onClick={makingTrip}>
              {t('ownAction')}
            </Link>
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
      case 'rated':
        return t('flow.reasons.rated', {
          average: formatNumber(reason.average, locale),
          count: reason.count,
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
