import {
  cityName,
  formatEventDateTime,
  formatPrice,
  getDirection,
  isLocale,
  type Locale,
} from '@doulisha/i18n';
import type { FixedSlotName } from '@doulisha/storage/delivery';
import { categoryAccents, palette } from '@doulisha/ui-tokens';
import { TRPCError } from '@trpc/server';
import { getTranslations } from 'next-intl/server';
import { ImageResponse } from 'next/og';

import { siteUrl } from '@/lib/site';
import { ARABIC, coverDataUrl, imageDataUrl, jpegResponse, Line, loadFonts } from '@/server/og-kit';
import { apiForLocale } from '@/trpc/server';

/** SHR-02 formats: link preview, square post, story, invitation card. */
const sizes = {
  og: { width: 1200, height: 630 },
  post: { width: 1080, height: 1080 },
  story: { width: 1080, height: 1920 },
  invitation: { width: 1080, height: 1350 },
} as const;
type Format = keyof typeof sizes;

/** Which cut of the original each format draws (spec 2.5, Q10). */
const coverSlots = {
  og: 'og',
  post: 'sharePost',
  story: 'shareStory',
  invitation: 'sharePost',
} as const satisfies Record<Format, FixedSlotName>;

/**
 * Share images generated from event data (SHR-02), per category colour and in
 * AR/FR/EN. Public and unlisted events only: private events are never rendered.
 * GET /api/og/event?slug=…&format=og|post|story|invitation&locale=fr[&download=1]
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get('slug') ?? '';
  const requested = url.searchParams.get('format') ?? 'og';
  const format: Format = requested in sizes ? (requested as Format) : 'og';
  const localeParam = url.searchParams.get('locale') ?? 'fr';
  const locale: Locale = isLocale(localeParam) ? localeParam : 'fr';

  const caller = await apiForLocale(locale);
  const event = await caller.events.bySlug({ slug }).catch((error: unknown) => {
    if (error instanceof TRPCError) return null;
    throw error;
  });
  if (!event) return new Response('Not found', { status: 404 });

  const t = await getTranslations({ locale, namespace: 'Share' });
  const size = sizes[format];
  const accent =
    categoryAccents[event.category.accent as keyof typeof categoryAccents] ??
    categoryAccents.outdoor;
  const cover = await coverDataUrl(event.coverMedia, event.coverUrl, coverSlots[format]);
  const symbol = await imageDataUrl('/images/brand/symbol.png');
  const rtl = getDirection(locale) === 'rtl';
  // Satori cannot shape Amiri's Arabic; IBM Plex Sans Arabic renders correctly.
  const titleFont = ARABIC.test(event.title) ? 'Plex Arabic' : 'Playfair';
  const bodyFont = rtl ? 'Plex Arabic' : 'Inter';
  const price =
    event.priceFromMillimes && event.priceFromMillimes > 0
      ? formatPrice(event.priceFromMillimes, locale)
      : t('cardFree');
  const when = formatEventDateTime(event.startsAt, locale);
  const place = [cityName(event.city, locale), event.venueName].filter(Boolean).join(' · ');
  const scale = size.width / 1080;
  const invitation = format === 'invitation';

  const image = new ImageResponse(
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        backgroundColor: invitation ? palette.cream : palette.ink,
        fontFamily: bodyFont,
      }}
    >
      {cover && !invitation ? (
        // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>, next/image does not apply here
        <img
          src={cover}
          alt=""
          width={size.width}
          height={size.height}
          style={{ position: 'absolute', inset: 0, objectFit: 'cover' }}
        />
      ) : null}
      <div
        style={{
          // Satori ignores `inset`: without a size, the shade would not be drawn.
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          background: invitation
            ? 'transparent'
            : 'linear-gradient(180deg, rgba(0,0,0,0.05) 20%, rgba(0,0,0,0.85) 100%)',
        }}
      />
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: invitation ? 'center' : 'flex-end',
          alignItems: invitation ? 'center' : rtl ? 'flex-end' : 'flex-start',
          textAlign: invitation ? 'center' : rtl ? 'right' : 'left',
          width: '100%',
          height: '100%',
          padding: 64 * scale,
          gap: 18 * scale,
          color: invitation ? palette.ink : palette.white,
          border: invitation ? `${14 * scale}px solid ${palette.terracotta}` : 'none',
        }}
      >
        {invitation && cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
          <img
            src={cover}
            alt=""
            width={640 * scale}
            height={420 * scale}
            style={{ objectFit: 'cover', borderRadius: 32 * scale }}
          />
        ) : null}
        <Line
          text={invitation ? t('cardInvited') : event.category.name}
          style={{
            backgroundColor: invitation ? palette.terracotta : accent.bg,
            color: invitation ? palette.white : accent.fg,
            padding: `${8 * scale}px ${22 * scale}px`,
            borderRadius: 999,
            fontSize: 30 * scale,
            fontWeight: 700,
          }}
        />
        <Line
          text={event.title}
          block
          center={invitation}
          style={{
            fontFamily: titleFont,
            fontSize: (format === 'og' ? 64 : 84) * scale,
            fontWeight: 700,
            lineHeight: 1.1,
            maxWidth: '100%',
          }}
        />
        <Line
          text={when}
          block
          center={invitation}
          style={{ fontSize: 34 * scale, opacity: 0.92 }}
        />
        {place ? (
          <Line
            text={place}
            block
            center={invitation}
            style={{ fontSize: 30 * scale, opacity: 0.85 }}
          />
        ) : null}
        <div
          style={{
            display: 'flex',
            flexDirection: rtl ? 'row-reverse' : 'row',
            alignItems: 'center',
            gap: 16 * scale,
            marginTop: 16 * scale,
          }}
        >
          {!invitation ? (
            <Line
              text={price}
              style={{
                backgroundColor: palette.forest,
                color: palette.white,
                padding: `${10 * scale}px ${26 * scale}px`,
                borderRadius: 999,
                fontSize: 32 * scale,
                fontWeight: 700,
              }}
            />
          ) : null}
          {symbol ? (
            // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
            <img
              src={symbol}
              alt=""
              width={96 * scale}
              height={65 * scale}
              style={{
                backgroundColor: palette.cream,
                borderRadius: 16 * scale,
                padding: 6 * scale,
              }}
            />
          ) : null}
          <Line
            text={t('cardBook', { site: new URL(siteUrl).host })}
            style={{ fontSize: 28 * scale, opacity: 0.9 }}
          />
        </div>
      </div>
    </div>,
    { ...size, fonts: await loadFonts() },
  );
  return jpegResponse(image, {
    // Posts and stories keep their quality: only link previews have a weight limit.
    linkPreview: format === 'og',
    downloadName: url.searchParams.has('download')
      ? `doulisha-${event.slug}-${format}.jpg`
      : undefined,
  });
}
