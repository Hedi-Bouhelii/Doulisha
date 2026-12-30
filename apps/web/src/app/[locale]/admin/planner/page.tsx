import { formatNumber, formatPercent } from '@doulisha/i18n';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { BackLink, PageHeader, SectionHeading } from '@/components/doulisha/page';
import { resolveLocale } from '@/i18n/locale';
import { answerText } from '@/lib/planner-text';
import { api } from '@/trpc/server';

import { QuestionEditor } from './question-editor';

/** REC-07 and REC-03: how the Planner is used, where trips are missing, and its questions. */
export default async function AdminPlannerPage({ params }: PageProps<'/[locale]/admin/planner'>) {
  const locale = await resolveLocale(params);
  const t = await getTranslations('AdminPlanner');
  const tAdmin = await getTranslations('Admin');
  const tPlanner = await getTranslations('Planner');
  const { admin } = await api();
  const [report, questions] = await Promise.all([admin.planner(), admin.plannerQuestions()]);
  const number = (value: number) => formatNumber(value, locale);
  const opened = report.funnel[0]!.count;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <BackLink href="/admin">{tAdmin('title')}</BackLink>
      <PageHeader title={t('title')} description={t('hint')} />

      {opened === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border bg-card/60 p-5 text-sm text-muted-foreground">
          {t('empty')}
        </p>
      ) : (
        <>
          <section aria-labelledby="funnel" className="mt-10">
            <SectionHeading id="funnel" title={t('funnel')} />
            <ol className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
              {report.funnel.map(({ step, count }) => (
                <li key={step} data-testid={`funnel-${step}`}>
                  <p className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium">{t(`steps.${step}`)}</span>
                    <span className="shrink-0 tabular-nums">
                      <span className="font-semibold">{number(count)}</span>
                      {step === 'opened' ? null : (
                        <span className="ms-2 text-muted-foreground">
                          {t('ofOpened', { share: formatPercent(count / opened, locale) })}
                        </span>
                      )}
                    </span>
                  </p>
                  <div
                    className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.min(100, (count / opened) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-muted-foreground">
              {t('refined', { count: report.refined })}
            </p>
          </section>

          {report.questions.length > 0 ? (
            <section aria-labelledby="questions" className="mt-10">
              <SectionHeading id="questions" title={t('questions')} />
              <Table
                labelledBy="questions"
                head={[t('question'), t('asked'), t('answered'), t('skipped'), t('left')]}
                rows={report.questions.map((row) => ({
                  key: row.field,
                  cells: [
                    t(`fields.${row.field}`),
                    number(row.asked),
                    number(row.answered),
                    number(row.skipped),
                    number(row.left),
                  ],
                }))}
              />
            </section>
          ) : null}
        </>
      )}

      <section aria-labelledby="no-supply" className="mt-10">
        <SectionHeading id="no-supply" title={t('noSupply')} description={t('noSupplyHint')} />
        {report.noSupply.length > 0 ? (
          <Table
            labelledBy="no-supply"
            textColumns={2}
            head={[t('what'), t('where'), t('searches'), t('wishes')]}
            rows={report.noSupply.map(({ intent, activity, area, searches, wishes }) => ({
              key: [intent, activity, area].join(),
              cells: [
                activity
                  ? answerText(tPlanner, locale, 'activity', activity)
                  : answerText(tPlanner, locale, 'intent', intent),
                area ? answerText(tPlanner, locale, 'area', area) : t('anywhere'),
                number(searches),
                number(wishes),
              ],
            }))}
          />
        ) : (
          <p className="text-sm text-muted-foreground">{t('noSupplyNone')}</p>
        )}
      </section>

      <section aria-labelledby="bank" className="mt-10">
        <SectionHeading id="bank" title={t('bank')} description={t('bankHint')} />
        <ul className="space-y-3">
          {questions.map((question) => (
            <li key={question.key}>
              <QuestionEditor question={question} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Words first, figures after. Phones scroll the table sideways, not the page. */
function Table({
  labelledBy,
  head,
  rows,
  textColumns = 1,
}: {
  labelledBy: string;
  head: string[];
  rows: { key: string; cells: ReactNode[] }[];
  textColumns?: number;
}) {
  const align = (i: number) =>
    i < textColumns ? 'px-4 py-3 text-start' : 'px-4 py-3 text-end tabular-nums';
  return (
    <div
      className="overflow-x-auto rounded-2xl border border-border/70 bg-card"
      role="region"
      aria-labelledby={labelledBy}
      tabIndex={0}
    >
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border/70 text-muted-foreground">
            {head.map((name, i) => (
              <th key={name} scope="col" className={`${align(i)} font-medium`}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {rows.map(({ key, cells }) => (
            <tr key={key}>
              {cells.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className={`${align(i)} font-medium`}>
                    {cell}
                  </th>
                ) : (
                  <td key={i} className={align(i)}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
