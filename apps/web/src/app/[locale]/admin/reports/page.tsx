import { formatEventDateTime, type Locale } from '@doulisha/i18n';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/doulisha/empty-state';
import { BackLink, PageHeader } from '@/components/doulisha/page';
import { Badge } from '@/components/ui/badge';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { api } from '@/trpc/server';
import type { RouterOutputs } from '@/trpc/types';

import { ReportActions } from './report-actions';

type Item = RouterOutputs['admin']['reports']['open'][number];

/** TRS-01: what members reported, one line per thing reported, then the latest answers. */
export default async function AdminReportsPage({ params }: PageProps<'/[locale]/admin/reports'>) {
  const locale = await resolveLocale(params);
  const t = await getTranslations('AdminTools');
  const tAdmin = await getTranslations('Admin');
  const { open, handled } = await (await api()).admin.reports();
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <BackLink href="/admin">{tAdmin('title')}</BackLink>
      <PageHeader title={t('reports')} description={t('reportsHint')} />
      <div className="mt-8">
        {open.length === 0 ? (
          <EmptyState icon={ShieldCheck} title={t('noReports')} />
        ) : (
          <ul className="space-y-3">
            {open.map((item) => (
              <Report key={item.targetId} item={item} locale={locale} open />
            ))}
          </ul>
        )}
      </div>
      {handled.length > 0 ? (
        <section aria-labelledby="handled" className="mt-10">
          <h2 id="handled" className="mb-4 font-sans text-lg font-semibold">
            {t('handled')}
          </h2>
          <ul className="space-y-3">
            {handled.map((item) => (
              <Report key={item.targetId} item={item} locale={locale} open={false} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

async function Report({ item, locale, open }: { item: Item; locale: Locale; open: boolean }) {
  const t = await getTranslations('AdminTools');
  const tSafety = await getTranslations('Safety');
  const { target } = item;
  return (
    <li
      className="space-y-3 rounded-2xl border border-border/70 bg-card p-4"
      data-testid="report-item"
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge variant="secondary">
          {t(`targets.${item.targetType === 'provider' ? 'organizer' : item.targetType}`)}
        </Badge>
        {target?.removed ? <Badge variant="outline">{t('removed')}</Badge> : null}
        {target?.author ? <bdi className="text-muted-foreground">{target.author}</bdi> : null}
      </div>
      <p className="line-clamp-6 break-words whitespace-pre-line" dir="auto">
        {target?.text ?? t('gone')}
      </p>
      {target?.href ? (
        <Link
          href={target.href}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('open')}
          <ExternalLink className="size-4" aria-hidden="true" />
        </Link>
      ) : null}
      <ul className="space-y-2 rounded-xl bg-muted/60 p-3 text-sm">
        {item.reports.map((report, i) => (
          <li key={i}>
            <span className="font-medium">
              {tSafety(`reasons.${report.reason}` as 'reasons.other')}
            </span>
            <span className="text-muted-foreground">
              {' · '}
              <bdi>{report.reporter}</bdi>
              {' · '}
              {formatEventDateTime(report.createdAt, locale)}
            </span>
            {report.details ? (
              <p className="break-words whitespace-pre-line" dir="auto">
                {report.details}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <ReportActions
        targetType={item.targetType as Parameters<typeof ReportActions>[0]['targetType']}
        targetId={item.targetId}
        open={open}
        removable={item.removable && target !== null}
        removed={target?.removed ?? false}
      />
    </li>
  );
}
