'use client';

import { formatTime, toTunisInput, type Locale } from '@doulisha/i18n';
import { useMutation } from '@tanstack/react-query';
import { ListChecks, MapPin } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

import { PlanEditor } from '@/components/doulisha/plan-editor';
import { OsmAttribution } from '@/components/doulisha/osm-attribution';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { stopsToSave, type PlanStop } from '@/lib/plan-stops';
import { useTRPC } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

type Plan = RouterOutputs['invitations']['byToken']['plan'];

/** INV-04: the plan of a private event; its host edits it here. */
export function InvitePlan({
  eventId,
  startsAt,
  plan,
  canEdit,
}: {
  eventId: string;
  startsAt: Date;
  plan: Plan;
  canEdit: boolean;
}) {
  const t = useTranslations('Host.plan');
  const tPlaces = useTranslations('Places');
  const locale = useLocale() as Locale;
  const trpc = useTRPC();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const [stops, setStops] = useState<PlanStop[] | null>(null);
  const save = useMutation(
    trpc.invitations.setPlan.mutationOptions({
      onSuccess: () => {
        toast.success(t('saved'));
        setStops(null);
        router.refresh();
      },
      onError: (error) => toast.error(errorMessage(error)),
    }),
  );
  if (plan.length === 0 && !canEdit) return null;

  return (
    <section aria-labelledby="plan-title" className="mt-10" data-testid="invite-plan">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="plan-title" className="font-sans text-xl font-semibold">
          {t('heading')}
        </h2>
        {canEdit && !stops ? (
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setStops(
                plan.map((step) => ({
                  key: step.id,
                  title: step.title,
                  placeId: step.placeId,
                  time: step.startsAt ? toTunisInput(step.startsAt).slice(11, 16) : '',
                })),
              )
            }
            data-testid="plan-edit"
          >
            <ListChecks aria-hidden="true" />
            {plan.length > 0 ? t('edit') : t('create')}
          </Button>
        ) : null}
      </div>
      {stops ? (
        <div className="space-y-4 rounded-2xl border border-border/70 bg-card p-4 shadow-card">
          <PlanEditor stops={stops} onChange={setStops} />
          <div className="flex gap-2">
            <Button
              type="button"
              disabled={save.isPending}
              onClick={() => save.mutate({ eventId, stops: stopsToSave(stops, startsAt) })}
              data-testid="plan-save"
            >
              {save.isPending ? t('saving') : t('save')}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setStops(null)}>
              {t('cancel')}
            </Button>
          </div>
        </div>
      ) : plan.length > 0 ? (
        <>
          <ol className="space-y-3">
            {plan.map((step, i) => (
              <li
                key={step.id}
                className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-card"
              >
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary"
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <bdi className="block font-medium">{step.title}</bdi>
                  {step.startsAt ? (
                    <span className="ltr-nums text-sm text-muted-foreground">
                      {formatTime(step.startsAt, locale)}
                    </span>
                  ) : null}
                </span>
                {step.point ? (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${step.point.lat},${step.point.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${tPlaces('directions')} : ${step.title}`}
                    className="flex size-11 shrink-0 items-center justify-center rounded-full text-primary hover:bg-primary-soft"
                  >
                    <MapPin className="size-5" aria-hidden="true" />
                  </a>
                ) : null}
              </li>
            ))}
          </ol>
          {plan.some((step) => step.placeId) ? <OsmAttribution className="mt-2" /> : null}
        </>
      ) : null}
    </section>
  );
}
