'use client';

import { useMutation } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useEffectEvent } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';

const KEY = 'doulisha.favorite';

/**
 * DSC-06: keeps a trip, a place or a shared plan. A visitor signs in at that
 * moment; the favorite is saved by itself when they come back.
 */
export function FavoriteButton({
  target,
  saved: initial,
  signedIn,
  returnPath,
  iconOnly = false,
  className,
}: {
  target: { kind: 'trip' | 'place' | 'plan'; id: string };
  saved: boolean;
  signedIn: boolean;
  returnPath: string;
  iconOnly?: boolean;
  className?: string;
}) {
  const t = useTranslations('Favorites');
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const set = useMutation(useTRPC().favorites.set.mutationOptions());
  // What was just asked for, until it fails.
  const saved = set.variables && !set.isError ? set.variables.saved : initial;
  const name = `${target.kind}:${target.id}`;

  async function change(next: boolean) {
    if (!signedIn) {
      try {
        sessionStorage.setItem(KEY, name);
      } catch {
        // Without storage they tap again after signing in.
      }
      router.push(`/sign-in?next=${encodeURIComponent(returnPath)}`);
      return;
    }
    try {
      await set.mutateAsync({ target, saved: next });
      toast.success(t(next ? 'added' : 'removed'));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  const resume = useEffectEvent(() => {
    try {
      if (sessionStorage.getItem(KEY) !== name) return;
      sessionStorage.removeItem(KEY);
    } catch {
      return;
    }
    void change(true);
  });
  useEffect(() => {
    if (signedIn) resume();
  }, [signedIn]);

  const label = t(saved ? 'remove' : 'add');
  return (
    <Button
      type="button"
      variant={iconOnly ? 'secondary' : 'outline'}
      size={iconOnly ? 'icon' : 'lg'}
      className={className}
      disabled={set.isPending}
      aria-pressed={iconOnly ? saved : undefined}
      aria-label={iconOnly ? t('add') : undefined}
      onClick={() => void change(!saved)}
      data-testid="favorite"
    >
      <Heart className={cn(saved && 'fill-current text-destructive')} aria-hidden="true" />
      {iconOnly ? null : label}
    </Button>
  );
}
