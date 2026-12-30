import { isLocale, type Locale } from '@doulisha/i18n';
import { TRPCError } from '@trpc/server';

import {
  POSTER_FORMATS,
  POSTER_TEMPLATES,
  POSTER_TEXT_KEYS,
  POSTER_TEXTS,
  type PosterFormat,
  type PosterTemplate,
  type PosterTexts,
} from '@/lib/studio';
import { coverDataUrl, jpegResponse } from '@/server/og-kit';
import { drawPoster } from '@/server/poster';
import { apiForLocale } from '@/trpc/server';

/**
 * STU-01: the organizer's poster, with the texts they typed. Only people who
 * manage the event: an open address would let anyone put their own words under
 * our name. An empty or absent text is left out.
 * GET /api/organizer/events/{id}/poster?template=photo&format=post&locale=fr&title=…
 */
export async function GET(
  request: Request,
  { params }: RouteContext<'/api/organizer/events/[id]/poster'>,
) {
  const { id } = await params;
  const search = new URL(request.url).searchParams;
  const pick = <T extends string>(values: readonly T[], name: string) =>
    values.find((value) => value === search.get(name)) ?? values[0]!;
  const localeParam = search.get('locale') ?? 'fr';
  const locale: Locale = isLocale(localeParam) ? localeParam : 'fr';

  let data;
  try {
    data = await (await apiForLocale(locale)).editor.get({ eventId: id });
  } catch (error) {
    // Unknown event, or not theirs: the same answer, which says nothing.
    if (error instanceof TRPCError) return new Response(null, { status: 404 });
    throw error;
  }

  const format: PosterFormat = pick(POSTER_FORMATS, 'format');
  const template: PosterTemplate = pick(POSTER_TEMPLATES, 'template');
  const texts = Object.fromEntries(
    POSTER_TEXT_KEYS.map((key) => [
      key,
      (search.get(key) ?? '').replace(/\s+/g, ' ').trim().slice(0, POSTER_TEXTS[key]),
    ]),
  ) as PosterTexts;
  const image = await drawPoster({
    template,
    format,
    locale,
    texts,
    accent: data.category.accent,
    cover: await coverDataUrl(
      data.coverMedia,
      data.event.coverUrl,
      format === 'story' && template === 'photo' ? 'shareStory' : 'sharePost',
    ),
  });
  const response = await jpegResponse(image, {});
  if (response.ok) response.headers.set('cache-control', 'private, no-store');
  return response;
}
