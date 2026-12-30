'use client';

import type { PlannerAnswers } from '@doulisha/templates';
import type { ComponentProps, MouseEvent } from 'react';

import { Link } from '@/i18n/navigation';

import { planHref } from './plan-href';

/** Moves to other answers from code; `StepLink` does the same from a tap. */
export function goTo(answers: PlannerAnswers, locale: string, { replace = false } = {}) {
  const url = `/${locale}${planHref(answers)}`;
  // Inside a step, "back" still leaves the step.
  if (replace) return window.history.replaceState(null, '', url);
  window.history.pushState(null, '', url);
  window.scrollTo(0, 0);
}

/**
 * A link to other answers. The page already has everything it needs, so the
 * address changes without asking the server; it stays a real link for a new
 * tab and before the scripts are loaded.
 */
export function StepLink({
  to,
  keepScroll = false,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href' | 'onClick'> & {
  to: PlannerAnswers;
  /** For choices inside the same step. */
  keepScroll?: boolean;
}) {
  function go(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.pushState(null, '', event.currentTarget.href);
    if (!keepScroll) window.scrollTo(0, 0);
  }
  return <Link href={planHref(to)} prefetch={false} onClick={go} {...props} />;
}

export const chipClass = (active: boolean) =>
  active
    ? 'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-primary bg-primary px-4 text-sm font-medium text-primary-foreground'
    : 'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-border/80 bg-card px-4 text-sm font-medium transition-colors hover:border-primary/35 hover:bg-primary-soft/50';
