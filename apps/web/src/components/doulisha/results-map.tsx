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
 * are only drawn on Google's map and those of Tripadvisor never are: the terms
 * of each forbid it.
 */
export function ResultsMap({
  only,
  ...view
}: Omit<MapViewProps, 'onFail'> & {
  /** Set when some of the pins are places of Google Maps, or of Tripadvisor. */
  only?: 'google' | 'free' | undefined;
}) {
  const [refused, setRefused] = useState({ google: false, free: false });
  if (googleMapsOn && only !== 'free' && !refused.google) {
    return <GoogleView {...view} onFail={() => setRefused((r) => ({ ...r, google: true }))} />;
  }
  if (only === 'google' || refused.free) return null;
  return <MapLibreView {...view} onFail={() => setRefused((r) => ({ ...r, free: true }))} />;
}
