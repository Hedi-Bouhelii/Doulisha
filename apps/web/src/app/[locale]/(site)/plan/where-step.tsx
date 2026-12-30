'use client';

import { cityName, cityNames, type Locale } from '@doulisha/i18n';
import { answerWith, RADII_KM, type PlannerAnswers } from '@doulisha/templates';
import { LocateFixed } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Field, NativeSelect } from '@/components/doulisha/form-field';
import { locate } from '@/components/doulisha/near-me';
import { Button } from '@/components/ui/button';

import { chipClass, goTo, StepLink } from './step-link';

export type Position = { lat: number; lng: number };

/** Towns people start from or go to most; the others are in the list. */
const QUICK_TOWNS = [
  'Tunis',
  'Bizerte',
  'Hammamet',
  'Sousse',
  'Sfax',
  'Djerba',
  'Tabarka',
  'Tozeur',
];

/** Step 3: around me, or a town, and how far. Never required: the flow also offers all of Tunisia. */
export function WhereStep({
  answers,
  onPosition,
}: {
  answers: PlannerAnswers;
  onPosition: (position: Position) => void;
}) {
  const t = useTranslations('Planner.flow');
  const locale = useLocale() as Locale;
  const names = cityNames('fr');
  const towns = names
    .map((name) => ({ name, label: cityName(name, locale) }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));
  return (
    <div className="space-y-6">
      <RadiusChips answers={answers} label={t('radius')} />
      <LocateButton onPosition={onPosition} />
      <ul className="flex flex-wrap gap-2">
        {QUICK_TOWNS.map((town) => (
          <li key={town}>
            <StepLink
              to={answerWith(answers, 'area', town)}
              className={chipClass(false)}
              data-testid={`town-${town}`}
            >
              {cityName(town, locale)}
            </StepLink>
          </li>
        ))}
      </ul>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const town = new FormData(e.currentTarget).get('town');
          if (typeof town === 'string' && town) goTo(answerWith(answers, 'area', town), locale);
        }}
      >
        <Field id="planner-town" label={t('city')} className="min-w-0 flex-1 sm:max-w-sm">
          <NativeSelect id="planner-town" name="town" defaultValue="" required>
            <option value="" disabled>
              {t('chooseCity')}
            </option>
            {towns.map(({ name, label }) => (
              <option key={name} value={name}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Button type="submit">{t('seeResults')}</Button>
      </form>
    </div>
  );
}

/** Asks for the position only when tapped (step 3). */
export function LocateButton({ onPosition }: { onPosition: (position: Position) => void }) {
  const t = useTranslations('Planner.flow');
  const [state, setState] = useState<'idle' | 'locating' | 'denied'>('idle');
  return (
    <div className="space-y-2">
      <Button
        type="button"
        size="lg"
        className="w-full sm:w-auto"
        disabled={state === 'locating'}
        onClick={() => {
          setState('locating');
          void locate().then((found) => {
            setState(found ? 'idle' : 'denied');
            if (found) onPosition(found);
          });
        }}
        data-testid="planner-locate"
      >
        <LocateFixed aria-hidden="true" />
        {state === 'locating' ? t('locating') : t('useLocation')}
      </Button>
      <p className="text-sm text-muted-foreground" role="status">
        {state === 'denied' ? t('locationDenied') : t('locationPrivacy')}
      </p>
    </div>
  );
}

export function RadiusChips({ answers, label }: { answers: PlannerAnswers; label: string }) {
  const t = useTranslations('Planner.flow');
  const current = answers.radiusKm ?? 50;
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex flex-wrap gap-2">
        {RADII_KM.map((radiusKm) => (
          <StepLink
            key={radiusKm}
            to={{ ...answers, radiusKm }}
            keepScroll
            aria-current={radiusKm === current ? 'true' : undefined}
            className={chipClass(radiusKm === current)}
            data-testid={`radius-${radiusKm}`}
          >
            {t(`radii.${String(radiusKm) as '15'}`)}
          </StepLink>
        ))}
      </div>
    </div>
  );
}
