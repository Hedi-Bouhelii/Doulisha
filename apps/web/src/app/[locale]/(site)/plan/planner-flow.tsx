'use client';

import { cityName, formatDate, toTunisInput, type Locale } from '@doulisha/i18n';
import {
  answersFromQuery,
  answerWith,
  askAgain,
  HERE,
  PLANNER_INTENTS,
  plannerStep,
  readPlannerAnswers,
  skipQuestion,
  stepBack,
  type AnswerField,
  type PlannerAnswers,
  type PlannerIntent,
  type PlannerQuestion,
} from '@doulisha/templates';
import { ArrowLeft, ArrowRight, CalendarDays, RotateCcw, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { accentOf } from '@/components/doulisha/category-icon';
import { activityIcons, intentIcons } from '@/components/doulisha/planner-icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { PlannerResults } from './planner-results';
import { goTo, StepLink } from './step-link';
import { WhereStep, type Position } from './where-step';

/** Kept while the tab is open, so coming back to the results does not ask again. Never stored or sent elsewhere. */
let lastPosition: Position | null = null;

const FIELDS = ['intent', 'activity', 'when', 'who', 'level', 'budget', 'area'] as const;

const tilePhotos: Partial<Record<PlannerIntent, string>> = {
  sport: 'beach-volleyball',
  nature: 'zaghouan-sunset-hike',
  food: 'traditional-cooking',
  culture: 'djerba-getaway',
  relax: 'rtiba-hike',
  night: 'live-music-night',
  surprise: 'desert-escape',
};

/** The words of an answer, for its choice and for the chip at the top. */
function useAnswerText() {
  const t = useTranslations('Planner');
  const locale = useLocale() as Locale;
  return (field: (typeof FIELDS)[number], value: string): string => {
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
        return value === HERE ? t('flow.here') : cityName(value, locale);
    }
  };
}

