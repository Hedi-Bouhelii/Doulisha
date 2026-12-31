'use client';

import { answersToQuery, type PlannerAnswers } from '@doulisha/templates';
import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useEffect, useEffectEvent } from 'react';
import { toast } from 'sonner';

import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { useTRPC } from '@/trpc/client';

import { usePlannerCount } from './use-planner-count';

type Action =
  | {
      do: 'save';
      answers: PlannerAnswers;
      placeIds: string[];
      googlePlaceId: string | null;
      tripadvisorPlaceId: string | null;
      eventId: string | null;
      share: boolean;
    }
  | { do: 'want'; answers: PlannerAnswers };

const KEY = 'doulisha.plan-action';

/** The action asked for before signing in; only this tab could have left it. */
function takePending(): Action | null {
  try {
    const pending = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return pending ? (JSON.parse(pending) as Action) : null;
  } catch {
    return null;
  }
}

export type PlanActions = ReturnType<typeof usePlanActions>;

/**
 * REC-06: what needs an account. A visitor signs in at that moment, and the
 * action finishes by itself when they come back.
 */
export function usePlanActions(isMember: boolean, answers: PlannerAnswers) {
  const t = useTranslations('Planner.plan');
  const trpc = useTRPC();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const save = useMutation(trpc.planner.savePlan.mutationOptions());
  const want = useMutation(trpc.planner.wantTrip.mutationOptions());
  const count = usePlannerCount();

  async function run(action: Action) {
    if (!isMember) {
      try {
        sessionStorage.setItem(KEY, JSON.stringify(action));
      } catch {
        // Without storage they tap again after signing in.
      }
      router.push(`/sign-in?next=${encodeURIComponent(`/plan?${answersToQuery(answers)}`)}`);
      return;
    }
    try {
      if (action.do === 'want') {
        await want.mutateAsync({ answers: { ...action.answers } });
        count({ step: 'want', detail: '' });
        toast.success(t('wanted'));
      } else {
        const { do: _do, answers: about, ...plan } = action;
        const { id } = await save.mutateAsync({ ...plan, answers: { ...about } });
        count({ step: action.share ? 'share' : 'save', detail: '' });
        toast.success(t('saved'));
        router.push(`/plan/${id}`);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  const resume = useEffectEvent(() => {
    const pending = takePending();
    if (pending) void run(pending);
  });
  useEffect(() => {
    if (isMember) resume();
  }, [isMember]);

  return { run, busy: save.isPending || want.isPending, wanted: want.isSuccess };
}
