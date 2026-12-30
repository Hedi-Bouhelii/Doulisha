'use client';

import { answersFromSentence, readPlannerAnswers } from '@doulisha/templates';
import { MapPin, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { FormEvent } from 'react';

import { planHref } from '@/app/[locale]/(site)/plan/plan-href';
import { useRouter } from '@/i18n/navigation';

/**
 * The home search bar (cahier 3.1): a sentence that says what to do opens the
 * Planner with its answers; other words search the trips. Without scripts it
 * is a plain search form.
 */
export function HomeSearch({
  action,
  cities,
}: {
  action: string;
  /** Spelling of the filter and name in the reader's language. */
  cities: { value: string; label: string }[];
}) {
  const t = useTranslations('Home');
  const router = useRouter();

  function read(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget);
    const city = String(data.get('city') ?? '');
    const found = answersFromSentence(String(data.get('q') ?? ''));
    if (!found.intent) return;
    event.preventDefault();
    router.push(planHref(readPlannerAnswers({ ...found, ...(city && { area: city }) })));
  }

  return (
    <form
      action={action}
      role="search"
      onSubmit={read}
      className="mt-6 flex max-w-2xl items-center gap-1 rounded-full border border-white/40 bg-card p-1.5 shadow-overlay"
    >
      <label className="flex min-w-0 flex-1 items-center gap-2 ps-4">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">{t('searchPlaceholder')}</span>
        <input
          name="q"
          type="search"
          maxLength={300}
          placeholder={t('searchPlaceholder')}
          className="h-11 w-full min-w-0 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
          data-testid="home-search"
        />
      </label>
      <label className="hidden items-center gap-1.5 border-s border-border ps-3 sm:flex">
        <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">{t('searchCity')}</span>
        <select
          name="city"
          defaultValue=""
          className="h-11 max-w-40 bg-transparent pe-2 text-sm text-foreground outline-none"
        >
          <option value="">{t('anyCity')}</option>
          {cities.map((city) => (
            <option key={city.value} value={city.value}>
              {city.label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        aria-label={t('searchButton')}
        className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:px-5"
      >
        <Search className="size-5" aria-hidden="true" />
        <span className="hidden sm:inline">{t('searchButton')}</span>
      </button>
    </form>
  );
}
