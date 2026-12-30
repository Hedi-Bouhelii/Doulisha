'use client';

import { formatEventDateTime, type Locale } from '@doulisha/i18n';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Loader2, Send } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';

import { Field, NativeSelect } from '@/components/doulisha/form-field';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

import { ContactYourself } from '../events/[id]/contact-yourself';

const MAX = 300;

/** PRT-06: one trip, who it would reach, and a few words. */
export function InviteToTrip({
  trips,
  linkBase,
}: {
  trips: RouterOutputs['organizer']['invitableTrips'];
  linkBase: string;
}) {
  const t = useTranslations('PastPeople');
  const locale = useLocale() as Locale;
  const trpc = useTRPC();
  const errorMessage = useErrorMessage();
  const [open, setOpen] = useState(false);
  const [eventId, setEventId] = useState(trips[0]?.id ?? '');
  const [note, setNote] = useState('');
  const audience = useQuery({
    ...trpc.organizer.inviteAudience.queryOptions({ eventId }),
    enabled: open && eventId !== '',
    staleTime: 0,
  });
  const send = useMutation(
    trpc.organizer.inviteToTrip.mutationOptions({ onSuccess: () => audience.refetch() }),
  );
  const trip = trips.find(({ id }) => id === eventId);
  const reach = audience.data;
  const error = send.error ?? audience.error;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (reach?.byEmail && !send.isPending) send.mutate({ eventId, note });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          send.reset();
          setNote('');
        }
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" data-testid="invite-people">
          <Send className="rtl:-scale-x-100" aria-hidden="true" />
          {t('invite')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogTitle>{t('invite')}</DialogTitle>
        <DialogDescription>{t('inviteHint')}</DialogDescription>
        {trip ? (
          <form onSubmit={onSubmit} className="space-y-4">
            <Field id="invite-trip" label={t('trip')}>
              <NativeSelect
                id="invite-trip"
                value={eventId}
                onChange={(e) => {
                  setEventId(e.target.value);
                  send.reset();
                }}
                data-testid="invite-trip"
              >
                {trips.map(({ id, title, startsAt }) => (
                  <option key={id} value={id}>
                    {`\u2068${title}\u2069 · ${formatEventDateTime(startsAt, locale)}`}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            {send.data ? (
              <p
                role="status"
                className="rounded-2xl bg-success-soft p-4 text-sm font-medium text-success"
                data-testid="invite-result"
              >
                {t('sent', { count: send.data.told })}
              </p>
            ) : reach ? (
              <>
                <div className="space-y-1 rounded-2xl bg-muted p-4 text-sm">
                  <p className="font-medium" data-testid="invite-reach">
                    {t('byEmail', { count: reach.byEmail })}
                  </p>
                  {reach.already > 0 ? (
                    <p className="text-muted-foreground">
                      {t('already', { count: reach.already })}
                    </p>
                  ) : null}
                </div>
                {reach.byEmail > 0 ? (
                  <>
                    <Field id="invite-note" label={t('note')} hint={`${note.length}/${MAX}`}>
                      <Textarea
                        id="invite-note"
                        dir="auto"
                        rows={3}
                        maxLength={MAX}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        data-testid="invite-note"
                      />
                    </Field>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={send.isPending || audience.isFetching}
                      data-testid="invite-send"
                    >
                      {send.isPending ? (
                        <Loader2 className="animate-spin" aria-hidden="true" />
                      ) : (
                        <Send className="rtl:-scale-x-100" aria-hidden="true" />
                      )}
                      {t('send')}
                    </Button>
                  </>
                ) : null}
              </>
            ) : error ? null : (
              <Loader2 className="mx-auto size-5 animate-spin text-primary" aria-hidden="true" />
            )}
            {error ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {errorMessage(error)}
              </p>
            ) : null}
            {reach ? (
              <ContactYourself
                people={reach.yourself}
                text={`${t('whatsapp', {
                  title: trip.title,
                  date: formatEventDateTime(trip.startsAt, locale),
                })} ${linkBase}${reach.slug}`}
              />
            ) : null}
          </form>
        ) : (
          <p className="rounded-2xl bg-muted p-4 text-sm">{t('noTrip')}</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
