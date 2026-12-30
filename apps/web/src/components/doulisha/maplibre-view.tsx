'use client';

import type { Map as MapLibreMap, Marker } from 'maplibre-gl';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import type * as MapLibre from '@/lib/maplibre';
import { cn } from '@/lib/utils';

import {
  centerDot,
  dressPin,
  groupPins,
  mapFrame,
  MAX_ZOOM,
  PADDING,
  pinLabel,
  pinLevel,
  TUNISIA,
  type MapPin,
  type MapViewProps,
} from './map-pins';

/** The free map (ADR 0031), drawn with OpenStreetMap data. */
export function MapLibreView({
  pins,
  center,
  selectedId,
  onSelect,
  onFail,
  className,
}: MapViewProps) {
  const t = useTranslations('Planner.map');
  const locale = useLocale();
  const container = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<{ map: MapLibreMap; lib: typeof MapLibre } | null>(null);
  /** Makes the pin of a card stand out; set with the pins. */
  const mark = useRef<(id: string | null) => void>(() => undefined);
  const select = useEffectEvent(onSelect);
  const failed = useEffectEvent(onFail);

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
      if (active) failed();
    };
    void import('@/lib/maplibre')
      .then((lib) => {
        if (!active || !container.current) return;
        // Throws without WebGL.
        const created = new lib.maplibre.Map({
          container: container.current,
          style: lib.MAP_STYLE_URL,
          bounds: [
            [TUNISIA.west, TUNISIA.south],
            [TUNISIA.east, TUNISIA.north],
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
      const marker = new Marker({ element }).setLngLat([lng, lat]).addTo(map);
      markers.push(marker);
      if (fit) bounds.extend([lng, lat]);
      return marker;
    };
    if (center) {
      add(centerDot(), center, true);
    }
    const drawnPins = groupPins(pins).map((group) => {
      const [first] = group;
      const holder = document.createElement('div');
      const button = dressPin(document.createElement('button'), group);
      button.type = 'button';
      button.ariaLabel = pinLabel(group);
      button.addEventListener('click', () => select(first!.id));
      holder.append(button);
      return { marker: add(holder, first!.point, zoomOnAll || !first!.far), button, group };
    });
    mark.current = (id) => {
      for (const { marker, button, group } of drawnPins) {
        const selected = group.some((each) => each.id === id);
        button.dataset.selected = String(selected);
        marker.getElement().style.zIndex = String(pinLevel(group, selected));
        if (selected && !map.getBounds().contains(marker.getLngLat())) {
          map.panTo(marker.getLngLat());
        }
      }
    };
    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, { padding: PADDING, maxZoom: MAX_ZOOM, animate: false });
    }
    return () => markers.forEach((marker) => marker.remove());
  }, [drawn, pins, center]);

  useEffect(() => mark.current(selectedId), [drawn, pins, center, selectedId]);

  return (
    <div
      ref={container}
      dir="ltr"
      className={cn(mapFrame, className)}
      data-testid="results-map"
      data-map="maplibre"
    />
  );
}
