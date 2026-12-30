'use client';

import { useMutation } from '@tanstack/react-query';
import { BadgeCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';

/** ACC-03: how to get the verified badge, and where the request stands. */
export function VerificationCard({
  profileId,
  verification,
}: {
  profileId: string;
  verification: { status: 'pending' | 'approved' | 'rejected'; notes: string | null } | null;
}) {
  const t = useTranslations('Verification');
  const trpc = useTRPC();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const request = useMutation(
    trpc.organizer.requestVerification.mutationOptions({
      onSuccess: () => router.refresh(),
      onError: (e) => toast.error(errorMessage(e)),
    }),
  );
  const pending = verification?.status === 'pending';
  return (
    <section
      aria-labelledby="verification"
      className="mt-10 space-y-4 rounded-3xl border border-border/70 bg-card p-5 shadow-card sm:p-6"
      data-testid="verification"
    >
      <div>
        <h2 id="verification" className="flex items-center gap-2 font-sans text-lg font-semibold">
          <BadgeCheck className="size-5 text-primary" aria-hidden="true" />
          {t('title')}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t(pending ? 'pending' : 'hint')}</p>
      </div>
      {verification?.status === 'rejected' && verification.notes ? (
        <p className="rounded-2xl bg-warning-soft px-4 py-3 text-sm text-warning">
          {t('refused')} <bdi>{verification.notes}</bdi>
        </p>
      ) : null}
      {pending ? null : (
        <Button
          variant="outline"
          disabled={request.isPending}
          onClick={() => request.mutate({ profileId })}
          data-testid="request-verification"
        >
          {t('ask')}
        </Button>
      )}
    </section>
  );
}
