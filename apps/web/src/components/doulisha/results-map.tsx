'use client';

import { useState } from 'react';

import { googleMapsOn } from '@/lib/google-maps';

import { GoogleView } from './google-view';
import type { MapViewProps } from './map-pins';
import { MapLibreView } from './maplibre-view';

/**
 * REC-04: numbered pins of the cards beside it, on Google's map when it is set
 * up and on the free one otherwise. It only repeats what the cards say, so when
 * no map can be drawn (no WebGL, no network) it disappears. Places of Google
 * never fall back to the other map: their terms forbid it.
 */
export function ResultsMap({
  fromGoogle = false,
  ...view
}: Omit<MapViewProps, 'onFail'> & {
  /** Some of the pins are places of Google Maps. */
  fromGoogle?: boolean;
}) {
  const [refused, setRefused] = useState({ google: false, free: false });
  if (googleMapsOn && !refused.google) {
    return <GoogleView {...view} onFail={() => setRefused((r) => ({ ...r, google: true }))} />;
  }
  if (fromGoogle || refused.free) return null;
  return <MapLibreView {...view} onFail={() => setRefused((r) => ({ ...r, free: true }))} />;
}
