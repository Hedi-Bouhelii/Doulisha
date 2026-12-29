'use client';

import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { readUtm } from '@/lib/utm';
import { analyticsOn } from '@/lib/visit';
import { useTRPC } from '@/trpc/client';

/** Counts a funnel step seen by the browser (F-04). Renders nothing. */
export function TrackVisit({
  name,
  eventId,
}: {
  name: 'link_opened' | 'booking_started';
  eventId: string;
}) {
  const trpc = useTRPC();
  const { mutate } = useMutation(trpc.analytics.visit.mutationOptions());
  const sent = useRef(false);
  useEffect(() => {
    if (!analyticsOn || sent.current) return;
    sent.current = true;
    const source =
      new URLSearchParams(window.location.search).get('utm_source') ?? readUtm().source;
    mutate({ name, eventId, ...(source ? { source: source.slice(0, 60) } : {}) });
  }, [mutate, name, eventId]);
  return null;
}
