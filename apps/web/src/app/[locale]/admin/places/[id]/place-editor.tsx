'use client';

import { getDirection, locales } from '@doulisha/i18n';
import type { MediaRef } from '@doulisha/storage/delivery';
import {
  PLACE_ACCESS,
  PLACE_DIFFICULTY,
  PLACE_PARKING,
  PLACE_SEASONS,
  PLACE_SHADE,
  PLACE_STATUSES,
} from '@doulisha/validators';
import { useMutation } from '@tanstack/react-query';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { Field, NativeSelect } from '@/components/doulisha/form-field';
import { MediaImage } from '@/components/doulisha/media-image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { IMAGE_ACCEPT, useMediaUpload } from '@/lib/media-upload';
import { useTRPC } from '@/trpc/client';
import type { RouterInputs, RouterOutputs } from '@/trpc/types';

type Details = RouterInputs['admin']['updatePlace']['details'];
const MAX_PHOTOS = 8;

/** The value of a select, or null for "unknown". */
const chosen = <T extends string>(data: FormData, name: string, values: readonly T[]): T | null =>
  values.find((value) => value === data.get(name)) ?? null;
const ticked = <T extends string>(data: FormData, name: string, values: readonly T[]): T[] =>
  values.filter((value) => data.getAll(name).includes(value));

