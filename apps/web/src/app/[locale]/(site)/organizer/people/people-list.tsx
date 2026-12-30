'use client';

import { formatDate, type Locale } from '@doulisha/i18n';
import { MailCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { plainText } from '@/lib/plain-text';
import type { RouterOutputs } from '@/trpc/types';

type Person = RouterOutputs['organizer']['pastPeople']['people'][number];

const PAGE = 50;

export function PeopleList({
  people,
  withoutContact,
}: {
  people: Person[];
  withoutContact: number;
}) {
  const t = useTranslations('PastPeople');
  const locale = useLocale() as Locale;
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);
  const needle = plainText(query.trim());
  const found = needle ? people.filter((p) => plainText(p.name).includes(needle)) : people;
  return (
    <section className="space-y-4" aria-label={t('title')}>
      <Input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setShown(PAGE);
        }}
        placeholder={t('search')}
        aria-label={t('search')}
        className="h-12"
        data-testid="people-search"
      />
      {found.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('nobody')}</p>
      ) : (
        <ul className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
          {found.slice(0, shown).map((person) => (
            <li key={person.id} className="space-y-1.5 p-4 sm:px-5" data-testid="past-person">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <p dir="auto" className="min-w-0 truncate font-semibold">
                  {person.name}
                </p>
                <Badge variant="neutral">{t('trips', { count: person.trips })}</Badge>
                {person.missed > 0 ? (
                  <Badge variant="warning">{t('missed', { count: person.missed })}</Badge>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">
                {t('last', {
                  title: `\u2068${person.last.title}\u2069`,
                  date: formatDate(person.last.startsAt, locale),
                })}
              </p>
              {person.agreed ? (
                <p className="flex items-center gap-1.5 text-xs font-medium text-success">
                  <MailCheck className="size-3.5" aria-hidden="true" />
                  {t('agreed')}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {found.length > shown ? (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => setShown((n) => n + PAGE)}
        >
          {t('more')}
        </Button>
      ) : null}
      <div className="space-y-1 text-xs text-muted-foreground">
        <p>{t('missedHint')}</p>
        {withoutContact > 0 ? <p>{t('withoutContact', { count: withoutContact })}</p> : null}
      </div>
    </section>
  );
}
