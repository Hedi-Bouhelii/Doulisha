'use client';

import { cityName, cityNames, formatNumber, type Locale } from '@doulisha/i18n';
import { answersToQuery, answerWith, HERE, type PlannerAnswers } from '@doulisha/templates';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, Globe, MapPin, MapPinOff, Phone, Route, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';

import { EmptyState } from '@/components/doulisha/empty-state';
import { Field, NativeSelect } from '@/components/doulisha/form-field';
import { GoogleReviews, GoogleSource } from '@/components/doulisha/google-source';
import type { MapPin as Pin } from '@/components/doulisha/map-pins';
import { MediaImage } from '@/components/doulisha/media-image';
import { locate } from '@/components/doulisha/near-me';
import { OsmAttribution } from '@/components/doulisha/osm-attribution';
import { PlaceIcon } from '@/components/doulisha/planner-icons';
import { RatingLine } from '@/components/doulisha/rating';
import { ResultsMap } from '@/components/doulisha/results-map';
import { TripadvisorLink, TripadvisorSource } from '@/components/doulisha/tripadvisor-source';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { answerText } from '@/lib/planner-text';
import { cn } from '@/lib/utils';
import { useTRPC, useTRPCClient } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

import { LocateButton, type Position } from './locate-button';
import { goTo, StepLink } from './step-link';

type Place = RouterOutputs['planner']['discover']['places'][number];
type Town = NonNullable<RouterOutputs['places']['town']>;

/** The town around the last position, kept like the position itself: while the tab is open. */
let lastTown: Town | null = null;

/** Each source allows its own map; ours is drawn on either. */
const MAP_OF = { google: 'google', tripadvisor: 'free', catalog: undefined } as const;

const cardId = (ref: string) => `where-${ref}`;

/**
 * The Where step: the places that suit the activity, as a list and on the map,
 * both showing the same one. The position is asked for on arrival and fills the
 * town in; a refusal changes nothing to what can be done here.
 */