/** PLC-02: every answer is optional; what stays empty is not shown on the page. */
export function PlaceEditor({ place }: { place: RouterOutputs['admin']['place'] }) {
  const t = useTranslations('AdminPlaces');
  const tPlaces = useTranslations('Places');
  const tLevels = useTranslations('Planner.levels');
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const upload = useMediaUpload('place-photo');
  const update = useMutation(useTRPC().admin.updatePlace.mutationOptions());
  const file = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<{ id: string; media: MediaRef }[]>(place.photos);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const { details } = place;

  async function addPhotos(files: File[]) {
    setMessage(null);
    setUploading(true);
    try {
      for (const image of files.slice(0, MAX_PHOTOS - photos.length)) {
        const added = await upload(image);
        setPhotos((list) => [...list, added]);
      }
    } catch (error) {
      setMessage({ ok: false, text: errorMessage(error) });
    } finally {
      setUploading(false);
    }
  }

  async function save(form: HTMLFormElement) {
    setMessage(null);
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? '');
    const fee = text('fee').trim().replace(',', '.');
    if (fee && !(Number(fee) >= 0 && Number(fee) <= 1000)) {
      setMessage({ ok: false, text: t('badFee') });
      return;
    }
    const family = text('family');
    const input: Details = {
      description: { ar: text('text-ar'), fr: text('text-fr'), en: text('text-en') },
      access: ticked(data, 'access', PLACE_ACCESS),
      parking: chosen(data, 'parking', PLACE_PARKING),
      seasons: ticked(data, 'seasons', PLACE_SEASONS),
      difficulty: chosen(data, 'difficulty', PLACE_DIFFICULTY),
      shade: chosen(data, 'shade', PLACE_SHADE),
      familyFriendly: family ? family === 'yes' : null,
      feeMillimes: fee ? Math.round(Number(fee) * 1000) : null,
      photoIds: photos.map(({ id }) => id),
      photoCredit: text('credit'),
      status: chosen(data, 'status', PLACE_STATUSES) ?? 'imported',
    };
    try {
      await update.mutateAsync({ id: place.id, details: input });
      setMessage({ ok: true, text: t('saved') });
      router.refresh();
    } catch (error) {
      setMessage({ ok: false, text: errorMessage(error) });
    }
  }

  return (
    <form
      className="mt-6 space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void save(e.currentTarget);
      }}
      data-testid="place-editor"
    >
      <Field id="status" label={t('status')} hint={t('statusHint')} className="sm:max-w-xs">
        <NativeSelect id="status" name="status" defaultValue={place.status}>
          {PLACE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {t(`statuses.${status}`)}
            </option>
          ))}
        </NativeSelect>
      </Field>

      {locales.map((language) => (
        <Field key={language} id={`text-${language}`} label={t(`description.${language}`)}>
          <Textarea
            id={`text-${language}`}
            name={`text-${language}`}
            lang={language}
            dir={getDirection(language)}
            maxLength={1500}
            rows={4}
            defaultValue={details?.description[language] ?? ''}
          />
        </Field>
      ))}

      <Ticks
        name="access"
        legend={tPlaces('page.access')}
        options={PLACE_ACCESS.map((way) => [way, tPlaces(`accessKinds.${way}`)])}
        initial={details?.access}
      />
      <Ticks
        name="seasons"
        legend={tPlaces('page.season')}
        options={PLACE_SEASONS.map((season) => [season, tPlaces(`seasons.${season}`)])}
        initial={details?.seasons}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Choice
          name="parking"
          label={tPlaces('page.parking')}
          options={PLACE_PARKING.map((kind) => [kind, tPlaces(`parkingKinds.${kind}`)])}
          initial={details?.parking}
        />
        <Choice
          name="difficulty"
          label={tPlaces('page.difficulty')}
          options={PLACE_DIFFICULTY.map((level) => [level, tLevels(level)])}
          initial={details?.difficulty}
        />
        <Choice
          name="shade"
          label={tPlaces('page.shade')}
          options={PLACE_SHADE.map((kind) => [kind, tPlaces(`shadeKinds.${kind}`)])}
          initial={details?.shade}
        />
        <Choice
          name="family"
          label={tPlaces('page.family')}
          options={[
            ['yes', tPlaces('page.familyYes')],
            ['no', tPlaces('page.familyNo')],
          ]}
          initial={details?.familyFriendly == null ? null : details.familyFriendly ? 'yes' : 'no'}
        />
        <Field id="fee" label={t('fee')} hint={t('feeHint')}>
          <Input
            id="fee"
            name="fee"
            inputMode="decimal"
            dir="ltr"
            defaultValue={details?.feeMillimes == null ? '' : details.feeMillimes / 1000}
          />
        </Field>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">{tPlaces('page.photos')}</legend>
        <p className="text-sm text-muted-foreground">{t('photosHint')}</p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((photo, i) => (
            <li
              key={photo.id}
              className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted"
              data-testid="place-photo"
            >
              <MediaImage
                media={photo.media}
                slot="card"
                sizes="(min-width: 640px) 170px, 50vw"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setPhotos((list) => list.filter(({ id }) => id !== photo.id))}
                aria-label={t('removePhoto', { number: i + 1 })}
                className="absolute end-1 top-1 flex size-11 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-destructive"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        {photos.length < MAX_PHOTOS ? (
          <Button
            type="button"
            variant="outline"
            disabled={uploading}
            onClick={() => file.current?.click()}
          >
            {uploading ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus aria-hidden="true" />
            )}
            {t('addPhotos')}
          </Button>
        ) : null}
        <input
          ref={file}
          type="file"
          multiple
          accept={IMAGE_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-label={t('addPhotos')}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = '';
            if (files.length > 0) void addPhotos(files);
          }}
        />
        <Field id="credit" label={t('credit')} className="sm:max-w-sm">
          <Input
            id="credit"
            name="credit"
            maxLength={120}
            defaultValue={details?.photoCredit ?? ''}
          />
        </Field>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={update.isPending || uploading}>
          {t('save')}
        </Button>
        {message ? (
          <p
            role={message.ok ? 'status' : 'alert'}
            className={`text-sm ${message.ok ? 'text-success' : 'text-destructive'}`}
          >
            {message.text}
          </p>
        ) : null}
      </div>
    </form>
  );
}

function Ticks({
  name,
  legend,
  options,
  initial = [],
}: {
  name: string;
  legend: string;
  options: [value: string, label: string][];
  initial?: string[] | undefined;
}) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-4">
        {options.map(([value, label]) => (
          <label key={value} className="flex min-h-11 items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              name={name}
              value={value}
              defaultChecked={initial.includes(value)}
              className="size-5 shrink-0 accent-[var(--primary)]"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Choice({
  name,
  label,
  options,
  initial,
}: {
  name: string;
  label: string;
  options: [value: string, label: string][];
  initial: string | null | undefined;
}) {
  const t = useTranslations('AdminPlaces');
  return (
    <Field id={name} label={label}>
      <NativeSelect id={name} name={name} defaultValue={initial ?? ''}>
        <option value="">{t('unknown')}</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </NativeSelect>
    </Field>
  );
}
