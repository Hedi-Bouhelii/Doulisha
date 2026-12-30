'use client';

import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';

import { Stars } from './rating';

/** Due wherever something of Google Maps shows; the name is never translated. */
export function GoogleSource({ className }: { className?: string }) {
  return (
    <p translate="no" dir="ltr" className={cn('text-xs text-muted-foreground', className)}>
      Google Maps
    </p>
  );
}

/** Reviews of a place, read from Google when opened: each reading is billed, and none is kept. */
export function GoogleReviews({ googleId }: { googleId: string }) {
  const t = useTranslations('Planner.where.reviews');
  const [open, setOpen] = useState(false);
  const reviews = useQuery({
    ...useTRPC().places.reviews.queryOptions({ googleId }),
    enabled: open,
    staleTime: Infinity,
  });
  const found = reviews.data;
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        {t('read')}
        <ChevronDown
          className={cn('size-4 transition-transform', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>
      {!open ? null : reviews.isPending ? (
        <p role="status" className="text-sm text-muted-foreground">
          {t('loading')}
        </p>
      ) : !found || found.reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('none')}</p>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            {t('order')} · <span translate="no">Google Maps</span>
          </p>
          <ul className="space-y-3">
            {found.reviews.map((review, i) => (
              <li key={i} className="space-y-1 border-t border-border/60 pt-3 text-sm">
                <p className="flex flex-wrap items-center gap-2">
                  {review.authorPhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element -- Google's own picture, which we may not store
                    <img
                      src={review.authorPhoto}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="size-6 rounded-full"
                    />
                  ) : null}
                  {review.authorUrl ? (
                    <a
                      href={review.authorUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold underline-offset-4 hover:underline"
                    >
                      <bdi>{review.author}</bdi>
                    </a>
                  ) : (
                    <bdi className="font-semibold">{review.author}</bdi>
                  )}
                  <Stars value={review.rating} />
                  <span className="text-xs text-muted-foreground">{review.when}</span>
                </p>
                <p dir="auto" className="whitespace-pre-line">
                  {review.text}
                </p>
              </li>
            ))}
          </ul>
          {found.mapsUrl ? (
            <a
              href={found.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              {t('all')}
            </a>
          ) : null}
        </div>
      )}
    </div>
  );
}
