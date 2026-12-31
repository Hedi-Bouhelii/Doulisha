import { ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

/** Due wherever something of Tripadvisor shows (ADR 0034); the name is never translated. */
export function TripadvisorSource({ className }: { className?: string }) {
  return (
    <p translate="no" dir="ltr" className={cn('text-xs text-muted-foreground', className)}>
      Tripadvisor
    </p>
  );
}

/** Its page there, where the reviews are: we never show them. */
export function TripadvisorLink({ url }: { url: string }) {
  const t = useTranslations('Places');
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer nofollow"
      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
      data-testid="tripadvisor-link"
    >
      <ExternalLink className="size-4" aria-hidden="true" />
      {t('onTripadvisor')}
    </a>
  );
}
