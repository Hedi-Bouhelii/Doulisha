'use client';

import { useMutation } from '@tanstack/react-query';
import { Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { SectionHeading } from '@/components/doulisha/page';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';

/** SOC-01: e-mails about new trips of the organizers the member follows. */
export function NewsSettings({ enabled, hasEmail }: { enabled: boolean; hasEmail: boolean }) {
  const t = useTranslations('FollowNews');
  const errorMessage = useErrorMessage();
  const set = useMutation(useTRPC().account.setNewsEmails.mutationOptions());
  const on = set.variables && !set.isError ? set.variables.enabled : enabled;
  return (
    <section aria-labelledby="news-title">
      <SectionHeading id="news-title" icon={Mail} title={t('title')} />
      <div className="flex items-center gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-card sm:p-5">
        <div className="min-w-0 flex-1">
          <Label htmlFor="news-emails" className="font-semibold">
            {t('setting')}
          </Label>
          <p id="news-hint" className="mt-0.5 text-sm text-muted-foreground">
            {t('settingHint')} {hasEmail ? null : t('noEmail')}
          </p>
        </div>
        <Switch
          id="news-emails"
          aria-describedby="news-hint"
          checked={on}
          disabled={set.isPending}
          onCheckedChange={(next) =>
            set.mutate({ enabled: next }, { onError: (e) => toast.error(errorMessage(e)) })
          }
          data-testid="news-emails"
        />
      </div>
    </section>
  );
}
