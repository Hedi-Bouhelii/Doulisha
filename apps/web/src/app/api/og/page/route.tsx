import { getDirection, isLocale, type Locale } from '@doulisha/i18n';
import { palette } from '@doulisha/ui-tokens';
import { TRPCError } from '@trpc/server';
import { getTranslations } from 'next-intl/server';
import { ImageResponse } from 'next/og';

import { ARABIC, coverDataUrl, imageDataUrl, jpegResponse, Line, loadFonts } from '@/server/og-kit';
import { apiForLocale } from '@/trpc/server';
import { intentPhotos, planTitle } from '@/lib/planner-text';

const size = { width: 1200, height: 630 };

/**
 * Link previews for pages other than events (F-06): the site itself, an
 * organizer, and an invitation. An invitation's image is the same for all of
 * them: its date, place and guests stay behind the link. A plan's image exists
 * once its owner shares it.
 * GET /api/og/page?for=site|invitation|organizer|plan&locale=fr[&slug=…|&id=…]
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const localeParam = params.get('locale') ?? 'fr';
  const locale: Locale = isLocale(localeParam) ? localeParam : 'fr';
  const t = await getTranslations({ locale, namespace: 'Share' });

  let title = t('siteTitle');
  let line = t('siteLine');
  let cover: string | null = null;
  if (params.get('for') === 'invitation') {
    title = t('cardInvited');
    line = t('inviteLine');
  } else if (params.get('for') === 'organizer') {
    const caller = await apiForLocale(locale);
    const slug = params.get('slug') ?? '';
    const organizer = await caller.organizers.bySlug({ slug }).catch((error: unknown) => {
      if (error instanceof TRPCError) return null;
      throw error;
    });
    if (!organizer) return new Response('Not found', { status: 404 });
    title = organizer.name;
    line = t('organizerLine');
    cover = await coverDataUrl(organizer.coverMedia, organizer.coverUrl, 'og');
  }

  if (params.get('for') === 'plan') {
    const caller = await apiForLocale(locale);
    const plan = await caller.planner
      .plan({ id: params.get('id') ?? '' })
      .catch((error: unknown) => {
        if (error instanceof TRPCError) return null;
        throw error;
      });
    if (!plan) return new Response('Not found', { status: 404 });
    title = planTitle(
      await getTranslations({ locale, namespace: 'Planner' }),
      locale,
      plan.answers,
    );
    const names = [plan.trip?.event.title, ...plan.stops.map((stop) => stop.name)].filter(Boolean);
    if (names.length > 0) line = names.join(' · ');
    const photo = intentPhotos[plan.answers.intent ?? 'surprise'];
    cover = await imageDataUrl(photo ? `/images/events/${photo}.webp` : null);
  }

  const rtl = getDirection(locale) === 'rtl';
  const logo = await imageDataUrl('/images/brand/symbol.png');
  const image = new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        backgroundColor: cover ? palette.ink : palette.forest,
        color: palette.white,
        fontFamily: rtl ? 'Plex Arabic' : 'Inter',
      }}
    >
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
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
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: rtl ? 'flex-end' : 'flex-start',
          textAlign: rtl ? 'right' : 'left',
          width: '100%',
          height: '100%',
          padding: 72,
          gap: 20,
          background: cover
            ? 'linear-gradient(180deg, rgba(0,0,0,0.05) 20%, rgba(0,0,0,0.85) 100%)'
            : 'transparent',
        }}
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
          <img
            src={logo}
            alt=""
            width={132}
            height={90}
            style={{ backgroundColor: palette.cream, borderRadius: 20, padding: 10 }}
          />
        ) : null}
        <Line
          text={title}
          block
          style={{
            fontFamily: ARABIC.test(title) ? 'Plex Arabic' : 'Playfair',
            fontSize: 76,
            fontWeight: 700,
            lineHeight: 1.1,
            maxWidth: '100%',
          }}
        />
        <Line text={line} block style={{ fontSize: 36, opacity: 0.92 }} />
      </div>
    </div>,
    { ...size, fonts: await loadFonts() },
  );
  return jpegResponse(image, { linkPreview: true });
}
