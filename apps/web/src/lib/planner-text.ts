import { cityName, formatDate, type Locale } from '@doulisha/i18n';
import { anchorOf, HERE, type PlannerAnswers, type PlannerIntent } from '@doulisha/templates';
import type { useTranslations } from 'next-intl';

/** Answers in the order the Planner asks for them. */
export const ANSWERED = ['intent', 'activity', 'when', 'who', 'level', 'budget', 'area'] as const;
export type AnsweredField = (typeof ANSWERED)[number];

type PlannerTexts = ReturnType<typeof useTranslations<'Planner'>>;

/** The words of an answer: on its choice, on the chip at the top, in a plan's title. */
export function answerText(
  t: PlannerTexts,
  locale: Locale,
  field: AnsweredField,
  value: string,
): string {
  switch (field) {
    case 'intent':
      return t(`intents.${value as 'sport'}`);
    case 'activity':
      return t(`activities.${value as 'hiking'}`);
    case 'level':
      return t(`levels.${value as 'easy'}`);
    case 'who':
      return t(`flow.who.${value as 'solo'}`);
    case 'budget':
      return t(`flow.budgets.${value as 'free'}`);
    case 'when':
      return /^\d/.test(value)
        ? formatDate(new Date(`${value}T12:00:00+01:00`), locale)
        : t(`flow.when.${value as 'today'}`);
    case 'area':
      if (value === HERE) return t('flow.here');
      // Its name comes from the server (`planner.anchor`).
      return anchorOf(value) ? t('flow.aroundPlace') : cityName(value, locale);
  }
}

/** "Randonnée · Zaghouan": what a saved plan is about. */
export function planTitle(t: PlannerTexts, locale: Locale, answers: PlannerAnswers): string {
  const { intent, activity, area } = answers;
  const what = activity
    ? answerText(t, locale, 'activity', activity)
    : answerText(t, locale, 'intent', intent ?? 'surprise');
  return [what, area && answerText(t, locale, 'area', area)].filter(Boolean).join(' · ');
}

/** Demo photos of public/images/events; "With kids" has none yet (founder action 11c). */
export const intentPhotos: Partial<Record<PlannerIntent, string>> = {
  sport: 'beach-volleyball',
  nature: 'zaghouan-sunset-hike',
  food: 'traditional-cooking',
  culture: 'djerba-getaway',
  relax: 'rtiba-hike',
  night: 'live-music-night',
  surprise: 'desert-escape',
};
