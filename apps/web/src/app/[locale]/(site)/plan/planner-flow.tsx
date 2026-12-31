'use client';

import { toTunisInput, type Locale } from '@doulisha/i18n';
import {
  anchorOf,
  answersFromQuery,
  answerWith,
  askAgain,
  PLANNER_INTENTS,
  plannerStep,
  readPlannerAnswers,
  skipQuestion,
  stepBack,
  type AnswerField,
  type PlannerAnswers,
  type PlannerQuestion,
} from '@doulisha/templates';
import { ArrowLeft, ArrowRight, CalendarDays, RotateCcw, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { IntentTile, intentGrid, intentTileClass } from '@/components/doulisha/intent-tile';
import { activityIcons } from '@/components/doulisha/planner-icons';
import { Button } from '@/components/ui/button';
import { ANSWERED, answerText, type AnsweredField } from '@/lib/planner-text';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';

import { PlannerResults } from './planner-results';
import { SentenceForm } from './sentence-form';
import { goTo, StepLink } from './step-link';
import { usePlanActions } from './use-plan-actions';
import { useCountedSteps } from './use-planner-count';
import type { Position } from './locate-button';
import { PlannerVisual, type Preview } from './planner-visual';
import { WhereExplorer } from './where-explorer';

/** Kept while the tab is open, so coming back to the results does not ask again. Never stored or sent elsewhere. */
let lastPosition: Position | null = null;

/** REC-01: intent, up to four questions, the place last, then the results. */
export function PlannerFlow({
  bank,
  isMember,
  hasAi,
}: {
  bank: PlannerQuestion[];
  isMember: boolean;
  /** A sentence the word lists do not understand can go to the AI. */
  hasAi: boolean;
}) {
  const t = useTranslations('Planner.flow');
  const locale = useLocale() as Locale;
  const params = useSearchParams();
  const tPlanner = useTranslations('Planner');
  const [position, setPosition] = useState(lastPosition);
  const [preview, setPreview] = useState<Preview | null>(null);
  const answers = answersFromQuery(Object.fromEntries(params));
  const anchorKind = anchorOf(answers.area)?.kind;
  // Reading a place of Tripadvisor spends a small quota: the results do it, once.
  const anchored = anchorKind !== undefined && anchorKind !== 'tripadvisor';
  const anchor = useQuery({
    ...useTRPC().planner.anchor.queryOptions({ area: answers.area ?? '' }),
    enabled: anchored,
    staleTime: Infinity,
  });
  const textOf = (field: AnsweredField, value: string) =>
    field === 'area' && anchored && anchor.data?.name
      ? t('around', { name: anchor.data.name })
      : answerText(tPlanner, locale, field, value);
  const step = plannerStep(answers, bank);
  const back = stepBack(answers, bank);
  const actions = usePlanActions(isMember, answers);
  useCountedSteps(answers, bank);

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

  const given = ANSWERED.flatMap((field) => {
    const value = answers[field];
    return value ? [{ field, text: textOf(field, value) }] : [];
  });

  const top =
    // A sentence may give the day and the town, and still not what to do.
    step.kind === 'intent' && given.length === 0 ? null : (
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
          {step.kind === 'question' ? <Progress index={step.index + 1} total={step.total} /> : null}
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
        {anchored && anchor.data === null ? (
          <p className="text-sm text-muted-foreground" role="status">
            {t('anchorGone')}
          </p>
        ) : null}
      </nav>
    );

  const heading = (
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
  );

  const skip =
    step.kind === 'question' ? (
      <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
        <StepLink to={skipQuestion(answers, step.question.field)} data-testid="planner-skip">
          {step.question.field === 'area' ? t('anywhere') : t('skip')}
          <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
        </StepLink>
      </Button>
    ) : null;

  // Where: the places take the left half, the map the right one.
  if (step.kind === 'question' && step.question.field === 'area') {
    return (
      <div className="space-y-6">
        {top}
        {heading}
        <WhereExplorer answers={answers} position={position} onPosition={remember} />
        {skip}
      </div>
    );
  }
  if (step.kind !== 'results') {
    const field = step.kind === 'question' ? step.question.field : 'intent';
    const show = (value: string) => setPreview({ field, value });
    return (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
        <PlannerVisual answers={answers} field={field} preview={preview} />
        <div
          className="min-w-0 space-y-6"
          onMouseLeave={() => setPreview(null)}
          data-testid="planner-form"
        >
          {top}
          {heading}
          {step.kind === 'intent' ? (
            <>
              <IntentTiles answers={answers} onLook={show} />
              <SentenceForm
                answers={answers}
                hasAi={hasAi}
                onAnswers={(found) => {
                  goTo(found, locale);
                  title.current?.focus({ preventScroll: true });
                }}
              />
            </>
          ) : (
            <Choices
              key={step.question.key}
              field={step.question.field}
              choices={step.question.choices}
              answers={answers}
              onLook={show}
              onDay={(day) => goTo(answerWith(answers, 'when', day), locale)}
            />
          )}
          {skip}
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      {top}
      {heading}
      <PlannerResults
        answers={answers}
        position={position}
        onPosition={remember}
        actions={actions}
      />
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

function IntentTiles({
  answers,
  onLook,
}: {
  answers: PlannerAnswers;
  onLook: (intent: string) => void;
}) {
  const t = useTranslations('Planner');
  return (
    <ul className={cn(intentGrid, 'lg:grid-cols-2 xl:grid-cols-3')}>
      {PLANNER_INTENTS.map((intent, i) => (
        <li key={intent}>
          <StepLink
            to={answerWith(answers, 'intent', intent)}
            onMouseEnter={() => onLook(intent)}
            onFocus={() => onLook(intent)}
            data-testid={`intent-${intent}`}
            className={intentTileClass(intent)}
          >
            <IntentTile intent={intent} label={t(`intents.${intent}`)} priority={i < 4} />
          </StepLink>
        </li>
      ))}
    </ul>
  );
}

function Choices({
  field,
  choices,
  answers,
  onLook,
  onDay,
}: {
  field: AnswerField;
  choices: string[];
  answers: PlannerAnswers;
  onLook: (choice: string) => void;
  onDay: (day: string) => void;
}) {
  const t = useTranslations('Planner.flow');
  const tPlanner = useTranslations('Planner');
  const locale = useLocale() as Locale;
  const today = toTunisInput(new Date()).slice(0, 10);
  return (
    <ul className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 xl:grid-cols-3">
      {choices.map((choice) => {
        const Icon = field === 'activity' ? activityIcons[choice as 'hiking'] : null;
        return (
          <li key={choice}>
            <StepLink
              to={answerWith(answers, field, choice)}
              onMouseEnter={() => onLook(choice)}
              onFocus={() => onLook(choice)}
              data-testid={`choice-${choice}`}
              className="flex h-full min-h-16 items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 font-semibold shadow-card transition-[border-color,box-shadow] hover:border-primary/35 hover:shadow-raised"
            >
              {Icon ? <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" /> : null}
              <span className="min-w-0 leading-snug">
                {answerText(tPlanner, locale, field, choice)}
              </span>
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
