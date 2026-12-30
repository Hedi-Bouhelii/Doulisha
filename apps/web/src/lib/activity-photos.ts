import type { Activity } from '@doulisha/templates';

interface ActivityPhoto {
  /** In public/images, without its extension. */
  file: string;
  /** Shown on the photo when its licence asks for it (public/images/CREDITS.md). */
  credit?: { author: string; license: string; url: string };
}

/**
 * One photo of the activity itself. An activity without one shows its icon:
 * a picture of something else would mislead.
 */
export const activityPhotos: Partial<Record<Activity, ActivityPhoto>> = {
  ball_sports: { file: 'events/beach-volleyball' },
  hiking: { file: 'events/ain-draham-hike' },
  forest_walk: { file: 'events/rtiba-hike' },
  viewpoint: { file: 'events/zaghouan-sunset-hike' },
  cooking_class: { file: 'events/traditional-cooking' },
  workshop: { file: 'events/pottery-sidi-bou-said' },
  concert: { file: 'events/live-music-night' },
  show: { file: 'events/standup-night' },
  party: { file: 'events/birthday-rooftop' },
};
