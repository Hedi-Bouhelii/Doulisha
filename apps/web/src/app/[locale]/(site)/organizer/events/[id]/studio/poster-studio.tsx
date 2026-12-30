'use client';

import { getDirection, type Locale } from '@doulisha/i18n';
import { Download, Loader2, RotateCcw, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Field } from '@/components/doulisha/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  POSTER_FORMATS,
  POSTER_TEMPLATES,
  POSTER_TEXT_KEYS,
  POSTER_TEXTS,
  type PosterFormat,
  type PosterTemplate,
  type PosterTexts,
} from '@/lib/studio';
import { cn } from '@/lib/utils';

import { LanguageTabs } from './language-tabs';

const DELAY = 600;

/** One row of choices, as large buttons. */
function Choice<T extends string>({
  legend,
  name,
  values,
  value,
  onChange,
  label,
}: {
  legend: string;
  name: string;
  values: readonly T[];
  value: T;
  onChange: (value: T) => void;
  label: (value: T) => string;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <RadioGroup
        value={value}
        onValueChange={(next) => onChange(next as T)}
        className="flex flex-wrap gap-2"
      >
        {values.map((v) => (
          <Label
            key={v}
            htmlFor={`${name}-${v}`}
            className={cn(
              'flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 font-normal transition-colors',
              value === v
                ? 'border-primary bg-primary-soft/50'
                : 'border-border/70 hover:bg-accent',
            )}
          >
            <RadioGroupItem id={`${name}-${v}`} value={v} data-testid={`${name}-${v}`} />
            {label(v)}
          </Label>
        ))}
      </RadioGroup>
    </fieldset>
  );
}

/**
 * STU-01: choose a format, a design and a language, change any text, and see
 * the real image. The same file is shared or downloaded, so what is seen is
 * what is posted.
 */
export function PosterStudio({
  eventId,
  slug,
  initialLocale,
  texts: initialTexts,
}: {
  eventId: string;
  slug: string;
  initialLocale: Locale;
  texts: Record<Locale, PosterTexts>;
}) {
  const t = useTranslations('Studio');
  const [locale, setLocale] = useState(initialLocale);
  const [format, setFormat] = useState<PosterFormat>('post');
  const [template, setTemplate] = useState<PosterTemplate>('photo');
  const [texts, setTexts] = useState(initialTexts);
  const [image, setImage] = useState<{ query: string; url: string; file: File } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  const query = new URLSearchParams({ template, format, locale, ...texts[locale] }).toString();
  const name = `doulisha-${slug}-${format}.jpg`;
  const loading = image?.query !== query && failed !== query;

  useEffect(() => {
    const abort = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/organizer/events/${eventId}/poster?${query}`, { signal: abort.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const file = new File([await response.blob()], name, { type: 'image/jpeg' });
          if (!abort.signal.aborted) setImage({ query, url: URL.createObjectURL(file), file });
        })
        .catch(() => {
          if (!abort.signal.aborted) setFailed(query);
        });
    }, DELAY);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [eventId, name, query]);
  // The browser keeps an object URL's image in memory until it is released.
  const url = image?.url;
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  const canShare =
    image !== null &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [image.file] });
  const changed = POSTER_TEXT_KEYS.some((key) => texts[locale][key] !== initialTexts[locale][key]);

  return (
    <section aria-labelledby="poster-title">
      <h2 id="poster-title" className="mb-5 font-sans text-lg font-semibold">
        {t('posters')}
      </h2>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="order-2 space-y-6 lg:order-1">
          <LanguageTabs value={locale} onChange={setLocale} testId="poster-language" />
          <Choice
            legend={t('format')}
            name="poster-format"
            values={POSTER_FORMATS}
            value={format}
            onChange={setFormat}
            label={(v) => t(`formats.${v}`)}
          />
          <Choice
            legend={t('design')}
            name="poster-template"
            values={POSTER_TEMPLATES}
            value={template}
            onChange={setTemplate}
            label={(v) => t(`designs.${v}`)}
          />
          <div className="space-y-4">
            {POSTER_TEXT_KEYS.map((key) => (
              <Field key={key} id={`poster-${key}`} label={t(`texts.${key}`)}>
                <Input
                  id={`poster-${key}`}
                  dir={getDirection(locale)}
                  value={texts[locale][key]}
                  maxLength={POSTER_TEXTS[key]}
                  onChange={(e) =>
                    setTexts({ ...texts, [locale]: { ...texts[locale], [key]: e.target.value } })
                  }
                  className="h-11"
                  data-testid={`poster-text-${key}`}
                />
              </Field>
            ))}
            <p className="text-xs text-muted-foreground">{t('textsHint')}</p>
            {changed ? (
              <Button
                variant="outline"
                className="min-h-11"
                onClick={() => setTexts({ ...texts, [locale]: initialTexts[locale] })}
              >
                <RotateCcw aria-hidden="true" />
                {t('reset')}
              </Button>
            ) : null}
          </div>
        </div>

        <div className="order-1 space-y-4 lg:order-2 lg:sticky lg:top-24 lg:self-start">
          <div
            className={cn(
              'relative mx-auto w-full overflow-hidden rounded-2xl border border-border/70 bg-muted',
              format === 'story' ? 'aspect-[9/16] max-w-64' : 'aspect-square max-w-96',
            )}
            aria-busy={loading}
            data-testid="poster-preview"
            data-ready={!loading && image !== null}
          >
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element -- a file made in this page, not a URL to optimize
              <img
                src={image.url}
                alt={t('preview')}
                className={cn(
                  'size-full object-contain transition-opacity',
                  loading && 'opacity-50',
                )}
              />
            ) : null}
            {loading ? (
              <Loader2
                className="absolute inset-0 m-auto size-8 animate-spin text-primary"
                aria-hidden="true"
              />
            ) : null}
          </div>
          {failed === query ? (
            <p
              role="alert"
              className="rounded-2xl bg-destructive-soft px-4 py-3 text-sm text-destructive"
            >
              {t('failed')}
            </p>
          ) : null}
          <div className="flex flex-wrap justify-center gap-2">
            {canShare ? (
              <Button
                disabled={loading}
                onClick={() => {
                  // Closing the share sheet is not an error.
                  navigator.share({ files: [image.file] }).catch(() => undefined);
                }}
              >
                <Share2 aria-hidden="true" />
                {t('share')}
              </Button>
            ) : null}
            {image && !loading ? (
              <Button asChild variant={canShare ? 'outline' : 'default'}>
                <a href={image.url} download={name} data-testid="poster-download">
                  <Download aria-hidden="true" />
                  {t('download')}
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
