import { CalendarPlus, UsersRound } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { BecomeOrganizerButton } from '@/components/doulisha/become-organizer-button';
import { EmptyState } from '@/components/doulisha/empty-state';
import { resolveLocale } from '@/i18n/locale';
import { api } from '@/trpc/server';

import { ProfileTab } from './profile-tab';
import { VerificationCard } from './verification-card';
import { WhatsAppAlerts } from './whatsapp-alerts';

/** ACC-03: the organizer profile as participants see it, with an edit mode. */
export default async function OrganizerProfilePage({
  params,
}: PageProps<'/[locale]/organizer/profile'>) {
  await resolveLocale(params);
  const t = await getTranslations('Organizer');
  const caller = await api();
  const [profile, categories, whatsapp] = await Promise.all([
    caller.organizer.myProfile(),
    caller.catalog.categories(),
    caller.whatsapp.status(),
  ]);

  if (!profile) {
    return (
      <EmptyState
        icon={UsersRound}
        title={t('becomeTitle')}
        hint={t('becomeHint')}
        action={<BecomeOrganizerButton icon={<CalendarPlus aria-hidden="true" />} />}
      />
    );
  }
  return (
    <>
      <ProfileTab
        profile={profile}
        categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      />
      {profile.verifiedAt ? null : (
        <VerificationCard profileId={profile.id} verification={profile.verification} />
      )}
      {whatsapp ? <WhatsAppAlerts status={whatsapp} /> : null}
    </>
  );
}
