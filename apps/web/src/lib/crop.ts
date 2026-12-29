import type { MediaCrop } from '@doulisha/storage/delivery';

/** Where the member placed the image in the crop frame. `cx`, `cy`: centre, 0 to 1. */
export interface CropView {
  cx: number;
  cy: number;
  /** 1 shows the largest area that fits the frame's shape. */
  zoom: number;
}

interface Size {
  width: number;
  height: number;
}

export const FULL_VIEW: CropView = { cx: 0.5, cy: 0.5, zoom: 1 };

/** Never zoom in further than this, however large the photo. */
const MAX_ZOOM = 5;

/** The largest area of the image with the frame's shape. */
function largest({ width, height }: Size, aspect: number) {
  const w = Math.min(width, height * aspect);
  return { w, h: w / aspect };
}

/** How far the member may zoom while the crop keeps `minWidth` pixels, so it stays sharp (T7). */
export function maxZoom(size: Size, aspect: number, minWidth: number) {
  return Math.min(MAX_ZOOM, Math.max(1, largest(size, aspect).w / minWidth));
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Keeps the frame inside the image. */
export function clampView(view: CropView, size: Size, aspect: number, limit: number): CropView {
  const zoom = clamp(view.zoom, 1, limit);
  const base = largest(size, aspect);
  const halfW = base.w / zoom / size.width / 2;
  const halfH = base.h / zoom / size.height / 2;
  return { zoom, cx: clamp(view.cx, halfW, 1 - halfW), cy: clamp(view.cy, halfH, 1 - halfH) };
}

/** The crop to store, in whole pixels of the original (rule Q2). */
export function viewToCrop(view: CropView, size: Size, aspect: number): MediaCrop {
  const base = largest(size, aspect);
  const w = Math.max(1, Math.min(size.width, Math.round(base.w / view.zoom)));
  const h = Math.max(1, Math.min(size.height, Math.round(base.h / view.zoom)));
  return {
    x: clamp(Math.round(view.cx * size.width - w / 2), 0, size.width - w),
    y: clamp(Math.round(view.cy * size.height - h / 2), 0, size.height - h),
    w,
    h,
  };
}

/** Opens the editor where a stored crop left it. */
export function cropToView(crop: MediaCrop | null, size: Size, aspect: number): CropView {
  if (!crop) return FULL_VIEW;
  return {
    cx: (crop.x + crop.w / 2) / size.width,
    cy: (crop.y + crop.h / 2) / size.height,
    zoom: Math.max(1, largest(size, aspect).w / crop.w),
  };
}
