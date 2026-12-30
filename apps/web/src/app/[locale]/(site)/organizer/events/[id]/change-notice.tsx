'use client';

import { useMutation } from '@tanstack/react-query';
import { Loader2, Megaphone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';

import { ContactYourself } from './contact-yourself';

/** After a new date or place: participants do not know yet (F-05). */
export function ChangeNotice({ eventId }: { eventId: string }) {
  const t = useTranslations('Organizer');
  const trpc = useTRPC();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const announce = useMutation(
    trpc.organizer.announceChange.mutationOptions({
      onSuccess: ({ unreached }) => {
        // The list of people to contact stays on screen until the next visit.
        if (unreached.length > 0) return;
        toast.success(t('changeSent'));
        router.refresh();
      },
      onError: (error) => toast.error(errorMessage(error)),
    }),
  );
  if (announce.data?.unreached.length) {
    return (
      <section role="status" className="rounded-2xl bg-warning-soft p-5 text-warning">
        <ContactYourself people={announce.data.unreached} />
      </section>
    );
  }
  return (
    <section
      role="status"
      className="flex flex-col gap-4 rounded-2xl bg-warning-soft p-5 text-warning sm:flex-row sm:items-center sm:justify-between"
      data-testid="change-notice"
    >
      <div>
        <h2 className="font-sans text-base font-semibold">{t('changeTitle')}</h2>
        <p className="mt-1 text-sm">{t('changeHint')}</p>
      </div>
      <Button
        type="button"
        className="shrink-0"
        disabled={announce.isPending}
        onClick={() => announce.mutate({ eventId })}
        data-testid="announce-change"
      >
        {announce.isPending ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : (
          <Megaphone aria-hidden="true" />
        )}
        {t('changeSend')}
      </Button>
    </section>
  );
}
