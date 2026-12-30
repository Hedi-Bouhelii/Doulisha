'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { GOOGLE_MAP_ID, loadGoogleMaps, onGoogleRefusal } from '@/lib/google-maps';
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

type Marker = google.maps.marker.AdvancedMarkerElement;

/** Google's map (ADR 0033): the only one their places may be drawn on. */
export function GoogleView({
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
  const [map, setMap] = useState<google.maps.Map | null>(null);
  /** Makes the pin of a card stand out; set with the pins. */
  const mark = useRef<(id: string | null) => void>(() => undefined);
  const select = useEffectEvent(onSelect);
  const failed = useEffectEvent(onFail);

  useEffect(() => {
    let active = true;
    const forget = onGoogleRefusal(() => failed());
    loadGoogleMaps(locale)
      .then((maps) => {
        if (!active || !container.current) return;
        const created = new maps.Map(container.current, {
          mapId: GOOGLE_MAP_ID,
          // The page still scrolls under one finger.
          gestureHandling: 'cooperative',
          // Only our pins answer to a tap.
          clickableIcons: false,
          disableDefaultUI: true,
          zoomControl: true,
        });
        created.fitBounds(TUNISIA);
        setMap(created);
      })
      .catch(() => {
        if (active) failed();
      });
    return () => {
      active = false;
      forget();
      setMap(null);
    };
  }, [locale]);

  useEffect(() => {
    if (!map) return;
    const bounds = new google.maps.LatLngBounds();
    const markers: Marker[] = [];
    const zoomOnAll = pins.every((pin) => pin.far);
    const add = (
      options: google.maps.marker.AdvancedMarkerElementOptions,
      content: HTMLElement,
      point: MapPin['point'],
      fit: boolean,
    ) => {
      const marker = new google.maps.marker.AdvancedMarkerElement({
        ...options,
        map,
        position: point,
      });
      marker.append(content);
      markers.push(marker);
      if (fit) bounds.extend(point);
      return marker;
    };
    if (center) add({}, centerDot(), center, true);
    const drawnPins = groupPins(pins).map((group) => {
      const [first] = group;
      // The marker itself takes the focus and the keyboard.
      const pin = dressPin(document.createElement('div'), group);
      const marker = add(
        { title: pinLabel(group), gmpClickable: true },
        pin,
        first!.point,
        zoomOnAll || !first!.far,
      );
      marker.addEventListener('gmp-click', () => select(first!.id));
      return { marker, pin, group };
    });
    mark.current = (id) => {
      for (const { marker, pin, group } of drawnPins) {
        const selected = group.some((each) => each.id === id);
        pin.dataset.selected = String(selected);
        marker.zIndex = pinLevel(group, selected);
        const { position } = marker;
        if (selected && position && map.getBounds()?.contains(position) === false) {
          map.panTo(position);
        }
      }
    };
    if (!bounds.isEmpty()) {
      map.setOptions({ maxZoom: MAX_ZOOM });
      map.fitBounds(bounds, PADDING);
      google.maps.event.addListenerOnce(map, 'idle', () => map.setOptions({ maxZoom: null }));
    }
    return () => {
      for (const marker of markers) marker.map = null;
    };
  }, [map, pins, center]);

  useEffect(() => mark.current(selectedId), [map, pins, center, selectedId]);

  return (
    <div
      ref={container}
      role="region"
      aria-label={t('label')}
      dir="ltr"
      className={cn(mapFrame, className)}
      data-testid="results-map"
      data-map="google"
    />
  );
}
