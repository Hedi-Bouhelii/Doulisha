import { CalendarPlus, UsersRound } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { BecomeOrganizerButton } from '@/components/doulisha/become-organizer-button';
import { EmptyState } from '@/components/doulisha/empty-state';
import { Container } from '@/components/doulisha/page';
import { Button } from '@/components/ui/button';
import { resolveLocale } from '@/i18n/locale';
import { Link, redirect } from '@/i18n/navigation';
import { isOrganizer } from '@/lib/roles';
import { getSession } from '@/server/auth';
import { api } from '@/trpc/server';

export const metadata: Metadata = { robots: { index: false } };

/** ACC-05: where members without the role land when they ask for the organizer space. */
export default async function BecomeOrganizerPage({ params }: PageProps<'/[locale]/organizers'>) {
  const locale = await resolveLocale(params);
  const session = await getSession();
  const member = session !== null && !session.user.isAnonymous;
  if (member && isOrganizer((await (await api()).me.get())?.roles)) {
    redirect({ href: '/organizer', locale });
  }
  const t = await getTranslations('Organizer');
  const tTickets = await getTranslations('Tickets');
  return (
    <Container size="narrow">
      <EmptyState
        icon={UsersRound}
        title={t('becomeTitle')}
        hint={t('becomeHint')}
        action={
          member ? (
            <BecomeOrganizerButton icon={<CalendarPlus aria-hidden="true" />} />
          ) : (
            <Button asChild>
              <Link href="/sign-in?next=/organizers">{tTickets('signInButton')}</Link>
            </Button>
          )
        }
      />
    </Container>
  );
}