/** REC-01: intent, up to four questions, the place last, then the results. */
export function PlannerFlow({ bank }: { bank: PlannerQuestion[] }) {
  const t = useTranslations('Planner.flow');
  const locale = useLocale() as Locale;
  const params = useSearchParams();
  const textOf = useAnswerText();
  const [position, setPosition] = useState(lastPosition);
  const answers = answersFromQuery(Object.fromEntries(params));
  const step = plannerStep(answers, bank);
  const back = stepBack(answers, bank);

  // A new step is announced: the focus moves to its title.
  const title = useRef<HTMLHeadingElement>(null);
  const stepKey = step.kind === 'question' ? step.question.key : step.kind;
  const shown = useRef(stepKey);
  useEffect(() => {
    if (shown.current === stepKey) return;
    shown.current = stepKey;
    title.current?.focus({ preventScroll: true });
  }, [stepKey]);

  function remember(found: Position) {
    lastPosition = found;
    setPosition(found);
  }

  const given = FIELDS.flatMap((field) => {
    const value = answers[field];
    return value ? [{ field, text: textOf(field, value) }] : [];
  });

  return (
    <div className="space-y-6">
      {step.kind === 'intent' ? null : (
        <nav className="space-y-4" aria-label={t('yourAnswers')}>
          <div className="flex items-center justify-between gap-2">
            {back ? (
              <Button asChild variant="ghost" className="-ms-3">
                <StepLink to={back}>
                  <ArrowLeft className="rtl:rotate-180" aria-hidden="true" />
                  {t('back')}
                </StepLink>
              </Button>
            ) : null}
            {step.kind === 'question' ? (
              <Progress index={step.index + 1} total={step.total} />
            ) : null}
            <Button asChild variant="ghost" className="-me-3">
              <StepLink to={readPlannerAnswers({})}>
                <RotateCcw aria-hidden="true" />
                {t('startOver')}
              </StepLink>
            </Button>
          </div>
          <ul className="flex flex-wrap gap-2" data-testid="planner-answers">
            {given.map(({ field, text }) => (
              <li key={field}>
                <StepLink
                  to={askAgain(answers, field)}
                  aria-label={t('change', { answer: text })}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary-soft px-4 text-sm font-medium text-primary transition-colors hover:bg-primary-soft/70"
                  data-testid={`answer-${field}`}
                >
                  {text}
                  <X className="size-3.5" aria-hidden="true" />
                </StepLink>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <header className="space-y-2">
        <h1
          ref={title}
          tabIndex={-1}
          className="font-display text-3xl leading-tight font-bold tracking-tight text-balance outline-none sm:text-4xl"
          data-testid="planner-title"
        >
          {step.kind === 'intent'
            ? t('title')
            : step.kind === 'question'
              ? step.question.text[locale]
              : t('resultsTitle')}
        </h1>
        {step.kind === 'intent' ? (
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">{t('lead')}</p>
        ) : null}
      </header>

      {step.kind === 'intent' ? <IntentTiles answers={answers} /> : null}
      {step.kind === 'question' ? (
        <>
          {step.question.field === 'area' ? (
            <WhereStep
              answers={answers}
              onPosition={(found) => {
                remember(found);
                goTo(answerWith(answers, 'area', HERE), locale);
              }}
            />
          ) : (
            <Choices
              key={step.question.key}
              field={step.question.field}
              choices={step.question.choices}
              answers={answers}
              onDay={(day) => goTo(answerWith(answers, 'when', day), locale)}
            />
          )}
          <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
            <StepLink to={skipQuestion(answers, step.question.field)} data-testid="planner-skip">
              {step.question.field === 'area' ? t('anywhere') : t('skip')}
              <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
            </StepLink>
          </Button>
        </>
      ) : null}
      {step.kind === 'results' ? (
        <PlannerResults answers={answers} position={position} onPosition={remember} />
      ) : null}
    </div>
  );
}

/** Dots, not a percentage; the words are for screen readers. */
function Progress({ index, total }: { index: number; total: number }) {
  const t = useTranslations('Planner.flow');
  return (
    <p className="flex items-center gap-1.5" data-testid="planner-progress">
      <span className="sr-only">{t('progress', { index, total })}</span>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cn('h-2 rounded-full', i < index ? 'w-4 bg-primary' : 'w-2 bg-border')}
        />
      ))}
    </p>
  );
}

function IntentTiles({ answers }: { answers: PlannerAnswers }) {
  const t = useTranslations('Planner');
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {PLANNER_INTENTS.map((intent, i) => {
        const Icon = intentIcons[intent];
        const photo = tilePhotos[intent];
        return (
          <li key={intent}>
            <StepLink
              to={answerWith(answers, 'intent', intent)}
              data-testid={`intent-${intent}`}
              className={cn(
                'group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl p-3.5 shadow-card transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-raised',
                photo ? 'text-white' : accentOf('kids').tile,
              )}
            >
              {photo ? (
                <>
                  <Image
                    src={`/images/events/${photo}.webp`}
                    alt=""
                    fill
                    priority={i < 4}
                    sizes="(min-width: 1024px) 240px, 46vw"
                    className="-z-10 object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/25 to-black/5" />
                </>
              ) : null}
              <Icon className="mb-1 size-6" aria-hidden="true" />
              <span className="text-base leading-tight font-semibold">
                {t(`intents.${intent}`)}
              </span>
            </StepLink>
          </li>
        );
      })}
    </ul>
  );
}

function Choices({
  field,
  choices,
  answers,
  onDay,
}: {
  field: AnswerField;
  choices: string[];
  answers: PlannerAnswers;
  onDay: (day: string) => void;
}) {
  const t = useTranslations('Planner.flow');
  const textOf = useAnswerText();
  const today = toTunisInput(new Date()).slice(0, 10);
  return (
    <ul className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 lg:grid-cols-3">
      {choices.map((choice) => {
        const Icon = field === 'activity' ? activityIcons[choice as 'hiking'] : null;
        return (
          <li key={choice}>
            <StepLink
              to={answerWith(answers, field, choice)}
              data-testid={`choice-${choice}`}
              className="flex h-full min-h-16 items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 font-semibold shadow-card transition-[border-color,box-shadow] hover:border-primary/35 hover:shadow-raised"
            >
              {Icon ? <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" /> : null}
              <span className="min-w-0 leading-snug">{textOf(field, choice)}</span>
            </StepLink>
          </li>
        );
      })}
      {field === 'when' ? (
        <li>
          <label className="flex h-full min-h-16 flex-col justify-center gap-1 rounded-2xl border border-border/70 bg-card px-4 py-2.5 shadow-card">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <CalendarDays className="size-4 text-primary" aria-hidden="true" />
              {t('pickDate')}
            </span>
            <input
              type="date"
              min={today}
              className="w-full min-w-0 bg-transparent text-sm outline-none"
              // Typed digit by digit, the year is in the past until it is complete.
              onChange={(e) => {
                if (e.target.value >= today) onDay(e.target.value);
              }}
              data-testid="planner-date"
            />
          </label>
        </li>
      ) : null}
    </ul>
  );
}
