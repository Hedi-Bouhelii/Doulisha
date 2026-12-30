'use client';

import { ArrowDown, ArrowUp, MapPin, Plus, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { PlanStop } from '@/lib/plan-stops';

import { PlaceSearch } from './place-search';

const MAX_STOPS = 10;

/** INV-04: the plan of a private event: places or anything else, in order, with a time if wanted. */
export function PlanEditor({
  stops,
  onChange,
}: {
  stops: PlanStop[];
  onChange: (stops: PlanStop[]) => void;
}) {
  const t = useTranslations('Host.plan');
  const [text, setText] = useState('');

  const update = (key: string, change: Partial<PlanStop>) =>
    onChange(stops.map((stop) => (stop.key === key ? { ...stop, ...change } : stop)));
  function move(index: number, by: number) {
    const next = [...stops];
    const [stop] = next.splice(index, 1);
    next.splice(index + by, 0, stop!);
    onChange(next);
  }
  function add(title: string, placeId: string | null) {
    if (!title.trim()) return;
    onChange([...stops, { key: crypto.randomUUID(), title: title.trim(), placeId, time: '' }]);
    setText('');
  }

  return (
    <div className="space-y-4">
      {stops.length > 0 ? (
        <ol className="space-y-3">
          {stops.map((stop, i) => (
            <li
              key={stop.key}
              className="space-y-3 rounded-2xl border border-border/70 bg-background p-3"
              data-testid="plan-stop"
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary"
                >
                  {i + 1}
                </span>
                <Input
                  value={stop.title}
                  onChange={(e) => update(stop.key, { title: e.target.value })}
                  maxLength={120}
                  aria-label={t('stopTitle', { number: i + 1 })}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <Label htmlFor={`time-${stop.key}`} className="text-xs text-muted-foreground">
                  {t('time')}
                </Label>
                <Input
                  id={`time-${stop.key}`}
                  type="time"
                  value={stop.time}
                  onChange={(e) => update(stop.key, { time: e.target.value })}
                  className="w-30 px-2.5"
                />
                <span className="ms-auto flex">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={i === 0}
                    aria-label={t('moveUp', { title: stop.title })}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={i === stops.length - 1}
                    aria-label={t('moveDown', { title: stop.title })}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t('remove', { title: stop.title })}
                    onClick={() => onChange(stops.filter(({ key }) => key !== stop.key))}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </span>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {stops.length < MAX_STOPS ? (
        <div className="space-y-2">
          <Label htmlFor="plan-add">
            <MapPin className="size-4 text-primary" aria-hidden="true" />
            {t('add')}
          </Label>
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <PlaceSearch
                id="plan-add"
                value={text}
                picked={false}
                onType={setText}
                onPick={(place) => add(place.name, place.id)}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={!text.trim()}
              aria-label={t('addText')}
              onClick={() => add(text, null)}
              data-testid="plan-add-text"
            >
              <Plus aria-hidden="true" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{t('addHint')}</p>
        </div>
      ) : null}
    </div>
  );
}
