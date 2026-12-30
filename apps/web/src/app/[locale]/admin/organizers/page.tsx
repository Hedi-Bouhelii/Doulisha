import type { RouterOutputs } from '@/trpc/types';
import { formatEventDateTime, type Locale } from '@doulisha/i18n';
import { BadgeCheck } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/doulisha/empty-state';
import { BackLink, PageHeader } from '@/components/doulisha/page';
import { resolveLocale } from '@/i18n/locale';
import { Link } from '@/i18n/navigation';
import { api } from '@/trpc/server';

import { VerificationActions } from './verification-actions';

type Row = RouterOutputs['admin']['verifications']['requests'][number];

/** ACC-03: requests for the verified badge, then the organizers who have it. */
export default async function AdminOrganizersPage({
  params,
}: PageProps<'/[locale]/admin/organizers'>) {
  const locale = await resolveLocale(params);
  const t = await getTranslations('AdminTools');
  const tAdmin = await getTranslations('Admin');
  const { requests, verified } = await (await api()).admin.verifications();
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <BackLink href="/admin">{tAdmin('title')}</BackLink>
      <PageHeader title={t('organizers')} description={t('organizersHint')} />
      <section aria-labelledby="requests" className="mt-8">
        <h2 id="requests" className="mb-4 font-sans text-lg font-semibold">
          {t('requests', { count: requests.length })}
        </h2>
        {requests.length === 0 ? (
          <EmptyState size="compact" icon={BadgeCheck} title={t('noRequests')} />
        ) : (
          <ul className="space-y-3">
            {requests.map((row) => (
              <Organizer key={row.profileId} row={row} locale={locale} />
            ))}
          </ul>
        )}
      </section>
      {verified.length > 0 ? (
        <section aria-labelledby="verified" className="mt-10">
          <h2 id="verified" className="mb-4 font-sans text-lg font-semibold">
            {t('verified', { count: verified.length })}
          </h2>
          <ul className="space-y-3">
            {verified.map((row) => (
              <Organizer key={row.profileId} row={row} locale={locale} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

async function Organizer({ row, locale }: { row: Row; locale: Locale }) {
  const t = await getTranslations('AdminTools');
  const tOrganizer = await getTranslations('Organizer');
  const phone = row.contactPhone ?? row.owner.phone;
  const facts = [
    tOrganizer(`legal.${row.legalStatus}`),
    t('published', { count: row.events }),
    row.requestedAt ? t('asked', { date: formatEventDateTime(row.requestedAt, locale) }) : null,
  ].filter((fact) => fact !== null);
  return (
    <li
      className="space-y-3 rounded-2xl border border-border/70 bg-card p-4"
      data-testid="verification-item"
    >
      <div>
        <Link
          href={`/organizers/${row.slug}`}
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
        >
          <bdi>{row.name}</bdi>
          {row.verifiedAt ? <BadgeCheck className="size-4" aria-hidden="true" /> : null}
        </Link>
        <p className="text-sm text-muted-foreground">{facts.join(' · ')}</p>
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <bdi>{row.owner.name}</bdi>
        {phone ? (
          <a href={`tel:${phone}`} dir="ltr" className="underline underline-offset-4">
            {phone}
          </a>
        ) : null}
        {row.contactEmail ? (
          <a
            href={`mailto:${row.contactEmail}`}
            dir="ltr"
            className="break-all underline underline-offset-4"
          >
            {row.contactEmail}
          </a>
        ) : null}
        {Object.entries(row.socialLinks).map(([network, url]) => (
          <a
            key={network}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="capitalize underline underline-offset-4"
          >
            {network}
          </a>
        ))}
      </p>
      <VerificationActions profileId={row.profileId} verified={row.verifiedAt !== null} />
    </li>
  );
}
