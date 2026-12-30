'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';
import type { RouterInputs } from '@/trpc/types';

/** Removes what was reported, or leaves it; what was removed can be put back. */
export function ReportActions({
  targetType,
  targetId,
  open,
  removable,
  removed,
}: {
  targetType: RouterInputs['admin']['answerReports']['targetType'];
  targetId: string;
  open: boolean;
  removable: boolean;
  removed: boolean;
}) {
  const t = useTranslations('AdminTools');
  const trpc = useTRPC();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const handlers = {
    onSuccess: () => router.refresh(),
    onError: (e: unknown) => {
      toast.error(errorMessage(e));
    },
  };
  const answer = useMutation(trpc.admin.answerReports.mutationOptions(handlers));
  const restore = useMutation(trpc.admin.restoreReported.mutationOptions(handlers));
  if (!open) {
    return removable && removed ? (
      <Button
        variant="outline"
        disabled={restore.isPending}
        onClick={() => restore.mutate({ targetType, targetId })}
        data-testid="report-restore"
      >
        {t('restore')}
      </Button>
    ) : null;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {removable && !removed ? (
        <Button
          variant="destructive"
          disabled={answer.isPending}
          onClick={() => answer.mutate({ targetType, targetId, remove: true })}
          data-testid="report-remove"
        >
          {t(targetType === 'event' || targetType === 'place' ? 'hide' : 'remove')}
        </Button>
      ) : null}
      <Button
        variant="outline"
        disabled={answer.isPending}
        onClick={() => answer.mutate({ targetType, targetId, remove: false })}
        data-testid="report-dismiss"
      >
        {t(removable && !removed ? 'keep' : 'markHandled')}
      </Button>
    </div>
  );
}
