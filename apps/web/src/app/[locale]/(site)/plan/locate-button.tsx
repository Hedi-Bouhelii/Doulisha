'use client';

import { LocateFixed } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { locate } from '@/components/doulisha/near-me';
import { Button } from '@/components/ui/button';

export type Position = { lat: number; lng: number };

export function LocateButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  const t = useTranslations('Planner.flow');
  return (
    <Button
      type="button"
      size="lg"
      className="w-full sm:w-auto"
      disabled={busy}
      onClick={onClick}
      data-testid="planner-locate"
    >
      <LocateFixed aria-hidden="true" />
      {busy ? t('locating') : t('useLocation')}
    </Button>
  );
}

/** The results need the position again, after a reload: asked for when tapped. */
export function LocateAgain({ onPosition }: { onPosition: (position: Position) => void }) {
  const t = useTranslations('Planner.flow');
  const [state, setState] = useState<'idle' | 'locating' | 'denied'>('idle');
  return (
    <div className="space-y-2">
      <LocateButton
        busy={state === 'locating'}
        onClick={() => {
          setState('locating');
          void locate().then((found) => {
            setState(found ? 'idle' : 'denied');
            if (found) onPosition(found);
          });
        }}
      />
      <p className="text-sm text-muted-foreground" role="status">
        {state === 'denied' ? t('locationDenied') : t('locationPrivacy')}
      </p>
    </div>
  );
}
