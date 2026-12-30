import { cityName, formatEventDateTime } from '@doulisha/i18n';
import { TRPCError } from '@trpc/server';
import { CalendarDays, IdCard, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { getSession } from '@/server/auth';
import { api } from '@/trpc/server';

import { AcceptButton } from './accept-button';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

/** An organizer asks someone to help at the door of one trip. */
export default async function StaffInvitationPage({
  params,
}: PageProps<'/[locale]/staff/[token]'>) {
  const locale = await resolveLocale(params);
  const { token } = await params;
  const trip = await (await api()).staff.byToken({ token }).catch((error: unknown) => {
    if (error instanceof TRPCError && ['NOT_FOUND', 'BAD_REQUEST'].includes(error.code)) {
      notFound();
    }
    throw error;
  });
  const session = await getSession();
  const member = session && !session.user.isAnonymous;
  const t = await getTranslations('Staff');
  const city = cityName(trip.city, locale);
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:py-16">
      <article className="space-y-5 rounded-3xl border border-border/70 bg-card p-6 text-center shadow-raised sm:p-10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
          <IdCard className="size-7" aria-hidden="true" />
        </span>
        <p className="font-semibold text-primary">
          {t('invitedBy', { name: `\u2068${trip.organizer}\u2069` })}
        </p>
        <h1
          dir="auto"
          className="font-display text-3xl leading-tight font-bold tracking-tight text-balance"
        >
          {trip.title}
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-4 text-primary" aria-hidden="true" />
            {formatEventDateTime(trip.startsAt, locale)}
          </span>
          {city ? (
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4 text-primary" aria-hidden="true" />
              {city}
            </span>
          ) : null}
        </div>
        {trip.manages ? (
          <p className="text-sm">{t('ownTrip')}</p>
        ) : (
          <>
            <p className="text-start text-sm leading-relaxed">{t('inviteText')}</p>
            {trip.accepted ? (
              <Button asChild size="lg" className="w-full">
                <Link href={`/organizer/events/${trip.eventId}/check-in`}>{t('open')}</Link>
              </Button>
            ) : member ? (
              <AcceptButton token={token} />
            ) : (
              <Button asChild size="lg" className="w-full">
                <Link href={`/sign-in?next=/staff/${token}`} data-testid="staff-sign-in">
                  {t('signIn')}
                </Link>
              </Button>
            )}
          </>
        )}
      </article>
    </div>
  );
}
