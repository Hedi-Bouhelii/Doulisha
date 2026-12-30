'use client';

import type { Map as MapLibreMap, Marker } from 'maplibre-gl';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import type * as MapLibre from '@/lib/maplibre';
import { cn } from '@/lib/utils';

export interface MapPin {
  id: string;
  /** Shown on the pin and on its card. */
  number: number;
  label: string;
  point: { lat: number; lng: number };
  tone: 'trip' | 'place';
  /** Outside what was asked: drawn, but the map does not zoom out for it. */
  far: boolean;
}

const TONES = {
  trip: 'bg-primary text-primary-foreground',
  place: 'bg-highlight text-highlight-foreground',
};

/**
 * REC-04: numbered pins of the cards beside it. It only repeats what the cards
 * say, so when the map cannot be drawn (no WebGL, no network) it disappears.
 */
export function ResultsMap({
  pins,
  center,
  onSelect,
  className,
}: {
  pins: MapPin[];
  /** The town or position the search started from. */
  center: { lat: number; lng: number } | null;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const t = useTranslations('Planner.map');
  const locale = useLocale();
  const container = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<{ map: MapLibreMap; lib: typeof MapLibre } | null>(null);
  const [failed, setFailed] = useState(false);
  const select = useEffectEvent(onSelect);

  const texts = useEffectEvent(() => ({
    'AttributionControl.ToggleAttribution': t('credits'),
    'NavigationControl.ZoomIn': t('zoomIn'),
    'NavigationControl.ZoomOut': t('zoomOut'),
    'Map.Title': t('label'),
    'CooperativeGesturesHandler.WindowsHelpText': t('scrollHint'),
    'CooperativeGesturesHandler.MacHelpText': t('scrollHintMac'),
    'CooperativeGesturesHandler.MobileHelpText': t('touchHint'),
  }));

  useEffect(() => {
    let map: MapLibreMap | undefined;
    let active = true;
    const fail = () => {
      if (active) setFailed(true);
    };
    void import('@/lib/maplibre')
      .then((lib) => {
        if (!active || !container.current) return;
        // Throws without WebGL.
        const created = new lib.maplibre.Map({
          container: container.current,
          style: lib.MAP_STYLE_URL,
          bounds: [
            [7.4, 30.2],
            [11.7, 37.6],
          ],
          // The page still scrolls under one finger.
          cooperativeGestures: true,
          dragRotate: false,
          pitchWithRotate: false,
          locale: texts(),
        });
        map = created;
        created.touchZoomRotate.disableRotation();
        created.addControl(new lib.maplibre.NavigationControl({ showCompass: false }));
        let ready = false;
        created.once('style.load', () => {
          ready = true;
          // Names in the reader's language, where OpenStreetMap has them.
          for (const layer of created.getStyle().layers) {
            if (layer.type !== 'symbol') continue;
            if (!JSON.stringify(layer.layout?.['text-field'] ?? '').includes('name')) continue;
            created.setLayoutProperty(layer.id, 'text-field', [
              'coalesce',
              ['get', `name:${locale}`],
              ['get', 'name'],
            ]);
          }
        });
        // One missing tile leaves a hole; a missing style leaves nothing.
        created.on('error', () => {
          if (!ready) fail();
        });
        setDrawn({ map: created, lib });
      })
      .catch(fail);
    return () => {
      active = false;
      map?.remove();
      setDrawn(null);
    };
  }, [locale]);

  useEffect(() => {
    if (!drawn) return;
    const { map, lib } = drawn;
    const { Marker, LngLatBounds } = lib.maplibre;
    const bounds = new LngLatBounds();
    const markers: Marker[] = [];
    const zoomOnAll = pins.every((pin) => pin.far);
    const add = (element: HTMLElement, { lng, lat }: MapPin['point'], fit: boolean) => {
      markers.push(new Marker({ element }).setLngLat([lng, lat]).addTo(map));
      if (fit) bounds.extend([lng, lat]);
    };
    if (center) {
      const dot = document.createElement('div');
      dot.className = 'size-4 rounded-full border-3 border-card bg-info shadow-raised';
      dot.ariaHidden = 'true';
      add(dot, center, true);
    }
    // Trips of one town share its position: one pin stands for them all.
    const groups = new Map<string, MapPin[]>();
    for (const pin of pins) {
      const key = `${pin.point.lat.toFixed(4)},${pin.point.lng.toFixed(4)}`;
      groups.set(key, [...(groups.get(key) ?? []), pin]);
    }
    for (const group of groups.values()) {
      const [first] = group;
      const holder = document.createElement('div');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = cn(
        'relative flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-full border-2 border-card px-1.5 text-sm font-bold shadow-raised outline-none before:absolute before:-inset-1.5 focus-visible:ring-4 focus-visible:ring-ring/40',
        TONES[first!.tone],
      );
      button.textContent = group.length > 1 ? `${first!.number}+` : String(first!.number);
      button.ariaLabel = group.map((pin) => pin.label).join(' · ');
      button.dataset.testid = 'map-pin';
      button.addEventListener('click', () => select(first!.id));
      holder.append(button);
      // The first cards are the best matches: their pins stay on top.
      holder.style.zIndex = String(100 - first!.number);
      add(holder, first!.point, zoomOnAll || !first!.far);
    }
    if (!bounds.isEmpty()) {
      // Room for the credits at the bottom.
      const padding = { top: 40, bottom: 72, left: 40, right: 48 };
      map.fitBounds(bounds, { padding, maxZoom: 13, animate: false });
    }
    return () => markers.forEach((marker) => marker.remove());
  }, [drawn, pins, center]);

  if (failed) return null;
  return (
    <div
      ref={container}
      dir="ltr"
      className={cn(
        'h-72 w-full overflow-hidden rounded-2xl border border-border/70 bg-muted sm:h-96',
        className,
      )}
      data-testid="results-map"
    />
  );
}
