'use client';

import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';

export function AcceptButton({ token }: { token: string }) {
  const t = useTranslations('Staff');
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const accept = useMutation(
    useTRPC().staff.accept.mutationOptions({
      onSuccess: ({ eventId }) => router.push(`/organizer/events/${eventId}/check-in`),
    }),
  );
  return (
    <div className="space-y-3">
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={accept.isPending || accept.isSuccess}
        onClick={() => accept.mutate({ token })}
        data-testid="staff-accept"
      >
        {accept.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        {t('accept')}
      </Button>
      {accept.error ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {errorMessage(accept.error)}
        </p>
      ) : null}
    </div>
  );
}
