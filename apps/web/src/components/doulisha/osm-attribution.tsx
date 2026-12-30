import { cn } from '@/lib/utils';

/** PLC-03: due wherever a place of the catalog shows. The wording is OpenStreetMap's own. */
export function OsmAttribution({ className }: { className?: string }) {
  return (
    <p className={cn('text-xs text-muted-foreground', className)}>
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
        dir="ltr"
        className="underline-offset-2 hover:underline"
      >
        © OpenStreetMap contributors
      </a>
    </p>
  );
}
