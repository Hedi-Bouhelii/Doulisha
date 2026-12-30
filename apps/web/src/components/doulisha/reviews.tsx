'use client';

import { formatDate, type Locale } from '@doulisha/i18n';
import { REVIEW_MAX_LENGTH } from '@doulisha/validators';
import { useMutation } from '@tanstack/react-query';
import { MessageSquareReply, Star } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Link, useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

import { EmptyState } from './empty-state';
import { initials } from './friends-going';
import { RatingLine, Stars } from './rating';
import { ItemMenu } from './safety';

type Reviews = RouterOutputs['reviews']['forOrganizer'];
type Review = Reviews['items'][number];
type Own = RouterOutputs['reviews']['own'];

/** TRS-02: what people who were there say, with the form for those who may write. */
export function ReviewList({
  reviews,
  own,
  eventId,
  signedIn,
}: {
  reviews: Reviews;
  /** On a trip's page: what the reader may write or wrote about it. */
  own?: Own;
  eventId?: string;
  signedIn: boolean;
}) {
  const t = useTranslations('Reviews');
  return (
    <div className="space-y-6">
      {own?.canReview && eventId ? <ReviewForm eventId={eventId} review={own.review} /> : null}
      {reviews.rating ? (
        <RatingLine rating={reviews.rating} className="text-base" />
      ) : own?.canReview ? null : (
        <EmptyState icon={Star} size="compact" title={t('empty')} hint={t('emptyHint')} />
      )}
      {reviews.items.length > 0 ? (
        <ul className="space-y-4" data-testid="reviews">
          {reviews.items.map((review) => (
            <ReviewItem key={review.id} review={review} signedIn={signedIn} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function ReviewForm({ eventId, review }: { eventId: string; review: Own['review'] }) {
  const t = useTranslations('Reviews');
  const trpc = useTRPC();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const [editing, setEditing] = useState(review === null);
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [body, setBody] = useState(review?.body ?? '');
  const save = useMutation(trpc.reviews.save.mutationOptions());
  const remove = useMutation(trpc.reviews.remove.mutationOptions());
  const busy = save.isPending || remove.isPending;
  const onError = (error: unknown) => toast.error(errorMessage(error));

  if (!editing) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/70 bg-card p-4">
        <span className="font-semibold">{t('yours')}</span>
        <Stars value={rating} />
        <Button
          variant="outline"
          className="ms-auto"
          onClick={() => setEditing(true)}
          data-testid="review-edit"
        >
          {t('edit')}
        </Button>
      </div>
    );
  }
  return (
    <form
      className="space-y-4 rounded-2xl border border-border/70 bg-card p-4 shadow-card sm:p-5"
      data-testid="review-form"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(
          { eventId, rating, body },
          {
            onSuccess: () => {
              setEditing(false);
              toast.success(t('saved'));
              router.refresh();
            },
            onError,
          },
        );
      }}
    >
      <fieldset>
        <legend className="font-semibold">{t('question')}</legend>
        <div className="mt-2 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="flex size-12 cursor-pointer items-center justify-center rounded-xl hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring"
              data-testid={`review-star-${n}`}
            >
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
                aria-label={t('stars', { count: n })}
              />
              <Star
                aria-hidden="true"
                className={cn(
                  'size-8',
                  n <= rating ? 'fill-highlight text-highlight' : 'text-muted-foreground/50',
                )}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="space-y-1.5">
        <Label htmlFor="review-body">{t('body')}</Label>
        <Textarea
          id="review-body"
          dir="auto"
          value={body}
          maxLength={REVIEW_MAX_LENGTH}
          onChange={(event) => setBody(event.target.value)}
          data-testid="review-body"
        />
        <p className="text-sm text-muted-foreground">{t('public')}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={rating === 0 || busy} data-testid="review-save">
          {t('send')}
        </Button>
        {review ? (
          <Button
            type="button"
            variant="ghost"
            className="text-destructive"
            disabled={busy}
            onClick={() =>
              remove.mutate(
                { eventId },
                {
                  onSuccess: () => {
                    setRating(0);
                    setBody('');
                    toast.success(t('removed'));
                    router.refresh();
                  },
                  onError,
                },
              )
            }
            data-testid="review-remove"
          >
            {t('remove')}
          </Button>
        ) : null}
      </div>
    </form>
  );
}

function ReviewItem({ review, signedIn }: { review: Review; signedIn: boolean }) {
  const t = useTranslations('Reviews');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [answering, setAnswering] = useState(false);
  const { author } = review;
  return (
    <li className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5" data-testid="review">
      <div className="flex items-start gap-3">
        <Avatar className="size-10">
          {author.image ? <AvatarImage src={author.image} alt="" /> : null}
          <AvatarFallback>{initials(author.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p dir="auto" className="truncate text-start font-semibold">
            {author.name}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            <Stars value={review.rating} />
            {formatDate(review.createdAt, locale)}
          </p>
        </div>
        {signedIn && !review.isMine ? (
          <ItemMenu
            report={{ type: 'review', id: review.id }}
            author={author}
            onBlocked={() => router.refresh()}
            label={t('menu', { name: author.name })}
          />
        ) : null}
      </div>
      {review.body ? (
        <p dir="auto" className="mt-3 text-start leading-relaxed whitespace-pre-line">
          {review.body}
        </p>
      ) : null}
      {review.event ? (
        <p className="mt-2 text-sm text-muted-foreground">
          <Link
            href={`/events/${review.event.slug}`}
            className="underline-offset-4 hover:underline"
            dir="auto"
          >
            {review.event.title}
          </Link>
        </p>
      ) : null}
      {review.reply && !answering ? (
        <div className="mt-4 rounded-xl bg-muted/60 px-4 py-3" data-testid="review-reply">
          <p className="text-sm font-semibold">{t('organizerReply')}</p>
          <p dir="auto" className="mt-1 text-start text-sm leading-relaxed whitespace-pre-line">
            {review.reply}
          </p>
        </div>
      ) : null}
      {review.canReply ? (
        answering ? (
          <ReplyForm review={review} onDone={() => setAnswering(false)} />
        ) : (
          <Button
            variant="ghost"
            className="mt-2 min-h-11 text-primary"
            onClick={() => setAnswering(true)}
            data-testid="review-answer"
          >
            <MessageSquareReply aria-hidden="true" />
            {t(review.reply ? 'editReply' : 'reply')}
          </Button>
        )
      ) : null}
    </li>
  );
}

function ReplyForm({ review, onDone }: { review: Review; onDone: () => void }) {
  const t = useTranslations('Reviews');
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const [reply, setReply] = useState(review.reply ?? '');
  const save = useMutation(useTRPC().reviews.reply.mutationOptions());
  return (
    <form
      className="mt-4 space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(
          { reviewId: review.id, reply },
          {
            onSuccess: () => {
              onDone();
              router.refresh();
            },
            onError: (error) => toast.error(errorMessage(error)),
          },
        );
      }}
    >
      <Label htmlFor={`reply-${review.id}`}>{t('replyLabel')}</Label>
      <Textarea
        id={`reply-${review.id}`}
        dir="auto"
        value={reply}
        maxLength={REVIEW_MAX_LENGTH}
        onChange={(event) => setReply(event.target.value)}
        data-testid="review-reply-text"
      />
      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={save.isPending || (!reply.trim() && !review.reply)}
          data-testid="review-reply-send"
        >
          {t('send')}
        </Button>
        <Button type="button" variant="ghost" onClick={onDone}>
          {t('cancel')}
        </Button>
      </div>
    </form>
  );
}
