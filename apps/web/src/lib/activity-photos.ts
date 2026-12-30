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
  beach: {
    file: 'activities/beach',
    credit: {
      author: 'Marc Ryckaert',
      license: 'CC BY 3.0 nl',
      url: 'https://commons.wikimedia.org/wiki/File:Hammamet-Sud_beach_R05.jpg',
    },
  },
  brunch: { file: 'activities/brunch' },
  cinema: {
    file: 'activities/cinema',
    credit: {
      author: 'Razgrad',
      license: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:RZ_Metro_Movie_Theater_interior_2023-03_(2).jpg',
    },
  },
  climbing: { file: 'activities/climbing' },
  cycling: {
    file: 'activities/cycling',
    credit: {
      author: 'Frank Kovalchek',
      license: 'CC BY 2.0',
      url: 'https://commons.wikimedia.org/wiki/File:Mountain_bikers_on_the_Lost_Lake_Trail_(3890147446).jpg',
    },
  },
  food_tour: {
    file: 'activities/food-tour',
    credit: {
      author: 'Matthew Hunt',
      license: 'CC BY 2.0',
      url: 'https://commons.wikimedia.org/wiki/File:Souk_in_Tunisia_2.jpg',
    },
  },
  guest_house: {
    file: 'activities/guest-house',
    credit: {
      author: 'Jean-Pierre Dalbéra',
      license: 'CC BY 2.0',
      url: 'https://commons.wikimedia.org/wiki/File:Dar_Othman_courtyard.jpg',
    },
  },
  heritage_site: {
    file: 'activities/heritage-site',
    credit: {
      author: 'Diego Delso',
      license: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Anfiteatro,_El_Jem,_T%C3%BAnez,_2016-09-04,_DD_55-66_HDR_PAN.jpg',
    },
  },
  museum: {
    file: 'activities/museum',
    credit: {
      author: 'Mohatatou',
      license: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Mus%C3%A9e_national_du_Bardo,_2017-9.jpg',
    },
  },
  park: {
    file: 'activities/park',
    credit: {
      author: 'Dennis G. Jarvis',
      license: 'CC BY-SA 2.0',
      url: 'https://commons.wikimedia.org/wiki/File:Parc_du_Belv%C3%A9d%C3%A8re,_Tunis.jpg',
    },
  },
  quiet_beach: {
    file: 'activities/quiet-beach',
    credit: {
      author: 'Benmahjoub mohamed',
      license: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Kelibia_beach.jpg',
    },
  },
  restaurant: {
    file: 'activities/restaurant',
    credit: {
      author: 'Meriemou',
      license: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Chicken_Couscous.jpg',
    },
  },
  running: {
    file: 'activities/running',
    credit: {
      author: 'John Robert McPherson',
      license: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Joggers_7th_Brigade_Park_Chermside_IMGP5193.jpg',
    },
  },
  swimming: {
    file: 'activities/swimming',
    credit: {
      author: 'KeepActive Australia',
      license: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Swimming_Pool_lanes_and_starting_blocks.jpg',
    },
  },
  water_sports: {
    file: 'activities/water-sports',
    credit: {
      author: 'Thruxton',
      license: 'CC BY 3.0',
      url: 'https://commons.wikimedia.org/wiki/File:Sea_Kayak.JPG',
    },
  },
  waterfall: {
    file: 'activities/waterfall',
    credit: {
      author: 'Jerzystrzelecki',
      license: 'CC BY 3.0',
      url: 'https://commons.wikimedia.org/wiki/File:Tamerza(js)3.jpg',
    },
  },
  workout: {
    file: 'activities/workout',
    credit: {
      author: 'Rodhullandemu',
      license: 'CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Outdoor_gym_at_Copy_Farm_Park.jpg',
    },
  },
};
