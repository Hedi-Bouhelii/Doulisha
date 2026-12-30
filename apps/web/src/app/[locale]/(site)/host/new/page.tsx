import { readPlannerAnswers } from '@doulisha/templates';
import { getTranslations } from 'next-intl/server';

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
    ['places', 'act', 'when'].flatMap((key) => (text(key) ? [[key, text(key)]] : [])),
  ).toString();
  await requireMember(locale, query ? `/host/new?${query}` : '/host/new');

  const answers = readPlannerAnswers({ activity: text('act'), when: text('when') });
  const ids = text('places')
    .split(',')
    .filter((id) => UUID.test(id))
    .slice(0, 10);
  const [t, tKinds] = await Promise.all([getTranslations('Host'), getTranslations('Places.kinds')]);
  const found = ids.length > 0 ? await (await api()).places.byIds({ ids }) : [];
  const places = found.map((place) => ({
    ...place,
    name: place.name ?? tKinds(place.kind as 'beach'),
  }));
  const [first] = places;
  const evening = answers.intent === 'night' || !first;

  return (
    <div>
      <BackLink href="/host">{t('myEvents')}</BackLink>
      <PageHeader title={t('newTitle')} description={t('newHint')} />
      <QuickInviteForm
        // Without a plan, tomorrow evening.
        suggestedStart={suggestedStart(answers.when ?? (first ? undefined : 'tomorrow'), {
          evening,
        })}
        initial={
          first && {
            title: first.name.slice(0, 120),
            place: { id: first.id, name: first.name, city: first.governorate },
            stops: places.map(({ id, name }) => ({ key: id, title: name, placeId: id, time: '' })),
          }
        }
      />
      {first ? <OsmAttribution className="mt-4" /> : null}
    </div>
  );
}
