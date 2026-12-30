'use client';

import { formatEventDateTime, type Locale } from '@doulisha/i18n';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Loader2, Megaphone, Send } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';

import { Field } from '@/components/doulisha/form-field';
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

import { ContactYourself } from './contact-yourself';

const MIN = 5;
const MAX = 500;

/** COM-02: one message to everyone who has a place; then who is left to contact. */
export function MessageAttendees({ eventId }: { eventId: string }) {
  const t = useTranslations('Organizer');
  const locale = useLocale() as Locale;
  const trpc = useTRPC();
  const errorMessage = useErrorMessage();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const history = useQuery({
    ...trpc.organizer.broadcasts.queryOptions({ eventId }),
    enabled: open,
    staleTime: 0,
  });
  const send = useMutation(trpc.organizer.broadcast.mutationOptions());
  const result = send.data;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (message.trim().length >= MIN && !send.isPending) send.mutate({ eventId, message });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          send.reset();
          setMessage('');
        }
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="outline" data-testid="message-attendees">
          <Megaphone aria-hidden="true" />
          {t('message')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogTitle>{t('message')}</DialogTitle>
        <DialogDescription>{t('messageHint')}</DialogDescription>
        {result ? (
          <div className="space-y-4">
            <p
              role="status"
              className="rounded-2xl bg-muted p-4 text-sm"
              data-testid="broadcast-result"
            >
              {t('messageSent', { count: result.told })}
            </p>
            <ContactYourself people={result.unreached} text={message.trim()} />
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <Field
              id="broadcast"
              label={t('messageLabel')}
              hint={`${message.length}/${MAX}`}
              error={send.error ? errorMessage(send.error) : undefined}
            >
              <Textarea
                id="broadcast"
                dir="auto"
                rows={5}
                maxLength={MAX}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                data-testid="broadcast-text"
              />
            </Field>
            <Button
              type="submit"
              className="w-full"
              disabled={send.isPending || message.trim().length < MIN}
              data-testid="broadcast-send"
            >
              {send.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Send className="rtl:-scale-x-100" aria-hidden="true" />
              )}
              {t('messageSend')}
            </Button>
            {history.data?.length ? (
              <section aria-label={t('messageHistory')} className="border-t border-border pt-4">
                <h3 className="font-sans text-sm font-semibold">{t('messageHistory')}</h3>
                <ul className="mt-2 space-y-2">
                  {history.data.map((past) => (
                    <li key={past.id} className="rounded-xl bg-muted/70 p-3 text-sm">
                      <p dir="auto" className="whitespace-pre-line">
                        {past.message}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatEventDateTime(past.createdAt, locale)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
