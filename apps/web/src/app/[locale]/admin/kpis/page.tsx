import { formatNumber, formatPercent, type Locale } from '@doulisha/i18n';
import { getTranslations } from 'next-intl/server';

import { BackLink, PageHeader } from '@/components/doulisha/page';
import { resolveLocale } from '@/i18n/locale';
import { api } from '@/trpc/server';

/** ADM-02: the pilot's goals (cahier 15.2), then the last six months. */
export default async function AdminKpisPage({ params }: PageProps<'/[locale]/admin/kpis'>) {
  const locale = await resolveLocale(params);
  const t = await getTranslations('Kpis');
  const tAdmin = await getTranslations('Admin');
  const { goals, months, totalBookings, catalogPlaces } = await (await api()).admin.kpis();
  const current = months.at(-1)!;
  const number = (value: number) => formatNumber(value, locale);
  const share = (month: (typeof months)[number]) =>
    month.bookings > 0 ? month.onlineBookings / month.bookings : null;
  const currentShare = share(current);
  const tiles = [
    {
      key: 'activeOrganizers',
      period: t('thisMonth'),
      value: number(current.activeOrganizers),
      goal: number(goals.activeOrganizers),
      ratio: current.activeOrganizers / goals.activeOrganizers,
    },
    {
      key: 'tripsPublished',
      period: t('thisMonth'),
      value: number(current.tripsPublished),
      goal: number(goals.tripsPublished),
      ratio: current.tripsPublished / goals.tripsPublished,
    },
    {
      key: 'onlineShare',
      period: t('thisMonth'),
      value: currentShare === null ? '–' : formatPercent(currentShare, locale),
      goal: formatPercent(goals.onlineShare, locale),
      ratio: (currentShare ?? 0) / goals.onlineShare,
    },
    {
      key: 'bookings',
      period: t('sinceStart'),
      value: number(totalBookings),
      goal: number(goals.bookings),
      ratio: totalBookings / goals.bookings,
    },
  ] as const;
  const latestFirst = [...months].reverse();
  const columns = [
    'activeOrganizers',
    'tripsPublished',
    'bookings',
    'onlineShare',
    'privateTrips',
    'newAccounts',
  ] as const;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <BackLink href="/admin">{tAdmin('title')}</BackLink>
      <PageHeader title={t('title')} description={t('hint')} />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <li
            key={tile.key}
            className="flex flex-col rounded-2xl border border-border/70 bg-card p-4 shadow-card"
            data-testid={`kpi-${tile.key}`}
          >
            <p className="text-sm font-medium">{t(`names.${tile.key}`)}</p>
            <p className="text-xs text-muted-foreground">{tile.period}</p>
            <p className="mt-3 text-3xl font-semibold">{tile.value}</p>
            <div className="mt-auto pt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, Math.round(tile.ratio * 100))}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {t(tile.ratio >= 1 ? 'goalReached' : 'goal', { goal: tile.goal })}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <section aria-labelledby="by-month" className="mt-10">
        <h2 id="by-month" className="mb-4 font-sans text-lg font-semibold">
          {t('byMonth')}
        </h2>
        {/* Phones scroll the table sideways, not the page. */}
        <div
          className="overflow-x-auto rounded-2xl border border-border/70 bg-card"
          role="region"
          aria-labelledby="by-month"
          tabIndex={0}
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/70 text-start text-muted-foreground">
                <th scope="col" className="px-4 py-3 text-start font-medium">
                  {t('month')}
                </th>
                {columns.map((column) => (
                  <th key={column} scope="col" className="min-w-28 px-4 py-3 text-end font-medium">
                    {t(`names.${column}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {latestFirst.map((month) => {
                const online = share(month);
                return (
                  <tr key={month.month}>
                    <th scope="row" className="px-4 py-3 text-start font-medium whitespace-nowrap">
                      {monthName(month.month, locale)}
                    </th>
                    {columns.map((column) => (
                      <td key={column} className="px-4 py-3 text-end tabular-nums">
                        {column === 'onlineShare'
                          ? online === null
                            ? '–'
                            : formatPercent(online, locale)
                          : number(month[column])}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="definitions" className="mt-10 text-sm">
        <h2 id="definitions" className="mb-3 font-sans text-lg font-semibold">
          {t('definitions')}
        </h2>
        <ul className="space-y-1.5 text-muted-foreground">
          {(['activeOrganizers', 'bookings', 'onlineShare'] as const).map((key) => (
            <li key={key}>
              <span className="font-medium text-foreground">{t(`names.${key}`)}</span>{' '}
              {t(`explain.${key}`)}
            </li>
          ))}
          <li>{t('places', { count: catalogPlaces })}</li>
          <li>{t('planner')}</li>
        </ul>
      </section>
    </div>
  );
}

function monthName(month: string, locale: Locale) {
  // Tunisia's Arabic month names, Latin digits (as everywhere else on the site).
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-TN-u-nu-latn' : locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${month}-01T00:00:00Z`));
}
