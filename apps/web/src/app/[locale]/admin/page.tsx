import {
  BadgeCheck,
  ChartColumn,
  Flag,
  Inbox,
  LayoutTemplate,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { PageHeader } from '@/components/doulisha/page';
import { Badge } from '@/components/ui/badge';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { api } from '@/trpc/server';

import { DataExplorer } from './data-explorer';

/** Back office home: what waits for an answer, and the data explorer. */
export default async function AdminPage({ params }: PageProps<'/[locale]/admin'>) {
  await resolveLocale(params);
  const t = await getTranslations('Admin');
  const tFeedback = await getTranslations('Feedback');
  const tTemplates = await getTranslations('AdminTemplates');
  const tTools = await getTranslations('AdminTools');
  const queues = await (await api()).admin.queues();
  const tKpis = await getTranslations('Kpis');
  const tPlanner = await getTranslations('AdminPlanner');
  const tPlaces = await getTranslations('AdminPlaces');
  const links = [
    { href: '/admin/kpis', icon: ChartColumn, label: tKpis('title'), count: 0 },
    { href: '/admin/planner', icon: Sparkles, label: tPlanner('title'), count: 0 },
    { href: '/admin/reports', icon: Flag, label: tTools('reports'), count: queues.reports },
    {
      href: '/admin/organizers',
      icon: BadgeCheck,
      label: tTools('organizers'),
      count: queues.verifications,
    },
    {
      href: '/admin/feedback',
      icon: Inbox,
      label: tFeedback('adminTitle'),
      count: queues.feedback,
    },
    { href: '/admin/events', icon: Star, label: tTools('events'), count: 0 },
    { href: '/admin/places', icon: MapPin, label: tPlaces('title'), count: 0 },
    { href: '/admin/templates', icon: LayoutTemplate, label: tTemplates('title'), count: 0 },
  ];
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader title={t('title')} />
      <nav aria-label={t('title')} className="mt-6">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {links.map(({ href, icon: Icon, label, count }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex min-h-14 items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 font-medium shadow-card transition-colors hover:border-primary/25"
              >
                <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0 flex-1">{label}</span>
                {count > 0 ? <Badge>{count}</Badge> : null}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <h2 className="mt-10 font-sans text-lg font-semibold">{t('dataExplorer')}</h2>
      <DataExplorer />
    </div>
  );
}
