import type { Locale } from '@doulisha/i18n';
import type { Metadata } from 'next';

/** Facebook's locale names. */
const ogLocales: Record<Locale, string> = { ar: 'ar_AR', fr: 'fr_FR', en: 'en_US' };

const LENGTH = 160;

/** One line, cut at a word: apps show about two lines of it. */
export function shareText(...parts: (string | null | undefined)[]): string {
  const text = parts
    .map((part) => part?.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' · ');
  if (text.length <= LENGTH) return text;
  const cut = text.slice(0, LENGTH - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 100 ? cut.lastIndexOf(' ') : undefined)}…`;
}

/**
 * What WhatsApp, Instagram, Facebook and Messenger show for a link (F-06).
 * A page's `openGraph` replaces the layout's whole, so it is always built here.
 */
export function sharePreview({
  locale,
  image,
  alt,
  ...text
}: {
  locale: Locale;
  /** Path of a 1200×630 JPEG. */
  image: string;
  alt: string;
  title?: string;
  description?: string;
  /** Path of the page, for `og:url`. Left out for links that carry a secret. */
  url?: string;
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: {
      type: 'website',
      siteName: 'Doulisha',
      locale: ogLocales[locale],
      ...text,
      images: [{ url: image, width: 1200, height: 630, type: 'image/jpeg', alt }],
    },
    twitter: { card: 'summary_large_image' },
  };
}
