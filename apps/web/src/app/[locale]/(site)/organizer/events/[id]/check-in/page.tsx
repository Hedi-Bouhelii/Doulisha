import { TRPCError } from '@trpc/server';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { BackLink } from '@/components/doulisha/page';
import { resolveLocale } from '@/i18n/locale';
import { api } from '@/trpc/server';

import { Scanner } from './scanner';

/** TKT-05: check people in at the door, by QR code or ticket code. Helpers open it too. */
export default async function CheckInPage({
  params,
}: PageProps<'/[locale]/organizer/events/[id]/check-in'>) {
  await resolveLocale(params);
  const { id } = await params;
  const caller = await api();
  const door = await caller.staff.door({ eventId: id }).catch((error: unknown) => {
    if (
      error instanceof TRPCError &&
      ['NOT_FOUND', 'FORBIDDEN', 'BAD_REQUEST'].includes(error.code)
    ) {
      notFound();
    }
    throw error;
  });
  const t = await getTranslations('Organizer');

  return (
    <div className="mx-auto max-w-xl">
      {door.manages ? (
        <BackLink href={`/organizer/events/${id}`}>{door.event.title}</BackLink>
      ) : (
        <BackLink href="/organizer">{t('dashboard')}</BackLink>
      )}
      <h1 className="mb-6 font-display text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl">
        {t('checkInTitle', { title: door.event.title })}
      </h1>
      <Scanner eventId={id} initialDoor={door} />
    </div>
  );
}
