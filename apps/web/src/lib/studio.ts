import { cityName, formatEventDateTime, formatPrice, type Locale } from '@doulisha/i18n';

/** STU-01: 1080×1080 post and 1080×1920 story. */
export const POSTER_FORMATS = ['post', 'story'] as const;
export type PosterFormat = (typeof POSTER_FORMATS)[number];

/** The photo in full, on a card, or framed in the category's colour. */
export const POSTER_TEMPLATES = ['photo', 'card', 'colour'] as const;
export type PosterTemplate = (typeof POSTER_TEMPLATES)[number];

/** Texts of a poster the organizer can change, with their longest length. An empty one is left out. */
export const POSTER_TEXTS = {
  label: 40,
  title: 90,
  when: 60,
  place: 80,
  price: 40,
  line: 80,
} as const;
export type PosterText = keyof typeof POSTER_TEXTS;
export const POSTER_TEXT_KEYS = Object.keys(POSTER_TEXTS) as PosterText[];
export type PosterTexts = Record<PosterText, string>;

/** STU-02 networks. */
export const CAPTION_NETWORKS = ['instagram', 'facebook', 'whatsapp'] as const;
export type CaptionNetwork = (typeof CAPTION_NETWORKS)[number];

/** Everything a poster or a caption says comes from these fields of the event, never from a guess. */
export interface StudioEvent {
  title: string;
  description: string | null;
  /** Language the title and the description are written in. */
  language: Locale;
  startsAt: Date;
  venueName: string | null;
  city: string | null;
  /** Prices of the tickets on sale; empty or all zero for a free event. */
  prices: number[];
  /** Null without a limit. */
  placesLeft: number | null;
  categoryName: string;
  /** Activity in the caption's language, e.g. "Randonnée". */
  activity: string | null;
}

/** `t` for the `Studio` messages of the caption's own language. */
type Translate = (key: string, values?: Record<string, string | number>) => string;

const FEW_PLACES = 10;
const EXCERPT = 220;

export function priceText(prices: number[], locale: Locale, t: Translate): string {
  const paid = prices.filter((price) => price > 0);
  if (paid.length === 0) return t('free');
  const lowest = Math.min(...prices);
  if (lowest === 0) return t('from', { price: t('free') });
  const price = formatPrice(lowest, locale);
  return new Set(prices).size > 1 ? t('from', { price }) : price;
}

const placeText = (event: StudioEvent, locale: Locale) =>
  [event.venueName, cityName(event.city, locale)]
    .filter((part, i, all) => part && all.indexOf(part) === i)
    .join(' · ');

const cut = (value: string, max: number) =>
  value.length <= max ? value : `${value.slice(0, max - 1).trimEnd()}…`;

/** What a new poster says, before the organizer changes it. */
export function posterTexts(
  event: StudioEvent,
  locale: Locale,
  t: Translate,
  site: string,
): PosterTexts {
  const texts = {
    label: event.categoryName,
    title: event.title,
    when: formatEventDateTime(event.startsAt, locale),
    place: placeText(event, locale),
    price: priceText(event.prices, locale, t),
    line: t('book', { site }),
  };
  return Object.fromEntries(
    POSTER_TEXT_KEYS.map((key) => [key, cut(texts[key], POSTER_TEXTS[key])]),
  ) as PosterTexts;
}

/** The first paragraph, cut at a word: a caption is read in three seconds. */
export function excerpt(text: string | null, max = EXCERPT): string {
  const first =
    text
      ?.trim()
      .split(/\n\s*\n/)[0]
      ?.replace(/\s+/g, ' ') ?? '';
  if (first.length <= max) return first;
  const head = first.slice(0, max);
  return `${head.slice(0, Math.max(head.lastIndexOf(' '), max / 2)).replace(/[\s,;:.]+$/, '')}…`;
}

/** "Sidi Bou Saïd" → "#SidiBouSaïd". Hashtags stop at spaces and punctuation. */
export function hashtag(value: string): string {
  const words = value.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  // Arabic has no capitals to tell the words apart.
  const joined = /\p{Script=Arabic}/u.test(value)
    ? words.join('_')
    : words.map((word) => word[0]!.toUpperCase() + word.slice(1)).join('');
  return joined ? `#${joined}` : '';
}

/**
 * STU-02: a caption ready to paste, in the length and habits of each network.
 * Instagram takes hashtags; WhatsApp shows *bold* and reads best when short.
 */
export function caption(
  network: CaptionNetwork,
  event: StudioEvent,
  locale: Locale,
  t: Translate,
  link: string,
): string {
  const place = placeText(event, locale);
  const facts = [
    `📅 ${formatEventDateTime(event.startsAt, locale)}`,
    place ? `📍 ${place}` : '',
    `🎟️ ${priceText(event.prices, locale, t)}`,
    event.placesLeft !== null && event.placesLeft > 0 && event.placesLeft <= FEW_PLACES
      ? `⏳ ${t('placesLeft', { count: event.placesLeft })}`
      : '',
  ].filter(Boolean);
  // The description is only used in the language it was written in.
  const about = event.language === locale ? excerpt(event.description) : '';
  const booking = `${t('bookHere')} ${link}`;
  if (network === 'whatsapp') {
    return [`*${event.title.replaceAll('*', '')}*`, facts.join('\n'), booking].join('\n\n');
  }
  const tags = [event.activity, cityName(event.city, locale), ...t('tags').split(',')]
    .map((tag) => (tag ? hashtag(tag) : ''))
    .filter((tag, i, all) => tag && all.indexOf(tag) === i);
  return [
    event.title,
    about,
    facts.join('\n'),
    booking,
    (network === 'instagram' ? tags : tags.slice(0, 3)).join(' '),
  ]
    .filter(Boolean)
    .join('\n\n');
}
