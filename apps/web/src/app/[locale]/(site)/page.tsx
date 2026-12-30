import { ArrowRight, CalendarPlus, PartyPopper, QrCode, ShieldCheck, Wallet } from 'lucide-react';
import { cityName } from '@doulisha/i18n';
import type { EventCardDto } from '@doulisha/api';
import { PLANNER_INTENTS } from '@doulisha/templates';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { type ReactNode, Suspense } from 'react';

import { LeafSprig } from '@/components/doulisha/decor';
import { EmptyState } from '@/components/doulisha/empty-state';
import { EventCard, EventCardSkeleton } from '@/components/doulisha/event-card';
import { HomeSearch } from '@/components/doulisha/home-search';
import { IntentTile, intentGrid, intentTileClass } from '@/components/doulisha/intent-tile';
import { NearMeRail } from '@/components/doulisha/near-me';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { homeSections } from '@/lib/home-sections';
import { cn } from '@/lib/utils';
import { api } from '@/trpc/server';
import { resolveLocale } from '@/i18n/locale';

import heroImage from '../../../../public/images/hero.webp';

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const locale = await resolveLocale(params);
  const t = await getTranslations('Home');
  const tPlanner = await getTranslations('Planner');
  const caller = await api();
  const cities = await caller.catalog.cities();

  return (
    <>
      {/* Hero: photo of Tunis at sunset with the three-line headline (template). */}
      <section className="relative isolate overflow-hidden">
        <Image
          src={heroImage}
          alt=""
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/75 via-black/45 to-black/5 rtl:bg-linear-to-l" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-linear-to-t from-black/40 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 pt-10 pb-24 sm:px-6 sm:pt-20 sm:pb-32">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-sm">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-highlight" />
            {t('heroEyebrow')}
          </p>
          <h1 className="max-w-2xl text-5xl leading-[1.04] font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
            <span className="block">{t('heroLine1')}</span>
            <span className="block">{t('heroLine2')}</span>
            <span className="block">{t('heroLine3')}</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/90">{t('heroSubtitle')}</p>

          <HomeSearch
            action={`/${locale}/explore`}
            cities={cities.map((city) => ({ value: city, label: cityName(city, locale) }))}
          />
        </div>
      </section>

      {/* The Planner comes first (DSC-02): its tiles overlap the hero edge. */}
      <section
        aria-labelledby="planner"
        className="relative z-10 mx-auto -mt-16 w-full max-w-7xl px-4 sm:px-6"
      >
        <h2 id="planner" className="sr-only">
          {tPlanner('flow.title')}
        </h2>
        <ul className={intentGrid}>
          {PLANNER_INTENTS.map((intent, i) => (
            <li key={intent}>
              <Link
                href={`/plan?do=${intent}`}
                className={intentTileClass(intent)}
                data-testid={`intent-${intent}`}
              >
                <IntentTile
                  intent={intent}
                  label={tPlanner(`intents.${intent}`)}
                  priority={i < 2}
                />
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-muted-foreground">
          <li className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            {t('trustSecure')}
          </li>
          <li className="flex items-center gap-2">
            <Wallet className="size-4 text-primary" aria-hidden="true" />
            {t('trustPayments')}
          </li>
          <li className="flex items-center gap-2">
            <QrCode className="size-4 text-primary" aria-hidden="true" />
            {t('trustTickets')}
          </li>
        </ul>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6">
            <EventGridSkeleton />
          </div>
        }
      >
        <EventSections />
      </Suspense>

      {/* Organize: public event (organizer wizard) or private invitation (INV-01). */}
      <section aria-labelledby="organize" className="mx-auto w-full max-w-7xl px-4 pt-16 sm:px-6">
        <div className="relative isolate flex flex-col gap-6 overflow-hidden rounded-3xl border border-border/70 bg-secondary/60 p-6 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <LeafSprig className="pointer-events-none absolute -bottom-4 end-4 -z-10 h-36 opacity-70 sm:h-44" />
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-highlight uppercase">
              {t('organizeEyebrow')}
            </p>
            <h2 id="organize" className="mt-1 text-2xl font-bold sm:text-3xl">
              {t('organizeTitle')}
            </h2>
            <p className="mt-2 leading-relaxed text-secondary-foreground/80">{t('organizeHint')}</p>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <Button asChild size="lg">
              <Link href="/organizer/events/new">
                <CalendarPlus aria-hidden="true" />
                {t('organizePublic')}
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/host/new">
                <PartyPopper aria-hidden="true" />
                {t('organizePrivate')}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

function Rail({
  id,
  eyebrow,
  title,
  href,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  href?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          {eyebrow ? (
            <p className="text-xs font-semibold tracking-[0.14em] text-highlight uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h2 id={id} className={cn('text-2xl font-bold sm:text-3xl', eyebrow && 'mt-1')}>
            {title}
          </h2>
        </div>
        {href ? <SeeAll href={href} /> : null}
      </div>
      {children}
    </section>
  );
}

async function SeeAll({ href }: { href: string }) {
  const t = await getTranslations('Home');
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
    >
      {t('seeAll')}
      <ArrowRight
        className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

/** Tonight, this weekend, near you, then popular trips (DSC-02), in Tunisia time, without repeats (F-07). */
async function EventSections() {
  const t = await getTranslations('Home');
  const tStates = await getTranslations('States');
  const { events } = await api();
  const [featured, next, tonightEvents, weekendEvents] = await Promise.all([
    events.upcoming({ limit: 8, featured: true }),
    events.upcoming({ limit: 24 }),
    events.upcoming({ limit: 8, when: 'tonight' }),
    events.upcoming({ limit: 12, when: 'weekend' }),
  ]);
  const { trending, tonight, weekend } = homeSections({
    featured,
    next,
    tonight: tonightEvents,
    weekend: weekendEvents,
  });
  if (next.length === 0) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6">
        <EmptyState
          title={tStates('emptyEventsTitle')}
          hint={t('noEventsHint')}
          action={
            <Button asChild>
              <Link href="/organizer/events/new">
                <CalendarPlus aria-hidden="true" />
                {t('organizePublic')}
              </Link>
            </Button>
          }
        />
      </div>
    );
  }
  return (
    <>
      {tonight.length > 0 ? (
        <Rail id="tonight" title={t('tonight')} href="/explore?when=tonight">
          <EventGrid events={tonight} />
        </Rail>
      ) : null}
      {weekend.length > 0 ? (
        <Rail id="weekend" title={t('weekend')} href="/explore?when=weekend">
          <EventGrid events={weekend} />
        </Rail>
      ) : null}
      <Rail id="near-me" title={t('nearMe')}>
        <NearMeRail />
      </Rail>
      {trending.length > 0 ? (
        <Rail
          id="trending"
          eyebrow={t('trendingEyebrow')}
          title={t('trendingTitle')}
          href="/explore"
        >
          <EventGrid events={trending} />
        </Rail>
      ) : null}
    </>
  );
}

function EventGrid({ events }: { events: EventCardDto[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

function EventGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}
