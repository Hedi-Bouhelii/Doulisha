import { type Locale, locales } from '@doulisha/i18n';
import { TRPCError } from '@trpc/server';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { BackLink, PageHeader } from '@/components/doulisha/page';
import { resolveLocale } from '@/i18n/locale';
import { absoluteUrl, siteUrl } from '@/lib/site';
import { caption, CAPTION_NETWORKS, posterTexts, type StudioEvent } from '@/lib/studio';
import { getServiceDeps } from '@/server/deps';
import { api } from '@/trpc/server';

import { Captions } from './captions';
import { PosterStudio } from './poster-studio';

/** STU-01, STU-02: posters, stories and captions made from the event, in three languages. */
export default async function StudioPage({
  params,
}: PageProps<'/[locale]/organizer/events/[id]/studio'>) {
  const locale = await resolveLocale(params);
  const { id } = await params;
  const data = await (await api()).editor.get({ eventId: id }).catch((error: unknown) => {
    if (
      error instanceof TRPCError &&
      ['NOT_FOUND', 'FORBIDDEN', 'BAD_REQUEST'].includes(error.code)
    ) {
      notFound();
    }
    throw error;
  });
  const { event } = data;
  // A private event has no page to send people to (INV has its own card).
  if (event.visibility === 'private') notFound();
  const t = await getTranslations('Studio');

  const inLanguage = async (language: Locale) => {
    const tStudio = await getTranslations({ locale: language, namespace: 'Studio' });
    const tPlanner = await getTranslations({ locale: language, namespace: 'Planner' });
    const facts: StudioEvent = {
      title: event.title,
      description: event.description,
      language: event.language,
      startsAt: event.startsAt,
      venueName: event.venueName,
      city: event.city,
      prices:
        event.registrationType === 'free_rsvp'
          ? []
          : data.tickets.filter((ticket) => ticket.isActive).map((ticket) => ticket.priceMillimes),
      placesLeft: event.capacity === null ? null : Math.max(0, event.capacity - event.placesTaken),
      categoryName: data.category.name[language],
      activity: event.activity ? tPlanner(`activities.${event.activity}`) : null,
    };
    const translate = tStudio as Parameters<typeof posterTexts>[2];
    return {
      poster: posterTexts(facts, language, translate, new URL(siteUrl).host),
      captions: Object.fromEntries(
        CAPTION_NETWORKS.map((network) => [
          network,
          caption(
            network,
            facts,
            language,
            translate,
            // Bookings are traced back to the network (SHR-04).
            absoluteUrl(
              `/${language}/events/${event.slug}?utm_source=${network}&utm_medium=social&utm_campaign=event`,
            ),
          ),
        ]),
      ) as Record<(typeof CAPTION_NETWORKS)[number], string>,
    };
  };
  const [ar, fr, en] = await Promise.all(locales.map(inLanguage));
  const texts = { ar: ar!, fr: fr!, en: en! };

  return (
    <div className="mx-auto max-w-5xl">
      <BackLink href={`/organizer/events/${id}`}>{event.title}</BackLink>
      <PageHeader title={t('title')} description={t('hint')} />
      {event.status === 'draft' ? (
        <p
          role="status"
          className="mt-6 rounded-2xl bg-warning-soft px-4 py-3 text-sm text-warning"
        >
          {t('draft')}
        </p>
      ) : null}
      <div className="mt-8 space-y-12">
        <PosterStudio
          eventId={id}
          slug={event.slug}
          initialLocale={locale}
          texts={{ ar: texts.ar.poster, fr: texts.fr.poster, en: texts.en.poster }}
        />
        <Captions
          eventId={id}
          hasAi={Boolean(getServiceDeps().ai)}
          initialLocale={locale}
          captions={{ ar: texts.ar.captions, fr: texts.fr.captions, en: texts.en.captions }}
        />
      </div>
    </div>
  );
}
