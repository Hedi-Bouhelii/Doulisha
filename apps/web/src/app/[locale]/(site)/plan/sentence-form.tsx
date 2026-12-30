'use client';

import {
  answersFromSentence,
  answersToQuery,
  readPlannerAnswers,
  type PlannerAnswers,
} from '@doulisha/templates';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/**
 * REC-02: "or describe it in your words". The sentence is read here, in the
 * browser, and only the answers it gives go into the address.
 */
export function SentenceForm({
  answers,
  onAnswers,
}: {
  answers: PlannerAnswers;
  onAnswers: (answers: PlannerAnswers) => void;
}) {
  const t = useTranslations('Planner.flow.sentence');
  const [sentence, setSentence] = useState('');
  const [unknown, setUnknown] = useState(false);

  function read(event: FormEvent) {
    event.preventDefault();
    if (!sentence.trim()) return;
    const found = answersFromSentence(sentence);
    if (!answersToQuery(found)) {
      setUnknown(true);
      return;
    }
    onAnswers(readPlannerAnswers({ ...answers, ...found }));
  }

  return (
    <form onSubmit={read} className="max-w-2xl space-y-2">
      <label htmlFor="planner-sentence" className="text-sm font-semibold">
        {t('label')}
      </label>
      <div className="flex gap-2">
        <Input
          id="planner-sentence"
          value={sentence}
          onChange={(e) => {
            setSentence(e.target.value);
            setUnknown(false);
          }}
          maxLength={300}
          dir="auto"
          placeholder={t('placeholder')}
          enterKeyHint="search"
          autoComplete="off"
          aria-describedby="planner-sentence-status"
          data-testid="planner-sentence"
        />
        <Button type="submit" size="icon" aria-label={t('submit')} className="shrink-0">
          <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
        </Button>
      </div>
      <p id="planner-sentence-status" role="status" className="text-sm text-muted-foreground">
        {unknown ? t('unknown') : null}
      </p>
    </form>
  );
}
