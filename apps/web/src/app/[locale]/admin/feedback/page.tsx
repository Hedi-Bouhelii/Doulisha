import { formatEventDateTime } from '@doulisha/i18n';
import { Inbox } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/doulisha/empty-state';
import { BackLink, PageHeader } from '@/components/doulisha/page';
import { Badge } from '@/components/ui/badge';
import { resolveLocale } from '@/i18n/locale';
import { api } from '@/trpc/server';

import { FeedbackDone } from './feedback-done';

/** F-10: problems and suggestions sent by organizers, open ones first. */
export default async function AdminFeedbackPage({ params }: PageProps<'/[locale]/admin/feedback'>) {
  const locale = await resolveLocale(params);
  const t = await getTranslations('Feedback');
  const tAdmin = await getTranslations('Admin');
  const messages = await (await api()).admin.feedback();
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <BackLink href="/admin">{tAdmin('title')}</BackLink>
      <PageHeader title={t('adminTitle')} description={t('adminHint')} />
      {messages.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon={Inbox} title={t('none')} />
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {messages.map((m) => (
            <li
              key={m.id}
              className="space-y-3 rounded-2xl border border-border/70 bg-card p-4"
              data-testid="feedback-item"
            >
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Badge variant={m.kind === 'problem' ? 'destructive' : 'secondary'}>
                  {t(`kind.${m.kind}`)}
                </Badge>
                {m.status === 'done' ? <Badge variant="outline">{t('handled')}</Badge> : null}
                <span className="text-muted-foreground">
                  {formatEventDateTime(m.createdAt, locale)}
                </span>
              </div>
              <p className="break-words whitespace-pre-line" dir="auto">
                {m.message}
              </p>
              <p className="text-sm break-words text-muted-foreground">
                <bdi>{m.author.name}</bdi>
                {[m.author.email, m.author.phone, m.page].filter(Boolean).map((v) => (
                  <span key={v}>
                    {' · '}
                    <bdi dir="ltr">{v}</bdi>
                  </span>
                ))}
              </p>
              <FeedbackDone id={m.id} done={m.status === 'done'} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
