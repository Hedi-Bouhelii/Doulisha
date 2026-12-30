import { anchorArea, GOOGLE_ID, readPlannerAnswers } from '@doulisha/templates';
import { getTranslations } from 'next-intl/server';

import { GoogleSource } from '@/components/doulisha/google-source';
import { OsmAttribution } from '@/components/doulisha/osm-attribution';
import { BackLink, PageHeader } from '@/components/doulisha/page';
import { resolveLocale } from '@/i18n/locale';
import { suggestedStart } from '@/lib/plan-stops';
import { api } from '@/trpc/server';

import { requireMember } from '../require-member';
import { QuickInviteForm } from './quick-invite-form';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/**
 * INV-01: a private event in one short form, then a link to share. The Planner
 * opens it with `places`, `act` and `when` in the address (J10, INV-04).
 */
export default async function NewPrivateEventPage({
  params,
  searchParams,
}: PageProps<'/[locale]/host/new'>) {
  const locale = await resolveLocale(params);
  const sp = await searchParams;
  const text = (key: string) => (typeof sp[key] === 'string' ? sp[key] : '');
  const query = new URLSearchParams(
    ['places', 'gplace', 'act', 'when'].flatMap((key) => (text(key) ? [[key, text(key)]] : [])),
  ).toString();
  await requireMember(locale, query ? `/host/new?${query}` : '/host/new');

  const answers = readPlannerAnswers({ activity: text('act'), when: text('when') });
  const ids = text('places')
    .split(',')
    .filter((id) => UUID.test(id))
    .slice(0, 10);
  const [t, tKinds] = await Promise.all([getTranslations('Host'), getTranslations('Places.kinds')]);
  const caller = await api();
  const googleId = GOOGLE_ID.test(text('gplace')) ? text('gplace') : null;
  const [found, google] = await Promise.all([
    ids.length > 0 ? caller.places.byIds({ ids }) : [],
    // Null when Google does not answer: the host types the place.
    googleId ? caller.planner.anchor({ area: anchorArea('google', googleId) }) : null,
  ]);
  const places = found.map((place) => ({
    ...place,
    name: place.name ?? tKinds(place.kind as 'beach'),
  }));
  const [first] = places;
  const name = google?.name ?? first?.name;
  const evening = answers.intent === 'night' || !name;

  return (
    <div>
      <BackLink href="/host">{t('myEvents')}</BackLink>
      <PageHeader title={t('newTitle')} description={t('newHint')} />
      <QuickInviteForm
        // Without a plan, tomorrow evening.
        suggestedStart={suggestedStart(answers.when ?? (name ? undefined : 'tomorrow'), {
          evening,
        })}
        initial={
          name
            ? {
                title: name.slice(0, 120),
                place: google
                  ? // Its town and address are read with its position when the trip is created.
                    { id: null, googleId, name, city: '' }
                  : { id: first!.id, googleId: null, name, city: first!.governorate },
                stops: places.map(({ id, name }) => ({
                  key: id,
                  title: name,
                  placeId: id,
                  time: '',
                })),
              }
            : undefined
        }
      />
      {google ? <GoogleSource className="mt-4" /> : null}
      {first ? <OsmAttribution className="mt-4" /> : null}
    </div>
  );
}
