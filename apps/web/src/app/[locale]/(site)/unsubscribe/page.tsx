import { BellOff, CheckCircle2 } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/doulisha/empty-state';
import { Button } from '@/components/ui/button';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { derivedSecret } from '@/server/deps';
import { readUnsubscribe } from '@/server/unsubscribe';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

/** SOC-01: the link of an e-mail, to stop the next ones without signing in. */
export default async function UnsubscribePage({
  params,
  searchParams,
}: PageProps<'/[locale]/unsubscribe'>) {
  const locale = await resolveLocale(params);
  const { u, k, done } = await searchParams;
  const t = await getTranslations('FollowNews');
  const query = new URLSearchParams({
    u: typeof u === 'string' ? u : '',
    k: typeof k === 'string' ? k : '',
  });
  const account = (
    <Button asChild variant="outline">
      <Link href="/account">{t('account')}</Link>
    </Button>
  );
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16">
      {done === '1' ? (
        <EmptyState
          icon={CheckCircle2}
          title={t('stopped')}
          hint={t('stoppedHint')}
          action={account}
        />
      ) : readUnsubscribe(query, derivedSecret('unsubscribe')) ? (
        <EmptyState
          icon={BellOff}
          title={t('stopTitle')}
          hint={t('stopHint')}
          action={
            <form method="post" action={`/api/unsubscribe?${query.toString()}&page=${locale}`}>
              <Button type="submit" data-testid="unsubscribe">
                {t('stop')}
              </Button>
            </form>
          }
        />
      ) : (
        <EmptyState icon={BellOff} title={t('title')} hint={t('badLink')} action={account} />
      )}
    </div>
  );
}
