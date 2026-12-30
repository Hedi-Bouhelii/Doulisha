'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { toast } from 'sonner';

import { Field } from '@/components/doulisha/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';

/** Gives the badge in one tap; refusing or taking it asks for the reason the organizer will read. */
export function VerificationActions({
  profileId,
  verified,
}: {
  profileId: string;
  verified: boolean;
}) {
  const t = useTranslations('AdminTools');
  const trpc = useTRPC();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const id = useId();
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState('');
  const change = useMutation(
    trpc.admin.setVerified.mutationOptions({
      onSuccess: () => {
        setRefusing(false);
        router.refresh();
      },
      onError: (e) => toast.error(errorMessage(e)),
    }),
  );
  if (refusing) {
    return (
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          change.mutate({ profileId, verified: false, reason });
        }}
      >
        <Field id={id} label={t('reason')} hint={t('reasonHint')}>
          <Input
            id={id}
            dir="auto"
            value={reason}
            maxLength={300}
            onChange={(e) => setReason(e.target.value)}
            className="h-11"
            data-testid="refuse-reason"
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button
            type="submit"
            variant="destructive"
            disabled={change.isPending || !reason.trim()}
            data-testid="refuse-confirm"
          >
            {t(verified ? 'removeBadge' : 'refuse')}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setRefusing(false)}>
            {t('cancel')}
          </Button>
        </div>
      </form>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      {verified ? null : (
        <Button
          disabled={change.isPending}
          onClick={() => change.mutate({ profileId, verified: true })}
          data-testid="verify"
        >
          {t('verify')}
        </Button>
      )}
      <Button variant="outline" onClick={() => setRefusing(true)} data-testid="refuse">
        {t(verified ? 'removeBadge' : 'refuse')}
      </Button>
    </div>
  );
}
