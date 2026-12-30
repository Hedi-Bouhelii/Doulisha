/// <reference types="google.maps" />

/** Public by nature: Google restricts it to our addresses (ADR 0033). */
const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;
/** Needed by the numbered pins; Google's own demonstration id until there is one. */
export const GOOGLE_MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID';

export const googleMapsOn = Boolean(KEY);

let loading: Promise<typeof google.maps> | undefined;
const refused = new Set<() => void>();

declare global {
  interface Window {
    doulishaGoogleMaps?: () => void;
    /** Called by Google when it refuses the key. */
    gm_authFailure?: () => void;
  }
}

/** Google's script, once per page and only where a map is drawn. */
export function loadGoogleMaps(locale: string): Promise<typeof google.maps> {
  loading ??= new Promise<typeof google.maps>((resolve, reject) => {
    const script = document.createElement('script');
    window.doulishaGoogleMaps = () => {
      Promise.all([google.maps.importLibrary('maps'), google.maps.importLibrary('marker')]).then(
        () => resolve(google.maps),
        reject,
      );
    };
    window.gm_authFailure = () => refused.forEach((tell) => tell());
    script.src = `https://maps.googleapis.com/maps/api/js?${new URLSearchParams({
      key: KEY ?? '',
      v: 'weekly',
      loading: 'async',
      callback: 'doulishaGoogleMaps',
      language: locale,
      region: 'TN',
    })}`;
    script.async = true;
    script.onerror = () => {
      script.remove();
      // The next map tries again.
      loading = undefined;
      reject(new Error('Google Maps did not load'));
    };
    document.head.append(script);
  });
  return loading;
}

/** Tells when Google refuses the key, which it does after the map is there. */
export function onGoogleRefusal(tell: () => void): () => void {
  refused.add(tell);
  return () => refused.delete(tell);
}
