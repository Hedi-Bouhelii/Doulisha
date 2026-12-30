import { getTranslations } from 'next-intl/server';
import { UsersRound } from 'lucide-react';

import { EmptyState } from '@/components/doulisha/empty-state';
import { PageHeader } from '@/components/doulisha/page';
import { resolveLocale } from '@/i18n/locale';
import { absoluteUrl } from '@/lib/site';
import { api } from '@/trpc/server';

import { InviteToTrip } from './invite-to-trip';
import { PeopleList } from './people-list';

/** PRT-06: who came before, who did not show up, and inviting them again. */
export default async function PastPeoplePage({ params }: PageProps<'/[locale]/organizer/people'>) {
  const locale = await resolveLocale(params);
  const caller = await api();
  const [{ people, withoutContact }, trips] = await Promise.all([
    caller.organizer.pastPeople(),
    caller.organizer.invitableTrips(),
  ]);
  const t = await getTranslations('PastPeople');
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title={t('title')}
        description={t('hint')}
        actions={
          people.length > 0 ? (
            <InviteToTrip trips={trips} linkBase={absoluteUrl(`/${locale}/events/`)} />
          ) : undefined
        }
      />
      {people.length === 0 ? (
        <EmptyState icon={UsersRound} title={t('none')} hint={t('noneHint')} />
      ) : (
        <PeopleList people={people} withoutContact={withoutContact} />
      )}
    </div>
  );
}
