'use client';

import { ALERT_KINDS, type AlertKind } from '@doulisha/validators';
import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

import { Field } from '@/components/doulisha/form-field';
import { WhatsAppIcon } from '@/components/doulisha/social-icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

type Status = NonNullable<RouterOutputs['whatsapp']['status']>;

/** WAP-02: the organizer's WhatsApp number, proved with a code, and the alerts sent to it. */
export function WhatsAppAlerts({ status }: { status: Status }) {
  const t = useTranslations('WhatsApp');
  const trpc = useTRPC();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const [changing, setChanging] = useState(false);
  const [phone, setPhone] = useState(status.phone ?? status.pendingPhone ?? '');
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [alerts, setAlerts] = useState<AlertKind[]>(status.alerts);
  const [error, setError] = useState<string | null>(null);

  const shown = {
    onMutate: () => setError(null),
    onError: (e: unknown) => setError(errorMessage(e)),
  };
  const request = useMutation(
    trpc.whatsapp.requestCode.mutationOptions({ ...shown, onSuccess: () => setCodeSent(true) }),
  );
  const confirm = useMutation(
    trpc.whatsapp.confirm.mutationOptions({
      ...shown,
      onSuccess: () => {
        if (!status.phone) setAlerts([...ALERT_KINDS]);
        setChanging(false);
        setCodeSent(false);
        setCode('');
        router.refresh();
      },
    }),
  );
  const save = useMutation(trpc.whatsapp.setAlerts.mutationOptions(shown));
  const unlink = useMutation(
    trpc.whatsapp.unlink.mutationOptions({
      ...shown,
      onSuccess: () => {
        setAlerts([]);
        setPhone('');
        toast.success(t('unlinked'));
        router.refresh();
      },
    }),
  );
  const linked = status.phone !== null && !changing;

  function toggle(kind: AlertKind, on: boolean) {
    const before = alerts;
    const next = on ? [...alerts, kind] : alerts.filter((k) => k !== kind);
    setAlerts(next);
    save.mutate({ alerts: next }, { onError: () => setAlerts(before) });
  }

  return (
    <section
      aria-labelledby="whatsapp-alerts"
      className="mt-10 space-y-5 rounded-3xl border border-border/70 bg-card p-5 shadow-card sm:p-6"
      data-testid="whatsapp-alerts"
    >
      <div>
        <h2
          id="whatsapp-alerts"
          className="flex items-center gap-2 font-sans text-lg font-semibold"
        >
          <WhatsAppIcon className="size-5 text-[#25A55F]" />
          {t('title')}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t('hint')}</p>
      </div>

      {linked ? (
        <>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <bdi dir="ltr" className="ltr-nums font-semibold" data-testid="whatsapp-number">
              {status.phone}
            </bdi>
            <Button
              variant="ghost"
              size="sm"
              className="min-h-11"
              onClick={() => setChanging(true)}
            >
              {t('change')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="min-h-11 text-destructive"
              disabled={unlink.isPending}
              onClick={() => unlink.mutate()}
              data-testid="whatsapp-unlink"
            >
              {t('unlink')}
            </Button>
          </p>
          <ul className="divide-y divide-border/60">
            {ALERT_KINDS.map((kind) => (
              <li key={kind} className="flex min-h-14 items-center justify-between gap-4 py-2">
                <Label htmlFor={`alert-${kind}`} className="font-normal">
                  {t(`alerts.${kind}`)}
                </Label>
                <Switch
                  id={`alert-${kind}`}
                  checked={alerts.includes(kind)}
                  onCheckedChange={(on) => toggle(kind, on)}
                  data-testid={`alert-${kind}`}
                />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <form
          className="max-w-sm space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (codeSent) confirm.mutate({ code });
            else request.mutate({ phone });
          }}
        >
          {codeSent ? (
            <Field id="whatsapp-code" label={t('code')} hint={t('codeHint')}>
              <Input
                id="whatsapp-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                dir="ltr"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                className="h-11 tracking-[0.3em]"
                data-testid="whatsapp-code"
              />
            </Field>
          ) : (
            <Field id="whatsapp-phone" label={t('phone')} hint={t('consent')}>
              <Input
                id="whatsapp-phone"
                type="tel"
                autoComplete="tel"
                dir="ltr"
                value={phone}
                maxLength={20}
                onChange={(e) => setPhone(e.target.value)}
                className="h-11"
                data-testid="whatsapp-phone"
              />
            </Field>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              disabled={
                request.isPending ||
                confirm.isPending ||
                (codeSent ? code.length !== 6 : phone.replace(/\D/g, '').length < 8)
              }
              data-testid="whatsapp-submit"
            >
              {codeSent ? t('confirm') : t('sendCode')}
            </Button>
            {codeSent ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setCodeSent(false);
                  setCode('');
                  setError(null);
                }}
              >
                {t('otherNumber')}
              </Button>
            ) : status.phone ? (
              <Button type="button" variant="ghost" onClick={() => setChanging(false)}>
                {t('cancel')}
              </Button>
            ) : null}
          </div>
        </form>
      )}
      {error ? (
        <p
          role="alert"
          className="rounded-2xl bg-destructive-soft px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
    </section>
  );
}
