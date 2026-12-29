'use client';

import { mediaUrl, responsiveSlots, slotWidths, type MediaRef } from '@doulisha/storage/delivery';
import { useMutation } from '@tanstack/react-query';
import { AlertCircle, Crop, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { clampView, cropToView, FULL_VIEW, maxZoom, viewToCrop, type CropView } from '@/lib/crop';
import { useErrorMessage } from '@/lib/errors';
import { cloudName } from '@/lib/media';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';

/** The crop keeps at least twice the slot's drawn width, so it is sharp on 2x screens (T7). */
const shapes = {
  logo: { aspect: responsiveSlots.logo.aspect, minWidth: 192, round: true },
  cover: { aspect: responsiveSlots.cover.aspect, minWidth: 1200, round: false },
} as const;

/**
 * Chooses the visible part of an uploaded image (MED rule Q2, test T7): only
 * coordinates are stored, the original stays as it is and the crop can be
 * changed at any time.
 */
export function CropDialog({
  media,
  shape,
  onSaved,
}: {
  media: MediaRef;
  shape: keyof typeof shapes;
  onSaved: (media: MediaRef) => void;
}) {
  const t = useTranslations('Media');
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" data-testid={`crop-${shape}`}>
          <Crop aria-hidden="true" />
          {t('crop')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{t('cropTitle')}</DialogTitle>
        <DialogDescription>{t('cropHint')}</DialogDescription>
        <CropEditor
          media={media}
          shape={shape}
          onSaved={(saved) => {
            onSaved(saved);
            setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function CropEditor({
  media,
  shape,
  onSaved,
}: {
  media: MediaRef;
  shape: keyof typeof shapes;
  onSaved: (media: MediaRef) => void;
}) {
  const t = useTranslations('Media');
  const trpc = useTRPC();
  const errorMessage = useErrorMessage();
  const setCrop = useMutation(trpc.media.setCrop.mutationOptions());
  const { minWidth, round, aspect: ratio } = shapes[shape];
  const aspect = ratio[0] / ratio[1];
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; view: CropView } | null>(null);
  const [size, setSize] = useState({ width: media.width, height: media.height });
  const limit = maxZoom(size, aspect, minWidth);
  const [view, setView] = useState(() => cropToView(media.crop, size, aspect));
  const [error, setError] = useState<string | null>(null);

  // The whole original, without the stored crop, at a width the storage already serves.
  const whole = { ...media, crop: null };
  const src = mediaUrl(cloudName, whole, 'gallery', slotWidths(whole, 'gallery').at(-1)!);
  const crop = viewToCrop(view, size, aspect);
  const move = (next: CropView) => setView(clampView(next, size, aspect, limit));

  function onPointerMove(e: PointerEvent) {
    const box = frame.current?.getBoundingClientRect();
    if (!drag.current || !box) return;
    const { x, y, view: start } = drag.current;
    move({
      ...start,
      cx: start.cx - (((e.clientX - x) / box.width) * crop.w) / size.width,
      cy: start.cy - (((e.clientY - y) / box.height) * crop.h) / size.height,
    });
  }

  function onKeyDown(e: KeyboardEvent) {
    const step = 0.02;
    const by: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const delta = by[e.key];
    if (!delta) return;
    e.preventDefault();
    move({ ...view, cx: view.cx + delta[0], cy: view.cy + delta[1] });
  }

  async function save() {
    setError(null);
    try {
      onSaved(await setCrop.mutateAsync({ key: media.key, crop }));
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <div className="space-y-4">
      {/* Physical coordinates: the image itself is never mirrored in Arabic. */}
      <div
        ref={frame}
        dir="ltr"
        role="group"
        tabIndex={0}
        aria-label={t('cropArea')}
        style={{ aspectRatio: `${ratio[0]} / ${ratio[1]}` }}
        className={cn(
          'relative mx-auto w-full cursor-grab rounded-2xl touch-none overflow-hidden bg-muted select-none focus-visible:ring-4 focus-visible:ring-ring/40 focus-visible:outline-none active:cursor-grabbing',
          round && 'max-w-64',
        )}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, view };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={onKeyDown}
        data-testid="crop-frame"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary resizes and compresses (MED rule Q5) */}
        <img
          src={src}
          alt=""
          draggable={false}
          onLoad={(e) => {
            // Phones may store a portrait photo sideways: follow the image as it is shown.
            const { naturalWidth, naturalHeight } = e.currentTarget;
            if (naturalWidth > naturalHeight === size.width > size.height) return;
            if (naturalWidth === naturalHeight || size.width === size.height) return;
            const shown = { width: size.height, height: size.width };
            setSize(shown);
            setView(cropToView(media.crop, shown, aspect));
          }}
          className="absolute top-0 max-w-none origin-top-left"
          style={{
            width: `${(size.width / crop.w) * 100}%`,
            height: `${(size.height / crop.h) * 100}%`,
            transform: `translate(${(-crop.x / size.width) * 100}%, ${(-crop.y / size.height) * 100}%)`,
          }}
        />
        {/* Logos are drawn as a circle in lists and as a square on the profile page. */}
        {round ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_9999px_rgb(0_0_0/0.35)] ring-2 ring-white/80"
          />
        ) : null}
      </div>
      <label className="block space-y-2 text-sm font-medium">
        <span>{t('zoom')}</span>
        <input
          type="range"
          min={1}
          max={limit}
          step={0.01}
          value={view.zoom}
          disabled={limit === 1}
          onChange={(e) => move({ ...view, zoom: Number(e.target.value) })}
          className="h-11 w-full accent-primary disabled:opacity-50"
          data-testid="crop-zoom"
        />
      </label>
      {limit === 1 ? <p className="text-xs text-muted-foreground">{t('zoomLimit')}</p> : null}
      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-2xl bg-destructive-soft px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => move(FULL_VIEW)}>
          {t('cropReset')}
        </Button>
        <Button
          type="button"
          onClick={() => void save()}
          disabled={setCrop.isPending}
          data-testid="crop-save"
        >
          {setCrop.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {t('cropSave')}
        </Button>
      </DialogFooter>
    </div>
  );
}
