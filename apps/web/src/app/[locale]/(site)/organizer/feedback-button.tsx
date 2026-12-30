'use client';

import { FEEDBACK_KINDS, FEEDBACK_MAX, type FeedbackKind } from '@doulisha/validators';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, MessageCircleQuestion } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { usePathname } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';

/** F-10, ORG-03: report a problem or suggest something, from any organizer page. */
export function FeedbackButton() {
  const t = useTranslations('Feedback');
  const trpc = useTRPC();
  const pathname = usePathname();
  const errorMessage = useErrorMessage();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<FeedbackKind>('problem');
  const [message, setMessage] = useState('');
  const feedback = useMutation(
    trpc.safety.feedback.mutationOptions({ onSuccess: () => setMessage('') }),
  );

  function toggle(next: boolean) {
    setOpen(next);
    if (!next) feedback.reset();
  }

  return (
    <Dialog open={open} onOpenChange={toggle}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="min-h-11" data-testid="feedback-open">
          <MessageCircleQuestion aria-hidden="true" />
          {t('open')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        {feedback.isSuccess ? (
          <div className="space-y-3 py-2 text-center" data-testid="feedback-sent">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="size-7" aria-hidden="true" />
            </span>
            <DialogTitle>{t('sent')}</DialogTitle>
            <DialogDescription>{t('sentHint')}</DialogDescription>
            <Button className="w-full sm:w-auto" onClick={() => toggle(false)}>
              {t('close')}
            </Button>
          </div>
        ) : (
          <>
            <DialogTitle>{t('title')}</DialogTitle>
            <DialogDescription>{t('hint')}</DialogDescription>
            <RadioGroup
              value={kind}
              onValueChange={(value) => setKind(value as FeedbackKind)}
              className="gap-2 sm:grid-cols-2"
            >
              {FEEDBACK_KINDS.map((k) => (
                <Label
                  key={k}
                  htmlFor={`feedback-${k}`}
                  className={cn(
                    'flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 font-normal transition-colors',
                    kind === k
                      ? 'border-primary bg-primary-soft/50'
                      : 'border-border/70 hover:bg-accent',
                  )}
                >
                  <RadioGroupItem id={`feedback-${k}`} value={k} data-testid={`feedback-${k}`} />
                  {t(`kinds.${k}`)}
                </Label>
              ))}
            </RadioGroup>
            <div className="space-y-1.5">
              <Label htmlFor="feedback-message">{t('message')}</Label>
              <Textarea
                id="feedback-message"
                value={message}
                maxLength={FEEDBACK_MAX}
                rows={5}
                onChange={(e) => setMessage(e.target.value)}
                aria-describedby="feedback-message-hint"
                data-testid="feedback-message"
              />
              <p id="feedback-message-hint" className="text-sm text-muted-foreground">
                {t('messageHint')}
              </p>
            </div>
            {feedback.error ? (
              <p
                role="alert"
                className="rounded-2xl bg-destructive-soft px-4 py-3 text-sm text-destructive"
              >
                {errorMessage(feedback.error)}
              </p>
            ) : null}
            <DialogFooter>
              <Button variant="outline" onClick={() => toggle(false)}>
                {t('cancel')}
              </Button>
              <Button
                disabled={feedback.isPending || message.trim().length < 5}
                onClick={() => feedback.mutate({ kind, message, page: pathname })}
                data-testid="feedback-send"
              >
                {t('send')}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
