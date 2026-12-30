'use client';

import { useQuery } from '@tanstack/react-query';
import { MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

import { GoogleSource } from './google-source';
import { OsmAttribution } from './osm-attribution';

export type PlaceHit = RouterOutputs['places']['suggest']['places'][number];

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
  venue = false,
  className,
}: {
  id: string;
  value: string;
  /** The text is a place we know: of the catalog, or of Google Maps. */
  picked: boolean;
  onType: (text: string) => void;
  onPick: (place: PlaceHit) => void;
  /** Where an event happens: Google Maps is searched too, when it is set up. */
  venue?: boolean;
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

  const asking = open && !picked && query.length >= 2;
  const own = useQuery({
    ...trpc.places.search.queryOptions({ query }),
    enabled: asking && !venue,
    placeholderData: (previous) => previous,
  });
  const venues = useQuery({
    ...trpc.places.suggest.queryOptions({ query }),
    enabled: asking && venue,
    placeholderData: (previous) => previous,
  });
  const found: PlaceHit[] = venue
    ? (venues.data?.places ?? [])
    : (own.data ?? []).map(({ governorate, ...place }) => ({
        ...place,
        googleId: null,
        detail: governorate,
      }));
  const hits = asking ? found : [];
  const keyOf = (place: PlaceHit) => place.id ?? place.googleId;
  const [source, setSource] = useState<'google' | 'catalog'>('catalog');

  function pick(place: PlaceHit) {
    onPick(place);
    setSource(place.googleId ? 'google' : 'catalog');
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
        aria-activedescendant={hits[active] ? `${id}-${keyOf(hits[active])}` : undefined}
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
                key={keyOf(place)}
                id={`${id}-${keyOf(place)}`}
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
                    {[place.kind && t(`kinds.${place.kind as 'beach'}`), place.detail]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          {hits[0]?.googleId ? (
            <GoogleSource className="border-t border-border/60 px-4 py-2" />
          ) : (
            <OsmAttribution className="border-t border-border/60 px-4 py-2" />
          )}
        </div>
      ) : null}
      {picked ? (
        <div className="space-y-1" data-testid="place-picked">
          <p className="flex items-center gap-2 text-xs text-success">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {t('picked')}
          </p>
          {source === 'google' ? <GoogleSource /> : <OsmAttribution />}
        </div>
      ) : null}
    </div>
  );
}
