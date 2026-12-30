'use client';

import { getDirection, locales, type Locale } from '@doulisha/i18n';
import {
  CHOICES,
  INTENT_ACTIVITIES,
  PLANNER_INTENTS,
  type PlannerIntent,
  type PlannerQuestion,
} from '@doulisha/templates';
import { useMutation } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { answerText } from '@/lib/planner-text';
import { useTRPC } from '@/trpc/client';

/** The one intent a question about activities belongs to. */
const ownIntent = ({ field, intents }: PlannerQuestion) =>
  field === 'activity' && intents.length === 1 && intents[0] !== 'surprise' ? intents[0] : null;

/** REC-03: the words, the order, the intents and the choices of one question. */
export function QuestionEditor({ question }: { question: PlannerQuestion }) {
  const { key, field } = question;
  const t = useTranslations('AdminPlanner');
  const tPlanner = useTranslations('Planner');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const [draft, setDraft] = useState(question);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const update = useMutation(useTRPC().admin.updatePlannerQuestion.mutationOptions());

  // Activities are only offered under their own intent.
  const intent = ownIntent(question);
  const offered: readonly string[] = intent ? INTENT_ACTIVITIES[intent] : CHOICES[field];
  // The chosen ones keep their order; the others wait at the end.
  const choices = [...new Set([...question.choices, ...offered])];

  const toggle = <T extends string>(list: T[], value: T, order: readonly T[]) =>
    list.includes(value)
      ? list.filter((item) => item !== value)
      : order.filter((item) => item === value || list.includes(item));

  async function save() {
    setMessage(null);
    try {
      const { sort, intents, text, choices: chosen, isActive } = draft;
      await update.mutateAsync({ key, sort, intents, text, choices: chosen, isActive });
      setMessage({ ok: true, text: t('saved') });
      router.refresh();
    } catch (error) {
      setMessage({ ok: false, text: errorMessage(error) });
    }
  }

  return (
    <details
      className="rounded-2xl border border-border/70 bg-card shadow-card"
      data-testid={`question-${key}`}
    >
      <summary className="flex min-h-14 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 sm:px-5">
        <span className="font-semibold">{question.text[locale]}</span>
        <span className="text-sm text-muted-foreground">
          {t(`fields.${field}`)}
          {intent ? ` · ${answerText(tPlanner, locale, 'intent', intent)}` : ''}
        </span>
        {question.isActive ? (
          <Badge variant="success" dot>
            {t('inUse')}
          </Badge>
        ) : null}
      </summary>
      <div className="space-y-5 border-t border-border/70 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <div className="flex min-h-11 items-center gap-3">
            <Switch
              id={`active-${key}`}
              checked={draft.isActive}
              onCheckedChange={(isActive) => setDraft({ ...draft, isActive })}
            />
            <Label htmlFor={`active-${key}`}>{t('inUse')}</Label>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor={`sort-${key}`}>{t('order')}</Label>
            <Input
              id={`sort-${key}`}
              type="number"
              min={0}
              max={1000}
              value={draft.sort}
              onChange={(e) => setDraft({ ...draft, sort: Number(e.target.value) })}
              className="w-24"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {locales.map((language) => (
            <div key={language} className="space-y-1.5">
              <Label htmlFor={`text-${key}-${language}`}>{t(`text.${language}`)}</Label>
              <Input
                id={`text-${key}-${language}`}
                lang={language}
                dir={getDirection(language)}
                maxLength={80}
                value={draft.text[language]}
                onChange={(e) =>
                  setDraft({ ...draft, text: { ...draft.text, [language]: e.target.value } })
                }
              />
            </div>
          ))}
        </div>
        {intent ? null : (
          <Options
            legend={t('intents')}
            options={PLANNER_INTENTS.map((value) => ({
              value,
              label: answerText(tPlanner, locale, 'intent', value),
            }))}
            chosen={draft.intents}
            onToggle={(value: PlannerIntent) =>
              setDraft({ ...draft, intents: toggle(draft.intents, value, PLANNER_INTENTS) })
            }
          />
        )}
        {choices.length > 0 ? (
          <Options
            legend={t('choices')}
            options={choices.map((value) => ({
              value,
              label: answerText(tPlanner, locale, field, value),
            }))}
            chosen={draft.choices}
            onToggle={(value) =>
              setDraft({ ...draft, choices: toggle(draft.choices, value, choices) })
            }
          />
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={() => void save()} disabled={update.isPending}>
            {t('save')}
          </Button>
          {message ? (
            <p
              role={message.ok ? 'status' : 'alert'}
              className={`text-sm ${message.ok ? 'text-success' : 'text-destructive'}`}
            >
              {message.text}
            </p>
          ) : null}
        </div>
      </div>
    </details>
  );
}

function Options<T extends string>({
  legend,
  options,
  chosen,
  onToggle,
}: {
  legend: string;
  options: { value: T; label: string }[];
  chosen: T[];
  onToggle: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-4">
        {options.map(({ value, label }) => (
          <label key={value} className="flex min-h-11 items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={chosen.includes(value)}
              onChange={() => onToggle(value)}
              className="size-5 shrink-0 accent-[var(--primary)]"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
