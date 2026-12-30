import { cityName, formatEventDateTime } from '@doulisha/i18n';
import { CalendarDays, Search } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/doulisha/empty-state';
import { BackLink, PageHeader } from '@/components/doulisha/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { api } from '@/trpc/server';

import { EventSwitches } from './event-switches';

/** ADM-01: upcoming public events, to put forward on the home page or take off the site. */
export default async function AdminEventsPage({
  params,
  searchParams,
}: PageProps<'/[locale]/admin/events'>) {
  const locale = await resolveLocale(params);
  const { q } = await searchParams;
  const query = typeof q === 'string' ? q.slice(0, 80) : '';
  const t = await getTranslations('AdminTools');
  const tAdmin = await getTranslations('Admin');
  const events = await (await api()).admin.events({ query });
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <BackLink href="/admin">{tAdmin('title')}</BackLink>
      <PageHeader title={t('events')} description={t('eventsHint')} />
      <form role="search" className="mt-6 flex max-w-md gap-2">
        <Input
          type="search"
          name="q"
          dir="auto"
          defaultValue={query}
          aria-label={t('search')}
          placeholder={t('search')}
          className="h-11"
        />
        <Button type="submit" variant="outline" size="icon" className="size-11" title={t('search')}>
          <Search aria-hidden="true" />
          <span className="sr-only">{t('search')}</span>
        </Button>
      </form>
      {events.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon={CalendarDays} title={t('noEvents')} />
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {events.map((event) => (
            <li
              key={event.id}
              className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
              data-testid="admin-event"
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/events/${event.slug}`}
                    className="font-semibold break-words text-primary underline-offset-4 hover:underline"
                  >
                    <bdi>{event.title}</bdi>
                  </Link>
                  {event.featuredAt ? <Badge>{t('featured')}</Badge> : null}
                  {event.hiddenAt ? <Badge variant="destructive">{t('hidden')}</Badge> : null}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatEventDateTime(event.startsAt, locale)}
                  {event.city ? ` · ${cityName(event.city, locale)}` : null}
                  {' · '}
                  <bdi>{event.organizer}</bdi>
                </p>
              </div>
              <EventSwitches
                eventId={event.id}
                featured={event.featuredAt !== null}
                hidden={event.hiddenAt !== null}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
