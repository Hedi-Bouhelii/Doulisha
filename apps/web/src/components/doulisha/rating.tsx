import { Star } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

/** TRS-02: 1 to 5 stars, read out as "4 out of 5". */
export function Stars({ value, className }: { value: number; className?: string }) {
  const t = useTranslations('Reviews');
  return (
    <span role="img" aria-label={t('outOf', { value })} className={cn('inline-flex', className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={cn(
            'size-4',
            n <= Math.round(value) ? 'fill-highlight text-highlight' : 'text-border',
          )}
        />
      ))}
    </span>
  );
}

/** "4.6 · 12 reviews", with one star. */
export function RatingLine({
  rating,
  className,
}: {
  rating: { average: number; count: number };
  className?: string;
}) {
  const t = useTranslations('Reviews');
  const locale = useLocale();
  const average = new Intl.NumberFormat(locale === 'ar' ? 'ar-TN-u-nu-latn' : locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(rating.average);
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-sm', className)}
      data-testid="rating"
    >
      <Star className="size-4 fill-highlight text-highlight" aria-hidden="true" />
      <span className="font-semibold">{average}</span>
      <span className="text-muted-foreground">{t('count', { count: rating.count })}</span>
    </span>
  );
}
