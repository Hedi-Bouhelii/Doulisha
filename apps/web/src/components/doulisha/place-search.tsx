'use client';

import { useQuery } from '@tanstack/react-query';
import { MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

import { OsmAttribution } from './osm-attribution';

export type PlaceHit = RouterOutputs['places']['search'][number];

const DELAY = 250;

/**
 * EVT-02: a place name typed freely, with places of the catalog proposed
 * underneath. Choosing one gives the exact position; typing over it goes back
 * to a place of one's own.
 */
export function PlaceSearch({
  id,
  value,
  picked,
  onType,
  onPick,
  className,
}: {
  id: string;
  value: string;
  /** The text is a place of the catalog. */
  picked: boolean;
  onType: (text: string) => void;
  onPick: (place: PlaceHit) => void;
  className?: string;
}) {
  const t = useTranslations('Places');
  const trpc = useTRPC();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [query, setQuery] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setQuery(value.trim()), DELAY);
    return () => clearTimeout(timer);
  }, [value]);

  const search = useQuery({
    ...trpc.places.search.queryOptions({ query }),
    enabled: open && !picked && query.length >= 2,
    placeholderData: (previous) => previous,
  });
  const hits = open && !picked && query.length >= 2 ? (search.data ?? []) : [];

  function pick(place: PlaceHit) {
    onPick(place);
    setOpen(false);
    setActive(-1);
  }

  return (
    <div className="space-y-2">
      <Input
        id={id}
        role="combobox"
        aria-expanded={hits.length > 0}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={hits[active] ? `${id}-${hits[active].id}` : undefined}
        autoComplete="off"
        value={value}
        maxLength={120}
        onChange={(e) => {
          onType(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (hits.length === 0) return;
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            setActive((current) => (current + step + hits.length) % hits.length);
          } else if (e.key === 'Enter' && hits[active]) {
            e.preventDefault();
            pick(hits[active]);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
        className={className}
        data-testid="place-search"
      />
      {hits.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <ul id={`${id}-list`} role="listbox" aria-label={t('suggestions')}>
            {hits.map((place, i) => (
              <li
                key={place.id}
                id={`${id}-${place.id}`}
                role="option"
                aria-selected={i === active}
                // Before the field loses focus, which closes the list.
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => pick(place)}
                className={cn(
                  'flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2 hover:bg-accent',
                  i === active && 'bg-accent',
                )}
                data-testid="place-option"
              >
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0">
                  <bdi className="block truncate text-sm font-medium">{place.name}</bdi>
                  <span className="block text-xs text-muted-foreground">
                    {t(`kinds.${place.kind as 'beach'}`)} · {place.governorate}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <OsmAttribution className="border-t border-border/60 px-4 py-2" />
        </div>
      ) : null}
      {picked ? (
        <div className="space-y-1" data-testid="place-picked">
          <p className="flex items-center gap-2 text-xs text-success">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {t('picked')}
          </p>
          <OsmAttribution />
        </div>
      ) : null}
    </div>
  );
}
