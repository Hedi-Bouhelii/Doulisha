'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';

export function FeedbackDone({ id, done }: { id: string; done: boolean }) {
  const t = useTranslations('Feedback');
  const trpc = useTRPC();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const change = useMutation(
    trpc.admin.setFeedbackDone.mutationOptions({
      onSuccess: () => router.refresh(),
      onError: (e) => toast.error(errorMessage(e)),
    }),
  );
  return (
    <Button
      variant="outline"
      className="min-h-11"
      disabled={change.isPending}
      onClick={() => change.mutate({ id, done: !done })}
      data-testid="feedback-done"
    >
      {t(done ? 'reopen' : 'done')}
    </Button>
  );
}