export function WhereExplorer({
  answers,
  position,
  onPosition,
}: {
  answers: PlannerAnswers;
  position: Position | null;
  onPosition: (position: Position) => void;
}) {
  const t = useTranslations('Planner.where');
  const tPlanner = useTranslations('Planner');
  const tKinds = useTranslations('Places.kinds');
  const tStates = useTranslations('States');
  const locale = useLocale() as Locale;
  const client = useTRPCClient();
  const findTown = useMutation(useTRPC().places.town.mutationOptions());
  const [town, setTown] = useState(lastTown);
  const [selected, setSelected] = useState<string | null>(null);
  const [locating, setLocating] = useState(
    () => !answers.near || (answers.near === HERE && !position),
  );
  const [problem, setProblem] = useState<'denied' | 'abroad' | null>(null);

  const explore = (near: string | undefined) => {
    setSelected(null);
    const { near: _near, ...rest } = answers;
    goTo(near ? { ...rest, near } : rest, locale, { replace: true });
  };

  /** Reads the position, then the town it is in, and shows what is around. */
  async function findMe(known: Position | null = null) {
    setLocating(true);
    setProblem(null);
    const found = known ?? (await locate());
    let trouble: typeof problem = found ? null : 'denied';
    if (found) {
      // Without an answer the map still opens around the visitor.
      const around = await findTown.mutateAsync({ position: found }).catch(() => undefined);
      if (around === null) trouble = 'abroad';
      else {
        lastTown = around ?? null;
        setTown(lastTown);
        onPosition(found);
      }
    }
    setLocating(false);
    setProblem(trouble);
    if (!trouble) explore(HERE);
    else if (answers.near === HERE) explore(undefined);
  }

  const arrive = useEffectEvent(() => {
    if (locating) void findMe(position);
  });
  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current) return;
    arrived.current = true;
    arrive();
  }, []);

  const here = answers.near === HERE;
  const ready = !locating && (!here || position !== null);
  const discovery = useQuery({
    queryKey: ['planner', 'discover', locale, answersToQuery(answers), here ? position : null],
    queryFn: () =>
      client.planner.discover.mutate({
        answers: { ...answers },
        position: here ? (position ?? undefined) : undefined,
      }),
    enabled: ready,
    // Moving between the steps does not search again.
    staleTime: 10 * 60_000,
  });
  const { data } = discovery;
  const nameOf = (place: Place) => place.name ?? tKinds(place.kind as 'beach');

  const pins = useMemo(
    (): Pin[] =>
      (data?.places ?? []).flatMap((place, i) =>
        place.point
          ? [
              {
                id: place.ref,
                number: i + 1,
                label: place.name ?? tKinds(place.kind as 'beach'),
                point: place.point,
                tone: 'place' as const,
                far: false,
              },
            ]
          : [],
      ),
    [data, tKinds],
  );

  function showCard(ref: string) {
    setSelected(ref);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById(cardId(ref))
      ?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'nearest' });
  }

  const towns = cityNames('fr')
    .map((name) => ({ name, label: cityName(name, locale) }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));
  const what = answers.activity
    ? answerText(tPlanner, locale, 'activity', answers.activity)
    : answerText(tPlanner, locale, 'intent', answers.intent ?? 'surprise');
  const status = locating
    ? t('locating')
    : problem
      ? t(problem)
      : here && town
        ? t('detected', { town: town.name })
        : t('privacy');

  return (
    <div className="space-y-5" data-testid="where-explorer">
      <div className="flex flex-wrap items-end gap-3">
        <Field id="planner-town" label={t('town')} className="min-w-0 flex-1 sm:max-w-sm">
          <NativeSelect
            id="planner-town"
            value={here ? (town?.city ?? '') : (answers.near ?? '')}
            onChange={(e) => {
              setProblem(null);
              explore(e.target.value || undefined);
            }}
            disabled={locating}
            aria-describedby="planner-town-status"
            data-testid="where-town"
          >
            <option value="">{t('country')}</option>
            {towns.map(({ name, label }) => (
              <option key={name} value={name}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <LocateButton busy={locating} onClick={() => void findMe()} />
      </div>
      <p
        id="planner-town-status"
        role="status"
        className={cn('text-sm', problem ? 'text-warning' : 'text-muted-foreground')}
        data-testid="where-status"
      >
        {status}
      </p>

      {locating || (ready && discovery.isPending) ? (
        <ExplorerSkeleton label={t('searching')} />
      ) : discovery.isError ? (
        <EmptyState
          tone="alert"
          title={tStates('errorTitle')}
          hint={tStates('errorHint')}
          action={<Button onClick={() => void discovery.refetch()}>{tStates('retry')}</Button>}
        />
      ) : data && data.places.length > 0 ? (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)]">
            <section aria-labelledby="where-list" className="order-2 min-w-0 lg:order-1">
              <div className="mb-3">
                <h2 id="where-list" className="font-sans text-lg font-semibold">
                  {t('found', { count: data.places.length, what })}
                </h2>
                {data.widened ? (
                  <p className="text-sm text-muted-foreground">{t('widened')}</p>
                ) : null}
              </div>
              <ol
                className="space-y-3 lg:-m-1.5 lg:max-h-[36rem] lg:overflow-y-auto lg:p-1.5"
                data-testid="where-places"
              >
                {data.places.map((place, i) => (
                  <PlaceCard
                    key={place.ref}
                    place={place}
                    number={i + 1}
                    name={nameOf(place)}
                    kind={place.kindText ?? (place.kind ? tKinds(place.kind as 'beach') : null)}
                    choose={answerWith(answers, 'area', place.ref)}
                    selected={selected === place.ref}
                    onSelect={() => setSelected(place.ref)}
                  />
                ))}
              </ol>
            </section>
            <div className="order-1 min-w-0 lg:order-2">
              <ResultsMap
                pins={pins}
                center={data.center}
                selectedId={selected}
                onSelect={showCard}
                only={MAP_OF[data.source]}
                className="lg:h-[39rem]"
              />
            </div>
          </div>
          {data.source === 'google' ? (
            <GoogleSource />
          ) : data.source === 'tripadvisor' ? (
            <TripadvisorSource />
          ) : (
            <OsmAttribution />
          )}
        </>
      ) : data ? (
        <EmptyState
          size="compact"
          icon={Search}
          title={t('none', { what })}
          hint={t(answers.near ? 'noneHint' : 'noneAnywhereHint')}
          action={
            answers.near ? (
              <Button variant="outline" onClick={() => explore(undefined)}>
                {t('lookEverywhere')}
              </Button>
            ) : undefined
          }
        />
      ) : null}

      {answers.near && ready ? (
        <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
          <StepLink to={answerWith(answers, 'area', answers.near)} data-testid="where-around">
            {t('around', {
              town: here ? (town?.name ?? t('me')) : cityName(answers.near, locale),
            })}
            <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
          </StepLink>
        </Button>
      ) : null}
    </div>
  );
}

