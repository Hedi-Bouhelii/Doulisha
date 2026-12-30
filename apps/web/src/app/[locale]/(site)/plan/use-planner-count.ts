'use client';

import {
  answersToQuery,
  plannerMoves,
  type PlannerAnswers,
  type PlannerMove,
  type PlannerQuestion,
} from '@doulisha/templates';
import { useEffect, useEffectEvent, useRef } from 'react';

import { useTRPCClient } from '@/trpc/client';

const KEY = 'doulisha.planner-steps';
/** For browsers without storage. */
const counted = new Set<string>();

/** Moves not counted yet in this tab: a figure is a number of visits, not of taps. */
function fresh(moves: PlannerMove[]): PlannerMove[] {
  try {
    for (const name of JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as string[]) {
      counted.add(name);
    }
  } catch {
    // Counted in memory only.
  }
  const added = moves.filter(({ step, detail }) => {
    // One intent per visit, the first: trying others is not another visitor.
    const name = step === 'intent' ? step : `${step}:${detail}`;
    return !counted.has(name) && counted.add(name);
  });
  try {
    sessionStorage.setItem(KEY, JSON.stringify([...counted]));
  } catch {
    // Same.
  }
  return added;
}

/** REC-07: tells the server a step happened, in fixed words. Never waits, never fails the page. */
export function usePlannerCount() {
  const client = useTRPCClient();
  return (...moves: PlannerMove[]) => {
    const added = fresh(moves);
    if (added.length > 0) client.planner.count.mutate({ moves: added }).catch(() => undefined);
  };
}

/** Counts the visitor's way through the questions. */
export function useCountedSteps(answers: PlannerAnswers, bank: PlannerQuestion[]) {
  const count = usePlannerCount();
  const before = useRef<PlannerAnswers | null>(null);
  const moved = useEffectEvent(() => {
    count(...plannerMoves(before.current, answers, bank));
    before.current = answers;
  });
  const query = answersToQuery(answers);
  useEffect(() => {
    moved();
  }, [query]);
}
