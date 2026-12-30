import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { LegalPage } from '@/components/doulisha/legal-page';
import { resolveLocale } from '@/i18n/locale';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/organizer-agreement'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'Legal' });
  return { title: t('organizerAgreement') };
}

export default async function OrganizerAgreementPage({
  params,
}: PageProps<'/[locale]/organizer-agreement'>) {
  const locale = await resolveLocale(params);
  return <LegalPage kind="organizerAgreement" locale={locale} />;
}