function PlaceCard({
  place,
  number,
  name,
  kind,
  choose,
  selected,
  onSelect,
}: {
  place: Place;
  number: number;
  name: string;
  kind: string | null;
  /** The answers once this place is chosen. */
  choose: PlannerAnswers;
  selected: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations('Planner.where');
  const locale = useLocale() as Locale;
  const facts = [
    kind,
    place.km === null ? null : t('km', { km: formatNumber(place.km, locale) }),
  ].filter(Boolean);
  const link =
    'inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline';
  return (
    <li
      id={cardId(place.ref)}
      // The pointer and the keyboard both light the pin of the card they are on.
      onMouseEnter={onSelect}
      onFocus={onSelect}
      onClick={onSelect}
      className={cn(
        'scroll-m-2 overflow-hidden rounded-2xl border bg-card shadow-card transition-[border-color,box-shadow]',
        selected ? 'border-highlight ring-3 ring-highlight/35' : 'border-border/70',
      )}
      data-testid="where-place"
      data-selected={selected}
    >
      <PlacePhoto place={place} />
      <div className="space-y-2 p-4">
        <div className="flex items-start gap-3">
          <span className="relative flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <PlaceIcon kind={place.kind ?? ''} className="size-5" />
            <span
              aria-hidden="true"
              className="absolute -end-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full border-2 border-card bg-highlight text-xs font-bold text-highlight-foreground"
            >
              {number}
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-sans leading-snug font-semibold">
              <bdi>{name}</bdi>
            </h3>
            <p className="text-sm text-muted-foreground">{facts.join(' · ')}</p>
          </div>
          {place.readyPlan ? (
            <Badge variant="success" data-testid="ready-plan">
              <Route aria-hidden="true" />
              {t('readyPlan')}
            </Badge>
          ) : (
            <Badge variant="neutral" data-testid="no-plan">
              {t('noPlan')}
            </Badge>
          )}
        </div>
        {place.rating !== null ? (
          <RatingLine rating={{ average: place.rating, count: place.ratings }} />
        ) : null}
        {place.address ? (
          <p className="flex items-start gap-1.5 text-sm">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <bdi>{place.address}</bdi>
          </p>
        ) : null}
        {place.point ? null : (
          <p
            className="flex items-start gap-1.5 text-sm text-muted-foreground"
            data-testid="no-position"
          >
            <MapPinOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {t('noPosition')}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-4">
          {place.phone ? (
            <a href={`tel:${place.phone.replace(/[^\d+]/g, '')}`} className={link}>
              <Phone className="size-4" aria-hidden="true" />
              <span dir="ltr">{place.phone}</span>
            </a>
          ) : null}
          {place.website ? (
            <a href={place.website} target="_blank" rel="noreferrer nofollow" className={link}>
              <Globe className="size-4" aria-hidden="true" />
              {t('website')}
            </a>
          ) : null}
          {place.tripadvisorUrl ? <TripadvisorLink url={place.tripadvisorUrl} /> : null}
        </div>
        {place.ref.startsWith('google:') && place.ratings > 0 ? (
          <GoogleReviews googleId={place.ref.slice('google:'.length)} />
        ) : null}
        <Button asChild className="w-full">
          <StepLink to={choose} aria-label={t('chooseNamed', { name })} data-testid="where-choose">
            <Check aria-hidden="true" />
            {t('choose')}
          </StepLink>
        </Button>
      </div>
    </li>
  );
}

/** Its own photo or nothing: never the photo of something else. */
function PlacePhoto({ place }: { place: Place }) {
  const t = useTranslations('Planner.where');
  const [broken, setBroken] = useState(false);
  const { photo } = place;
  if (!photo || broken) return null;
  if (photo.from === 'team') {
    return (
      <figure className="relative h-40 bg-muted">
        <MediaImage
          media={photo.media}
          url={null}
          slot="card"
          sizes="(min-width: 1024px) 27rem, 100vw"
          className="object-cover"
        />
        {photo.credit ? <PhotoCredit>{photo.credit}</PhotoCredit> : null}
      </figure>
    );
  }
  return (
    <figure className="relative h-40 bg-muted">
      {/* eslint-disable-next-line @next/next/no-img-element -- neither Google nor Tripadvisor lets us store its photos, so no optimizer of ours may */}
      <img
        src={photo.url}
        alt=""
        loading="lazy"
        onError={() => setBroken(true)}
        referrerPolicy="no-referrer"
        className="size-full object-cover"
      />
      {photo.from === 'tripadvisor' ? (
        <PhotoCredit>
          <span translate="no">Tripadvisor</span>
        </PhotoCredit>
      ) : photo.authors.length > 0 ? (
        <PhotoCredit>
          {t('photoBy')}{' '}
          {photo.authors.map(({ name, url }, i) => (
            <span key={i}>
              {i > 0 ? ', ' : null}
              {url ? (
                <a href={url} target="_blank" rel="noreferrer" className="underline">
                  {name}
                </a>
              ) : (
                name
              )}
            </span>
          ))}
        </PhotoCredit>
      ) : null}
    </figure>
  );
}

function PhotoCredit({ children }: { children: React.ReactNode }) {
  return (
    <figcaption className="absolute end-0 bottom-0 max-w-full truncate rounded-ss-lg bg-black/65 px-2 py-0.5 text-xs text-white">
      {children}
    </figcaption>
  );
}

function ExplorerSkeleton({ label }: { label: string }) {
  return (
    <div role="status" className="grid gap-4 lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)]">
      <span className="sr-only">{label}</span>
      <div className="order-2 space-y-3 lg:order-1">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-44 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="order-1 h-72 rounded-2xl sm:h-96 lg:order-2 lg:h-[39rem]" />
    </div>
  );
}
