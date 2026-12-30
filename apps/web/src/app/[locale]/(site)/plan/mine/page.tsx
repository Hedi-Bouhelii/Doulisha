import { formatDate } from '@doulisha/i18n';
import { Bookmark, ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/doulisha/empty-state';
import { Container, PageHeader } from '@/components/doulisha/page';
import { intentIcons } from '@/components/doulisha/planner-icons';
import { Button } from '@/components/ui/button';
import { resolveLocale } from '@/i18n/locale';
import { Link, redirect } from '@/i18n/navigation';
import { planTitle } from '@/lib/planner-text';
import { getSession } from '@/server/auth';
import { api } from '@/trpc/server';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/plan/mine'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'Planner.plan' });
  return { title: t('mine'), robots: { index: false, follow: false } };
}

/** REC-06: the member's saved plans. */
export default async function MyPlansPage({ params }: PageProps<'/[locale]/plan/mine'>) {
  const locale = await resolveLocale(params);
  const session = await getSession();
  if (!session || session.user.isAnonymous) {
    redirect({ href: `/sign-in?next=${encodeURIComponent('/plan/mine')}`, locale });
  }
  const t = await getTranslations('Planner');
  const plans = await (await api()).planner.plans();
  return (
    <Container size="narrow" className="space-y-8">
      <PageHeader
        title={t('plan.mine')}
        description={t('plan.mineHint')}
        actions={
          <Button asChild>
            <Link href="/plan">{t('plan.start')}</Link>
          </Button>
        }
      />
      {plans.length === 0 ? (
        <EmptyState icon={Bookmark} title={t('plan.none')} hint={t('plan.noneHint')} />
      ) : (
        <ul className="space-y-3" data-testid="my-plans">
          {plans.map((plan) => {
            const Icon = intentIcons[plan.answers.intent ?? 'surprise'];
            return (
              <li key={plan.id}>
                <Link
                  href={`/plan/${plan.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-card transition-colors hover:border-primary/35"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {planTitle(t, locale, plan.answers)}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {formatDate(plan.createdAt, locale)}
                    </span>
                  </span>
                  <ChevronRight
                    className="size-5 text-muted-foreground rtl:rotate-180"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Container>
  );
}
