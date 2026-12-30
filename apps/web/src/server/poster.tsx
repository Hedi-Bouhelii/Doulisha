import { getDirection, type Locale } from '@doulisha/i18n';
import { categoryAccents, palette } from '@doulisha/ui-tokens';
import { ImageResponse } from 'next/og';

import type { PosterFormat, PosterTemplate, PosterTexts } from '@/lib/studio';

import { ARABIC, imageDataUrl, Line, loadFonts } from './og-kit';

const WIDTH = 1080;
const HEIGHT: Record<PosterFormat, number> = { post: 1080, story: 1920 };
/** Instagram covers the top and the bottom of a story with its own buttons. */
const SAFE = { post: { top: 64, bottom: 64 }, story: { top: 240, bottom: 300 } };

/** Long titles are set smaller, so they stay on the poster. */
function titleSize(title: string, format: PosterFormat): number {
  const size = title.length <= 24 ? 100 : title.length <= 45 ? 82 : 64;
  return format === 'story' ? size * 1.12 : size;
}

/**
 * STU-01: draws a post or a story from the event's texts and photo. Every
 * word is set as real text over the photo, in fonts that know Arabic.
 */
export async function drawPoster({
  template,
  format,
  locale,
  texts,
  cover,
  accent: accentName,
}: {
  template: PosterTemplate;
  format: PosterFormat;
  locale: Locale;
  texts: PosterTexts;
  /** The photo as a data URL, from `coverDataUrl`. */
  cover: string | null;
  accent: string;
}): Promise<Response> {
  const height = HEIGHT[format];
  const safe = SAFE[format];
  const accent =
    categoryAccents[accentName as keyof typeof categoryAccents] ?? categoryAccents.outdoor;
  const rtl = getDirection(locale) === 'rtl';
  const symbol = await imageDataUrl('/images/brand/symbol.png');
  const onPhoto = template === 'photo';
  const text = onPhoto || template === 'colour' ? palette.white : palette.ink;
  const start = rtl ? 'flex-end' : 'flex-start';

  const details = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: start,
        width: '100%',
        gap: 20,
        color: text,
        textAlign: rtl ? 'right' : 'left',
      }}
    >
      {texts.label ? (
        <Line
          text={texts.label}
          style={{
            backgroundColor: template === 'card' ? accent.bg : palette.cream,
            color: accent.fg,
            padding: '8px 24px',
            borderRadius: 999,
            fontSize: 30,
            fontWeight: 700,
          }}
        />
      ) : null}
      {texts.title ? (
        <Line
          text={texts.title}
          block
          style={{
            fontFamily: ARABIC.test(texts.title) ? 'Plex Arabic' : 'Playfair',
            fontSize: titleSize(texts.title, format),
            fontWeight: 700,
            lineHeight: 1.12,
            maxWidth: '100%',
          }}
        />
      ) : null}
      {texts.when ? (
        <Line text={texts.when} block style={{ fontSize: 38, fontWeight: 700 }} />
      ) : null}
      {texts.place ? (
        <Line text={texts.place} block style={{ fontSize: 34, opacity: 0.9 }} />
      ) : null}
      <div
        style={{
          display: 'flex',
          flexDirection: rtl ? 'row-reverse' : 'row',
          alignItems: 'center',
          gap: 20,
          marginTop: 12,
        }}
      >
        {texts.price ? (
          <Line
            text={texts.price}
            style={{
              backgroundColor: template === 'colour' ? palette.cream : palette.forest,
              color: template === 'colour' ? accent.fg : palette.white,
              padding: '10px 28px',
              borderRadius: 999,
              fontSize: 36,
              fontWeight: 700,
            }}
          />
        ) : null}
        {symbol ? (
          // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
          <img
            src={symbol}
            alt=""
            width={96}
            height={65}
            style={{ backgroundColor: palette.cream, borderRadius: 16, padding: 6 }}
          />
        ) : null}
        {texts.line ? <Line text={texts.line} style={{ fontSize: 28, opacity: 0.9 }} /> : null}
      </div>
    </div>
  );

  const frame = { width: '100%', height: '100%', display: 'flex', position: 'relative' } as const;
  const fontFamily = rtl ? 'Plex Arabic' : 'Inter';
  const image = onPhoto ? (
    <div style={{ ...frame, backgroundColor: accent.solid, fontFamily }}>
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
        <img
          src={cover}
          alt=""
          width={WIDTH}
          height={height}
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
          backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.88) 85%)',
        }}
      />
      <div
        style={{
          position: 'relative',
          display: 'flex',
          width: '100%',
          height: '100%',
          alignItems: 'flex-end',
          padding: `${safe.top}px 64px ${safe.bottom}px`,
        }}
      >
        {details}
      </div>
    </div>
  ) : (
    <div
      style={{
        ...frame,
        flexDirection: 'column',
        backgroundColor: template === 'card' ? palette.cream : accent.solid,
        fontFamily,
        padding: `${safe.top}px 64px ${safe.bottom}px`,
        gap: 44,
      }}
    >
      {/* The photo takes the room the text leaves. */}
      <div
        style={{
          display: 'flex',
          flexGrow: 1,
          flexShrink: 1,
          flexBasis: 0,
          minHeight: 0,
          width: '100%',
          borderRadius: 40,
          overflow: 'hidden',
          backgroundColor: accent.bg,
          border: template === 'colour' ? `10px solid ${palette.cream}` : 'none',
        }}
      >
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
          <img src={cover} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : null}
      </div>
      {details}
    </div>
  );
  return new ImageResponse(image, { width: WIDTH, height, fonts: await loadFonts() });
}
