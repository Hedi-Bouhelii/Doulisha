'use client';

import { useMutation } from '@tanstack/react-query';
import { Check, Link2, Share2, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

import { WhatsAppIcon } from '@/components/doulisha/social-icons';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';

/** For the owner of a plan: share it, send its link, or delete it. */
export function PlanOwner({
  id,
  shared,
  url,
  message,
}: {
  id: string;
  shared: boolean;
  url: string;
  message: string;
}) {
  const t = useTranslations('Planner.plan');
  const tShare = useTranslations('Share');
  const trpc = useTRPC();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const [copied, setCopied] = useState(false);
  const onError = (error: unknown) => toast.error(errorMessage(error));
  const share = useMutation(
    trpc.planner.sharePlan.mutationOptions({ onSuccess: () => router.refresh(), onError }),
  );
  const remove = useMutation(
    trpc.planner.deletePlan.mutationOptions({
      onSuccess: () => {
        toast.success(t('removed'));
        router.push('/plan/mine');
      },
      onError,
    }),
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(tShare('copy'), url);
    }
  }

  return (
    <section className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-card">
      <p className="text-sm text-muted-foreground">{shared ? t('sharedHint') : t('privateHint')}</p>
      <div className="flex flex-wrap gap-2">
        {shared ? (
          <>
            <Button asChild>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${message} ${url}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="plan-whatsapp"
              >
                <WhatsAppIcon className="size-5" />
                {tShare('whatsapp')}
              </a>
            </Button>
            <Button variant="outline" onClick={() => void copy()}>
              {copied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
              <span aria-live="polite">{copied ? tShare('copied') : tShare('copy')}</span>
            </Button>
          </>
        ) : (
          <Button
            disabled={share.isPending}
            onClick={() => share.mutate({ id })}
            data-testid="plan-share-now"
          >
            <Share2 aria-hidden="true" />
            {t('share')}
          </Button>
        )}
        <Button
          variant="ghost"
          disabled={remove.isPending}
          onClick={() => {
            if (window.confirm(t('removeConfirm'))) remove.mutate({ id });
          }}
          data-testid="plan-delete"
        >
          <Trash2 aria-hidden="true" />
          {t('remove')}
        </Button>
      </div>
    </section>
  );
}
