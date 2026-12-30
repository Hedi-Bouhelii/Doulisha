import type { Metadata } from 'next';
import { UsersRound } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { redirect } from '@/i18n/navigation';
import { resolveLocale } from '@/i18n/locale';
import { isOrganizer } from '@/lib/roles';
import { getSession } from '@/server/auth';
import { api } from '@/trpc/server';

import { FeedbackButton } from './feedback-button';
import { OrganizerNav } from './organizer-nav';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * Organizer space (ORG-01, EVT, PRT). Organizers only: visitors are sent to
 * sign in, other members to the page that explains how to become one. The API
 * refuses them too, and checks who owns each event.
 * The check-in page is in `(door)`: helpers are members without the role.
 */
export default async function OrganizerLayout({
  children,
  params,
}: LayoutProps<'/[locale]/organizer'>) {
  const locale = await resolveLocale(params);
  const session = await getSession();
  if (!session || session.user.isAnonymous) {
    redirect({ href: '/sign-in?next=/organizer', locale });
  }
  const caller = await api();
  if (!isOrganizer((await caller.me.get())?.roles)) redirect({ href: '/organizers', locale });
  const t = await getTranslations('Organizer');
  const tPayments = await getTranslations('Payments');
  const tPast = await getTranslations('PastPeople');
  const toVerify = await caller.organizer.receiptsToVerify();
  return (
    <div className="flex flex-1 flex-col">
      {/* Organizer space band (founder mockup): label and tabs under the main header. */}
      <div className="border-b border-border/60 bg-secondary/35 print:hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-2 pt-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-primary">
              <UsersRound className="size-4" aria-hidden="true" />
              {t('title')}
            </p>
            <FeedbackButton />
          </div>
          <OrganizerNav
            links={[
              { href: '/organizer', label: t('dashboard') },
              { href: '/organizer/payments', label: tPayments('title'), badge: toVerify },
              { href: '/organizer/people', label: tPast('title') },
              { href: '/organizer/events/new', label: t('createEvent') },
              { href: '/organizer/profile', label: t('profile') },
              { href: '/host', label: t('hostPrivate') },
            ]}
          />
        </div>
      </div>
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</div>
    </div>
  );
}
