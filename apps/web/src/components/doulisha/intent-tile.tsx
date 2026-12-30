import type { PlannerIntent } from '@doulisha/templates';
import Image from 'next/image';

import { intentPhotos } from '@/lib/planner-text';
import { cn } from '@/lib/utils';

import { accentOf } from './category-icon';
import { intentIcons } from './planner-icons';

/** The grid and the link of the Planner's picture tiles, on `/plan` and on the home page. */
export const intentGrid = 'grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4';
export const intentTileClass = (intent: PlannerIntent) =>
  cn(
    'group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl p-3.5 shadow-card transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-raised',
    intentPhotos[intent] ? 'text-white' : accentOf('kids').tile,
  );

export function IntentTile({
  intent,
  label,
  priority,
}: {
  intent: PlannerIntent;
  label: string;
  priority?: boolean;
}) {
  const Icon = intentIcons[intent];
  const photo = intentPhotos[intent];
  return (
    <>
      {photo ? (
        <>
          <Image
            src={`/images/events/${photo}.webp`}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1024px) 300px, 46vw"
            className="-z-10 object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
          <span className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/25 to-black/5" />
        </>
      ) : null}
      <Icon className="mb-1 size-6" aria-hidden="true" />
      <span className="text-base leading-tight font-semibold">{label}</span>
    </>
  );
}
