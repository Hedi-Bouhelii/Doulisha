import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/doulisha/page';
import { resolveLocale } from '@/i18n/locale';
import { getSession } from '@/server/auth';
import { getServiceDeps } from '@/server/deps';
import { api } from '@/trpc/server';

import { PlannerFlow } from './planner-flow';

export async function generateMetadata({ params }: PageProps<'/[locale]/plan'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'Planner.flow' });
  return {
    title: t('metaTitle'),
    description: t('lead'),
    // One page for search engines, whatever the answers in the address.
    alternates: { canonical: `/${locale}/plan` },
  };
}

/** REC-01: the Planner. The answers live in the address, so every step can be reloaded or shared. */
export default async function PlanPage({ params }: PageProps<'/[locale]/plan'>) {
  await resolveLocale(params);
  const caller = await api();
  const [bank, session] = await Promise.all([caller.planner.questions(), getSession()]);
  return (
    <Container>
      <PlannerFlow
        bank={bank}
        isMember={Boolean(session && !session.user.isAnonymous)}
        hasAi={Boolean(getServiceDeps().ai)}
      />
    </Container>
  );
}
