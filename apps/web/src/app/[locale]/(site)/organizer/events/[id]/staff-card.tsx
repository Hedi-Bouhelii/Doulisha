'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Check, Copy, IdCard, Loader2, MessageCircle, Plus, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import { Field } from '@/components/doulisha/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

type Helper = RouterOutputs['staff']['list'][number];

/** People who help at the door: a link for each, sent by the organizer. */
export function StaffCard({
  eventId,
  title,
  initialStaff,
  linkBase,
}: {
  eventId: string;
  title: string;
  initialStaff: Helper[];
  linkBase: string;
}) {
  const t = useTranslations('Staff');
  const trpc = useTRPC();
  const errorMessage = useErrorMessage();
  const [name, setName] = useState('');
  const list = useQuery({
    ...trpc.staff.list.queryOptions({ eventId }),
    initialData: initialStaff,
  });
  const invite = useMutation(
    trpc.staff.invite.mutationOptions({
      onSuccess: async () => {
        await list.refetch();
        setName('');
      },
    }),
  );
  const remove = useMutation(
    trpc.staff.remove.mutationOptions({
      onSuccess: async () => {
        await list.refetch();
        toast.success(t('removed'));
      },
      onError: (e) => toast.error(errorMessage(e)),
    }),
  );
  const ready = name.trim().length >= 2 && !invite.isPending;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (ready) invite.mutate({ eventId, label: name });
  }

  return (
    <section
      aria-labelledby="staff-title"
      className="space-y-4 rounded-2xl border border-border/70 bg-card p-5 shadow-card"
    >
      <div>
        <h2 id="staff-title" className="flex items-center gap-2 font-sans text-base font-semibold">
          <IdCard className="size-5 text-primary" aria-hidden="true" />
          {t('title')}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t('hint')}</p>
      </div>
      {list.data.length > 0 ? (
        <ul className="divide-y divide-border/70">
          {list.data.map((helper) => (
            <li key={helper.id} className="py-3 first:pt-0" data-testid="staff-member">
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <p dir="auto" className="truncate font-medium">
                    {helper.label}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {helper.token ? t('waiting') : t('joined', { name: helper.member ?? '' })}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate({ staffId: helper.id })}
                  aria-label={t('removeName', { name: helper.label })}
                  title={t('remove')}
                  data-testid="staff-remove"
                >
                  <X aria-hidden="true" />
                </Button>
              </div>
              {helper.token ? (
                <StaffLink url={`${linkBase}${helper.token}`} text={t('shareText', { title })} />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      <form onSubmit={onSubmit} className="space-y-3">
        <Field
          id="staff-name"
          label={t('name')}
          error={invite.error ? errorMessage(invite.error) : undefined}
        >
          <Input
            id="staff-name"
            dir="auto"
            value={name}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
            data-testid="staff-name"
          />
        </Field>
        <Button
          type="submit"
          variant="outline"
          className="w-full"
          disabled={!ready}
          data-testid="staff-add"
        >
          {invite.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Plus aria-hidden="true" />
          )}
          {t('add')}
        </Button>
      </form>
    </section>
  );
}

function StaffLink({ url, text }: { url: string; text: string }) {
  const t = useTranslations('Staff');
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t('copy'), url);
    }
  }

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={() => void copy()}
        data-testid="staff-copy"
        data-url={url}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span aria-live="polite">{copied ? t('copied') : t('copy')}</span>
      </Button>
      <Button asChild variant="outline">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle aria-hidden="true" />
          WhatsApp
        </a>
      </Button>
    </div>
  );
}
