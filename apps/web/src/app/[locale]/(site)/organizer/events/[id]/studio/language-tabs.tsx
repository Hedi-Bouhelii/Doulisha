'use client';

import { type Locale, locales } from '@doulisha/i18n';
import { useTranslations } from 'next-intl';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const NAMES: Record<Locale, string> = { ar: 'العربية', fr: 'Français', en: 'English' };

/** Language of the poster or the captions, which need not be the one of the screen. */
export function LanguageTabs({
  value,
  onChange,
  testId,
}: {
  value: Locale;
  onChange: (locale: Locale) => void;
  testId: string;
}) {
  const t = useTranslations('Studio');
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as Locale)}>
      <TabsList aria-label={t('language')}>
        {locales.map((locale) => (
          <TabsTrigger key={locale} value={locale} data-testid={`${testId}-${locale}`}>
            {NAMES[locale]}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
