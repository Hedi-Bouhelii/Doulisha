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

export interface MapViewProps {
  pins: MapPin[];
  /** The town or position the search started from. */
  center: { lat: number; lng: number } | null;
  /** The card being looked at: its pin stands out. */
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** The map cannot be drawn here. */
  onFail: () => void;
  className?: string | undefined;
}

export const mapFrame =
  'h-72 w-full overflow-hidden rounded-2xl border border-border/70 bg-muted sm:h-96';

/** All of Tunisia, before there is something to zoom on. */
export const TUNISIA = { west: 7.4, south: 30.2, east: 11.7, north: 37.6 };
export const MAX_ZOOM = 13;
/** Room for the credits at the bottom. */
export const PADDING = { top: 40, bottom: 72, left: 40, right: 48 };

const TONES = {
  trip: 'bg-primary text-primary-foreground',
  place: 'bg-highlight text-highlight-foreground',
};

/** Trips of one town share its position: one pin stands for them all. */
export function groupPins(pins: MapPin[]): MapPin[][] {
  const groups = new Map<string, MapPin[]>();
  for (const pin of pins) {
    const key = `${pin.point.lat.toFixed(4)},${pin.point.lng.toFixed(4)}`;
    groups.set(key, [...(groups.get(key) ?? []), pin]);
  }
  return [...groups.values()];
}

export const pinLabel = (group: MapPin[]) => group.map((pin) => pin.label).join(' · ');

/** The first cards are the best matches: their pins stay on top, under the selected one. */
export const pinLevel = (group: MapPin[], selected: boolean) =>
  selected ? 1000 : 100 - group[0]!.number;

/** What a pin looks like on either map; `data-selected` makes it stand out. */
export function dressPin<T extends HTMLElement>(element: T, group: MapPin[]): T {
  const [first] = group;
  element.className = cn(
    'relative flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-full border-2 border-card px-1.5 text-sm font-bold shadow-raised outline-none transition-transform before:absolute before:-inset-1.5 focus-visible:ring-4 focus-visible:ring-ring/40 data-[selected=true]:scale-130 data-[selected=true]:ring-4 data-[selected=true]:ring-ring/50',
    TONES[first!.tone],
  );
  element.textContent = group.length > 1 ? `${first!.number}+` : String(first!.number);
  element.dataset.testid = 'map-pin';
  element.dataset.selected = 'false';
  return element;
}

export function centerDot(): HTMLElement {
  const dot = document.createElement('div');
  dot.className = 'size-4 rounded-full border-3 border-card bg-info shadow-raised';
  dot.ariaHidden = 'true';
  return dot;
}
