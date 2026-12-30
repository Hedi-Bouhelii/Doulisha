import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { AuthCard } from '@/components/auth/auth-parts';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { codeMethods } from '@/server/messages';

import { ResetForm } from './reset-form';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/forgot-password'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'Auth' });
  return { title: t('forgotPassword'), robots: { index: false } };
}

export default async function ForgotPasswordPage({
  params,
}: PageProps<'/[locale]/forgot-password'>) {
  await resolveLocale(params);
  const t = await getTranslations('Auth');
  const methods = codeMethods();
  return (
    <AuthCard
      title={t('resetTitle')}
      subtitle={methods.length > 0 ? t('resetSubtitle') : undefined}
      footer={
        <Link href="/sign-in" className="font-semibold text-primary hover:underline">
          {t('backToSignIn')}
        </Link>
      }
    >
      <ResetForm codeMethods={methods} showDevOutbox={process.env.NODE_ENV !== 'production'} />
    </AuthCard>
  );
}
