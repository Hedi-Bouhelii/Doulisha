import * as maplibre from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

/**
 * MapLibre with its worker, for `await import('@/lib/maplibre')`: about 1 MB,
 * so only pages that draw a map download it, and only when they draw it.
 */
maplibre.setWorkerUrl(
  new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString(),
);

export { maplibre };

/** Map drawing data (ADR 0031): OpenFreeMap needs no key or account. */
export const MAP_STYLE_URL =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/positron';
