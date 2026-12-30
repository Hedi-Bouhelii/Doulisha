'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';

export function EventSwitches({
  eventId,
  featured,
  hidden,
}: {
  eventId: string;
  featured: boolean;
  hidden: boolean;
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
  const feature = useMutation(trpc.admin.setEventFeatured.mutationOptions(handlers));
  const hide = useMutation(trpc.admin.setEventHidden.mutationOptions(handlers));
  const busy = feature.isPending || hide.isPending;
  return (
    <div className="flex shrink-0 flex-wrap gap-2">
      {hidden ? null : (
        <Button
          variant={featured ? 'secondary' : 'default'}
          disabled={busy}
          onClick={() => feature.mutate({ eventId, featured: !featured })}
          data-testid="event-feature"
        >
          {t(featured ? 'unfeature' : 'feature')}
        </Button>
      )}
      <Button
        variant="outline"
        disabled={busy}
        onClick={() => hide.mutate({ eventId, hidden: !hidden })}
        data-testid="event-hide"
      >
        {t(hidden ? 'restore' : 'hide')}
      </Button>
    </div>
  );
}
