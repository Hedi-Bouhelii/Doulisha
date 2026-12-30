'use client';

import {
  cityName,
  formatDate,
  formatEventDateTime,
  toTunisInput,
  type Locale,
} from '@doulisha/i18n';
import type { Activity, AnswerField, PlannerAnswers, PlannerIntent } from '@doulisha/templates';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Gauge, Users, Wallet } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';

import { activityIcons, intentIcons } from '@/components/doulisha/planner-icons';
import { activityPhotos } from '@/lib/activity-photos';
import { answerText, intentPhotos } from '@/lib/planner-text';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';

/** The choice under the pointer or the keyboard, before it is made. */
export interface Preview {
  field: 'intent' | AnswerField;
  value: string;
}

const DAY = 86_400_000;
const today = () => toTunisInput(new Date()).slice(0, 10);

/** The days an answer covers, as dates. */
function daysOf(when: string): Date[] {
  const at = (day: string) => new Date(`${day}T12:00:00+01:00`);
  const start = at(today());
  if (when === 'today') return [start];
  if (when === 'tomorrow') return [new Date(start.getTime() + DAY)];
  if (when !== 'weekend') return [at(when)];
  const weekday = start.getUTCDay();
  if (weekday === 0) return [start];
  const saturday = new Date(start.getTime() + (6 - weekday) * DAY);
  return [saturday, new Date(saturday.getTime() + DAY)];
}

/**
 * The left half of the questions: a picture of what is being chosen, and what
 * is known about it. It follows the choice under the pointer, then the answers.
 * An activity without a photo of its own shows its icon, never another picture.
 */
export function PlannerVisual({
  answers,
  field,
  preview,
}: {
  answers: PlannerAnswers;
  /** What is being asked. */
  field: Preview['field'];
  preview: Preview | null;
}) {
  const t = useTranslations('Planner');
  const locale = useLocale() as Locale;
  const looked = preview?.field === field ? preview.value : undefined;
  const intent = ((field === 'intent' && looked) || answers.intent) as PlannerIntent | undefined;
  const activity =
    field === 'intent' && looked
      ? undefined
      : (((field === 'activity' && looked) || answers.activity) as Activity | undefined);

  const photo = activity ? activityPhotos[activity] : undefined;
  const src = photo
    ? `/images/${photo.file}.webp`
    : !activity && intent && intentPhotos[intent]
      ? `/images/events/${intentPhotos[intent]}.webp`
      : !activity && !intent
        ? '/images/hero.webp'
        : null;
  const Icon = activity ? activityIcons[activity] : intentIcons[intent ?? 'surprise'];
  const title = activity
    ? answerText(t, locale, 'activity', activity)
    : intent
      ? answerText(t, locale, 'intent', intent)
      : t('visual.welcome');

  return (
    <aside
      aria-label={t('visual.label')}
      className="relative isolate flex min-h-52 flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-br from-primary to-primary/70 text-white shadow-raised sm:min-h-64 lg:sticky lg:top-24 lg:min-h-[34rem]"
      data-testid="planner-visual"
      data-about={activity ?? intent ?? ''}
    >
      {src ? (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="-z-20 object-cover motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
        />
      ) : (
        <Icon
          className="absolute end-6 top-6 -z-20 size-28 opacity-25 lg:size-56"
          strokeWidth={1}
          aria-hidden="true"
        />
      )}
      <div
        className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/50 to-black/10"
        aria-hidden="true"
      />
      <div className="space-y-4 p-5 sm:p-7">
        <p className="flex items-center gap-3 font-display text-2xl leading-tight font-bold sm:text-3xl">
          <Icon className="size-7 shrink-0" aria-hidden="true" />
          {title}
        </p>
        <About answers={answers} field={field} looked={looked} />
      </div>
      {photo?.credit ? (
        <p
          dir="ltr"
          className="absolute start-0 top-0 max-w-full truncate rounded-ee-xl bg-black/60 px-2.5 py-1 text-xs"
        >
          <a href={photo.credit.url} target="_blank" rel="noreferrer" className="hover:underline">
            {photo.credit.author} · {photo.credit.license}
          </a>
        </p>
      ) : null}
    </aside>
  );
}

const fieldIcons = { when: CalendarDays, who: Users, level: Gauge, budget: Wallet };

/** What helps to answer this question. Counts and trips come from the database. */
function About({
  answers,
  field,
  looked,
}: {
  answers: PlannerAnswers;
  field: Preview['field'];
  looked: string | undefined;
}) {
  const t = useTranslations('Planner');
  const locale = useLocale() as Locale;
  // One look at the trips per choice: the chosen day only sorts what is already here.
  const { intent, activity } = answers;
  const when = field === 'when' ? looked : answers.when;
  const outlook = useQuery({
    ...useTRPC().planner.outlook.queryOptions({
      answers: { intent, activity, when, refine: [], skipped: [] },
    }),
    enabled: Boolean(intent),
    staleTime: 5 * 60_000,
    placeholderData: (previous) => previous,
  });
  const { data } = outlook;

  if (field === 'when' && !looked) {
    return (
      <ul className="space-y-2" data-testid="visual-days">
        {(['today', 'tomorrow', 'weekend'] as const).map((day) => (
          <li key={day} className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
            <span className="font-semibold">
              {t(`flow.when.${day}`)}
              <span className="ms-2 font-normal text-white/80">
                {daysOf(day)
                  .map((date) => formatDate(date, locale))
                  .join(' – ')}
              </span>
            </span>
            {data ? <span>{t('visual.trips', { count: data[day] })}</span> : null}
          </li>
        ))}
      </ul>
    );
  }
  const Icon = fieldIcons[field as 'when'];
  const value = looked ?? (answers[field as 'who'] as string | undefined);
  const hint =
    field === 'who' || field === 'level' || field === 'budget'
      ? value
        ? t(`visual.${field}.${value}` as 'visual.who.solo')
        : t(`visual.${field}.ask`)
      : field === 'when' && looked
        ? daysOf(looked)
            .map((date) => formatDate(date, locale))
            .join(' – ')
        : field === 'intent' && !intent
          ? t('visual.welcomeHint')
          : null;
  return (
    <div className="space-y-3">
      {hint ? (
        <p className={cn('flex items-start gap-2 text-base leading-snug', !Icon && 'block')}>
          {Icon ? <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : null}
          {hint}
        </p>
      ) : null}
      {data && intent ? (
        <div className="space-y-2 text-sm">
          <p className="font-semibold">{t('visual.trips', { count: data.trips })}</p>
          {data.next.length > 0 ? (
            <ul className="space-y-1.5">
              {data.next.map((trip) => (
                <li key={trip.id} className="rounded-xl bg-white/15 px-3 py-2 backdrop-blur-sm">
                  <bdi className="block truncate font-medium">{trip.title}</bdi>
                  <span className="text-xs text-white/85">
                    {formatEventDateTime(trip.startsAt, locale)}
                    {trip.city ? ` · ${cityName(trip.city, locale)}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
