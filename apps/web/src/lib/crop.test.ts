import { describe, expect, it } from 'vitest';

import { clampView, cropToView, FULL_VIEW, maxZoom, viewToCrop } from './crop';

const photo = { width: 3000, height: 2000 };

describe('crop (T7)', () => {
  it('starts with the largest area of the frame shape, centred', () => {
    expect(viewToCrop(FULL_VIEW, photo, 1)).toEqual({ x: 500, y: 0, w: 2000, h: 2000 });
    expect(viewToCrop(FULL_VIEW, photo, 16 / 9)).toEqual({ x: 0, y: 156, w: 3000, h: 1688 });
  });

  it('never leaves the image', () => {
    const view = clampView({ cx: 2, cy: -1, zoom: 2 }, photo, 1, 5);
    expect(viewToCrop(view, photo, 1)).toEqual({ x: 2000, y: 0, w: 1000, h: 1000 });
  });

  it('opens again exactly where it was left', () => {
    const crop = { x: 1200, y: 300, w: 800, h: 800 };
    expect(viewToCrop(cropToView(crop, photo, 1), photo, 1)).toEqual(crop);
  });

  it('stops zooming before the result gets blurry', () => {
    expect(maxZoom(photo, 1, 400)).toBe(5);
    expect(maxZoom(photo, 16 / 9, 1200)).toBe(2.5);
    expect(maxZoom({ width: 300, height: 300 }, 1, 400)).toBe(1);
  });
});
