'use client';

import { cityNames, type Locale } from '@doulisha/i18n';
import type { MediaRef } from '@doulisha/storage/delivery';
import {
  type Activity,
  type Level,
  LEVEL_FIELDS,
  LEVELS,
  MAX_MOODS,
  MOODS,
  suitsTheme,
  type TemplateField,
  themeChoices,
} from '@doulisha/templates';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  FileText,
  ImagePlus,
  Layers,
  ListChecks,
  Plus,
  Send,
  Ticket,
  Trash2,
  Truck,
  Upload,
  type LucideIcon,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRef, useState, type ReactNode } from 'react';

import { HillsBackdrop } from '@/components/doulisha/decor';
import { Field, NativeSelect } from '@/components/doulisha/form-field';
import { PlaceSearch, type PlaceHit } from '@/components/doulisha/place-search';
import { CropDialog } from '@/components/doulisha/crop-dialog';
import { MediaImage } from '@/components/doulisha/media-image';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Link } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/errors';
import { IMAGE_ACCEPT, isLowResolutionCover, useMediaUpload } from '@/lib/media-upload';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';

import {
  type Audience,
  type EventForm,
  type PointForm,
  type Policy,
  type QuestionForm,
  type RegistrationType,
  stepForProblem,
  type StepForm,
  type TicketForm,
  type Visibility,
  whatsappGroupValid,
} from './wizard-form';

interface StepProps {
  form: EventForm;
  patchForm: (patch: Partial<EventForm>) => void;
  eventId: string;
}

const inputClass = 'h-11';

type StepName = 'basics' | 'place' | 'details' | 'tickets' | 'logistics' | 'brief' | 'publish';

/** One icon per wizard step, in the step list and at the top of each step. */
export const STEP_ICONS: Record<StepName, LucideIcon> = {
  basics: Layers,
  place: CalendarDays,
  details: FileText,
  tickets: Ticket,
  logistics: Truck,
  brief: ListChecks,
  publish: Send,
};

function StepHeading({ step }: { step: StepName }) {
  const t = useTranslations('Wizard');
  const Icon = STEP_ICONS[step];
  return (
    <div className="mb-6 flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="font-sans text-xl font-semibold tracking-tight text-primary">
          {t(`steps.${step}`)}
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">{t(`stepHints.${step}`)}</p>
      </div>
    </div>
  );
}

/** A radio option drawn as a selectable card. */
function OptionCard({
  id,
  value,
  selected,
  testId,
  children,
}: {
  id: string;
  value: string;
  selected: boolean;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <Label
      htmlFor={id}
      className={cn(
        'flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 leading-snug font-normal transition-[background-color,border-color] duration-150',
        selected
          ? 'border-primary bg-primary-soft/50'
          : 'border-border/80 hover:border-primary/35 hover:bg-primary-soft/25',
      )}
    >
      <RadioGroupItem id={id} value={value} data-testid={testId} />
      {children}
    </Label>
  );
}

function SwitchRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 rounded-2xl border border-border/70 bg-muted/40 px-4 py-3">
      <Label htmlFor={id} className="leading-snug">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

/** Step 1: title, description, language, cover and who publishes. */
export function BasicsStep({
  form,
  patchForm,
  eventId,
  profiles,
}: StepProps & { profiles: { id: string; name: string }[] }) {
  const t = useTranslations('Wizard');
  const tLang = useTranslations('Languages');
  return (
    <div className="space-y-5">
      <StepHeading step="basics" />
      <Field id="title" label={t('title')} hint={t('titleHint')}>
        <Input
          id="title"
          value={form.title}
          onChange={(e) => patchForm({ title: e.target.value })}
          maxLength={120}
          className={inputClass}
          data-testid="wizard-title"
        />
      </Field>
      <Field id="description" label={t('description')}>
        <Textarea
          id="description"
          value={form.description}
          onChange={(e) => patchForm({ description: e.target.value })}
          maxLength={5000}
          rows={6}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="language" label={t('language')}>
          <NativeSelect
            id="language"
            value={form.language}
            onChange={(e) => patchForm({ language: e.target.value as Locale })}
          >
            {(['ar', 'fr', 'en'] as const).map((l) => (
              <option key={l} value={l}>
                {tLang(l)}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field id="publish-as" label={t('publishAs')}>
          <NativeSelect
            id="publish-as"
            value={form.organizerProfileId}
            onChange={(e) => patchForm({ organizerProfileId: e.target.value })}
          >
            <option value="">{t('myself')}</option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      <CoverUpload
        eventId={eventId}
        cover={{ media: form.coverMedia, url: form.coverUrl }}
        onUploaded={(coverMedia) => patchForm({ coverMedia, coverUrl: null })}
      />
    </div>
  );
}

/**
 * EVT-02 cover through MED: the original file goes straight to storage
 * (spec 2.3); covers under 1,200 px get a warning, never a refusal (Q8).
 */
function CoverUpload({
  eventId,
  cover,
  onUploaded,
}: {
  eventId: string;
  cover: { media: MediaRef | null; url: string | null };
  onUploaded: (media: MediaRef) => void;
}) {
  const t = useTranslations('Wizard');
  const tHost = useTranslations('Host');
  const tMedia = useTranslations('Media');
  const trpc = useTRPC();
  const errorMessage = useErrorMessage();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lowWidth, setLowWidth] = useState<number | null>(null);
  const uploadMedia = useMediaUpload('event-cover');
  const update = useMutation(trpc.editor.update.mutationOptions());
  const hasCover = Boolean(cover.media || cover.url);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    setLowWidth(null);
    try {
      const uploaded = await uploadMedia(file, { eventId });
      await update.mutateAsync({ eventId, patch: { coverMediaId: uploaded.id } });
      onUploaded(uploaded.media);
      if (isLowResolutionCover(uploaded.media)) setLowWidth(uploaded.media.width);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{t('cover')}</p>
      <div className="grid gap-4 rounded-2xl border-2 border-dashed border-border p-3 sm:grid-cols-[14rem_1fr] sm:items-center">
        <div
          className="relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-xl bg-muted"
          data-testid="cover-preview"
        >
          {hasCover ? (
            <MediaImage
              media={cover.media}
              url={cover.url}
              slot="cover"
              sizes="(min-width: 640px) 224px, calc(100vw - 4rem)"
              className="object-cover"
            />
          ) : (
            <>
              <HillsBackdrop className="absolute inset-x-0 bottom-0 h-2/3" />
              <ImagePlus className="relative size-7 text-muted-foreground" aria-hidden="true" />
            </>
          )}
        </div>
        <div className="flex flex-col items-start gap-3 px-1 pb-1 sm:p-0">
          <p className="text-xs text-muted-foreground">{tHost('coverFormats')}</p>
          <input
            ref={input}
            type="file"
            accept={IMAGE_ACCEPT}
            className="sr-only"
            aria-label={t('uploadCover')}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => input.current?.click()}
            disabled={busy}
          >
            <Upload aria-hidden="true" />
            {hasCover ? t('changeCover') : t('uploadCover')}
          </Button>
          {cover.media ? (
            <CropDialog media={cover.media} shape="cover" onSaved={onUploaded} />
          ) : null}
        </div>
      </div>
      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-2xl bg-destructive-soft px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
      {lowWidth ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-2xl bg-warning-soft px-4 py-3 text-sm text-warning"
          data-testid="cover-low-resolution"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {tMedia('lowResolution', { width: lowWidth })}
        </p>
      ) : null}
    </div>
  );
}

/** Step 2: dates (Tunisia time) and place. */
export function PlaceStep({ form, patchForm }: StepProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('Wizard');
  const trpc = useTRPC();
  const queries = useQueryClient();
  const [filling, setFilling] = useState<'no' | 'busy' | 'done' | 'failed'>('no');
  /** The last place picked: a slow answer must not fill in the one before it. */
  const latest = useRef<string | null>(null);

  async function pick(place: PlaceHit) {
    const { id, googleId } = place;
    latest.current = id ?? googleId;
    patchForm({ venueName: place.name, placeId: id, googlePlaceId: null, location: null });
    setFilling('busy');
    const found = await queries
      .fetchQuery({
        ...trpc.places.address.queryOptions(id ? { id } : { googleId: googleId! }),
        staleTime: Infinity,
      })
      .catch(() => null);
    if (latest.current !== (id ?? googleId)) return;
    setFilling(found ? 'done' : 'failed');
    patchForm({
      // Its position is needed too, so both are saved together.
      ...(googleId ? { googlePlaceId: googleId, location: found?.point ?? null } : {}),
      ...(found ? { address: found.address, city: found.city } : {}),
    });
  }

  return (
    <div className="space-y-5">
      <StepHeading step="place" />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="starts" label={t('startsAt')}>
          <Input
            id="starts"
            type="datetime-local"
            value={form.startsAt}
            onChange={(e) => patchForm({ startsAt: e.target.value })}
            className={inputClass}
            data-testid="wizard-starts"
          />
        </Field>
        <Field id="ends" label={t('endsAt')}>
          <Input
            id="ends"
            type="datetime-local"
            value={form.endsAt}
            min={form.startsAt}
            onChange={(e) => patchForm({ endsAt: e.target.value })}
            className={inputClass}
          />
        </Field>
      </div>
      <Field
        id="venue"
        label={t('venueName')}
        hint={form.placeId || form.googlePlaceId ? undefined : t('venueHint')}
      >
        <PlaceSearch
          id="venue"
          value={form.venueName}
          venue
          picked={form.placeId !== null || form.googlePlaceId !== null}
          onType={(venueName) => {
            latest.current = null;
            setFilling('no');
            patchForm({ venueName, placeId: null, googlePlaceId: null, location: null });
          }}
          onPick={(place) => void pick(place)}
          className={inputClass}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
        <Field id="address" label={t('address')}>
          <Input
            id="address"
            value={form.address}
            onChange={(e) => patchForm({ address: e.target.value })}
            maxLength={300}
            className={inputClass}
            data-testid="wizard-address"
          />
        </Field>
        <Field id="city" label={t('city')}>
          <Input
            id="city"
            list="city-options"
            value={form.city}
            onChange={(e) => patchForm({ city: e.target.value })}
            maxLength={80}
            className={inputClass}
            data-testid="wizard-city"
          />
          <datalist id="city-options">
            {cityNames(locale).map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </Field>
      </div>
      <p role="status" className="text-sm text-muted-foreground" data-testid="address-filled">
        {filling === 'no' ? null : t(`addressFill.${filling}`)}
      </p>
      <SwitchRow
        id="hide-location"
        label={t('hideLocation')}
        checked={form.locationHiddenUntilBooking}
        onChange={(value) => patchForm({ locationHiddenUntilBooking: value })}
      />
      <Field
        id="whatsapp-group"
        label={t('whatsappGroup')}
        hint={t('whatsappGroupHint')}
        error={whatsappGroupValid(form.whatsappGroup) ? undefined : t('whatsappGroupInvalid')}
      >
        <Input
          id="whatsapp-group"
          type="url"
          inputMode="url"
          dir="ltr"
          placeholder="https://chat.whatsapp.com/…"
          value={form.whatsappGroup}
          onChange={(e) => patchForm({ whatsappGroup: e.target.value })}
          maxLength={200}
          className={inputClass}
          data-testid="wizard-whatsapp-group"
        />
      </Field>
    </div>
  );
}

/** Step 3: who can see it, for whom, and the template's own fields. */
export function DetailsStep({
  form,
  patchForm,
  fields,
  theme,
}: StepProps & {
  fields: TemplateField[];
  /** Slug of the event's category: it decides the activities offered. */
  theme: string;
}) {
  const t = useTranslations('Wizard');
  const tExplore = useTranslations('Explore');
  const tPlanner = useTranslations('Planner');
  const locale = useLocale() as Locale;
  const misfit = form.activity !== '' && !suitsTheme(theme, form.activity);
  const setDetail = (key: string, value: unknown) =>
    patchForm({ details: { ...form.details, [key]: value } });

  return (
    <div className="space-y-6">
      <StepHeading step="details" />

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">{t('visibility')}</legend>
        <RadioGroup
          value={form.visibility}
          onValueChange={(v) => patchForm({ visibility: v as Visibility })}
          className="grid gap-2 sm:grid-cols-2"
        >
          {(['public', 'unlisted'] as const).map((v) => (
            <OptionCard key={v} id={`vis-${v}`} value={v} selected={form.visibility === v}>
              {t(`visibilityOptions.${v}`)}
            </OptionCard>
          ))}
        </RadioGroup>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t('audience')}</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {(['solo', 'couple', 'friends', 'family', 'kids'] as const).map((a: Audience) => (
            <div key={a} className="flex min-h-11 items-center gap-2">
              <Checkbox
                id={`aud-${a}`}
                checked={form.audience.includes(a)}
                onCheckedChange={(checked) =>
                  patchForm({
                    audience: checked
                      ? [...form.audience, a]
                      : form.audience.filter((x) => x !== a),
                  })
                }
              />
              <Label htmlFor={`aud-${a}`}>{tExplore(`audience.${a}`)}</Label>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="activity"
          label={t('activity')}
          hint={t('activityHint')}
          error={misfit ? t('activityMisfit') : undefined}
        >
          <NativeSelect
            id="activity"
            value={form.activity}
            onChange={(e) => patchForm({ activity: e.target.value as Activity | '' })}
            data-testid="wizard-activity"
          >
            <option value="">{t('chooseActivity')}</option>
            {/* Chosen before activities followed the theme: shown, not offered. */}
            {misfit && form.activity ? (
              <option value={form.activity} disabled>
                {tPlanner(`activities.${form.activity}`)}
              </option>
            ) : null}
            {themeChoices(theme).map(({ intent, activities }) => (
              <optgroup key={intent} label={tPlanner(`intents.${intent}`)}>
                {activities.map((a) => (
                  <option key={a} value={a}>
                    {tPlanner(`activities.${a}`)}
                  </option>
                ))}
              </optgroup>
            ))}
          </NativeSelect>
        </Field>
        {/* A template with its own difficulty or level sets this one from it. */}
        {fields.some((field) => LEVEL_FIELDS.includes(field.key)) ? null : (
          <Field id="level" label={t('level')}>
            <NativeSelect
              id="level"
              value={form.level}
              onChange={(e) => patchForm({ level: e.target.value as Level | '' })}
            >
              <option value="">{t('noLevel')}</option>
              {LEVELS.map((level) => (
                <option key={level} value={level}>
                  {tPlanner(`levels.${level}`)}
                </option>
              ))}
            </NativeSelect>
          </Field>
        )}
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t('moods', { max: MAX_MOODS })}</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {MOODS.map((mood) => (
            <div key={mood} className="flex min-h-11 items-center gap-2">
              <Checkbox
                id={`mood-${mood}`}
                checked={form.moods.includes(mood)}
                disabled={!form.moods.includes(mood) && form.moods.length >= MAX_MOODS}
                onCheckedChange={(checked) =>
                  patchForm({
                    moods: checked ? [...form.moods, mood] : form.moods.filter((x) => x !== mood),
                  })
                }
              />
              <Label htmlFor={`mood-${mood}`}>{tPlanner(`moods.${mood}`)}</Label>
            </div>
          ))}
        </div>
      </fieldset>

      <Field id="min-age" label={t('minAge')} className="max-w-40">
        <Input
          id="min-age"
          type="number"
          inputMode="numeric"
          min={0}
          max={99}
          value={form.minAge}
          onChange={(e) => patchForm({ minAge: e.target.value })}
          className={inputClass}
        />
      </Field>

      {fields
        // GPX tracks need a file upload type that is not available yet (OPEN_QUESTIONS).
        .filter((field) => field.type !== 'gpx')
        .map((field) => {
          const id = `detail-${field.key}`;
          const label = `${field.label[locale]}${field.required ? ' *' : ''}`;
          const hint = field.help?.[locale];
          const value = form.details[field.key];
          switch (field.type) {
            case 'number':
              return (
                <Field
                  key={field.key}
                  id={id}
                  label={field.unit ? `${label} (${field.unit})` : label}
                  hint={hint}
                  className="max-w-60"
                >
                  <Input
                    id={id}
                    type="number"
                    inputMode="decimal"
                    min={field.min}
                    max={field.max}
                    step={field.step ?? 'any'}
                    value={typeof value === 'number' ? value : ''}
                    onChange={(e) =>
                      setDetail(
                        field.key,
                        e.target.value === '' ? undefined : Number(e.target.value),
                      )
                    }
                    className={inputClass}
                  />
                </Field>
              );
            case 'text':
              return (
                <Field key={field.key} id={id} label={label} hint={hint}>
                  {field.multiline ? (
                    <Textarea
                      id={id}
                      value={typeof value === 'string' ? value : ''}
                      maxLength={field.maxLength}
                      onChange={(e) => setDetail(field.key, e.target.value)}
                    />
                  ) : (
                    <Input
                      id={id}
                      value={typeof value === 'string' ? value : ''}
                      maxLength={field.maxLength}
                      onChange={(e) => setDetail(field.key, e.target.value)}
                      className={inputClass}
                    />
                  )}
                </Field>
              );
            case 'select':
              if (field.multiple) {
                const selected = Array.isArray(value) ? (value as string[]) : [];
                return (
                  <fieldset key={field.key}>
                    <legend className="mb-2 text-sm font-medium">{label}</legend>
                    <div className="flex flex-wrap gap-x-5 gap-y-1">
                      {field.options.map((option) => (
                        <div key={option.value} className="flex min-h-11 items-center gap-2">
                          <Checkbox
                            id={`${id}-${option.value}`}
                            checked={selected.includes(option.value)}
                            onCheckedChange={(checked) =>
                              setDetail(
                                field.key,
                                checked
                                  ? [...selected, option.value]
                                  : selected.filter((x) => x !== option.value),
                              )
                            }
                          />
                          <Label htmlFor={`${id}-${option.value}`}>{option.label[locale]}</Label>
                        </div>
                      ))}
                    </div>
                  </fieldset>
                );
              }
              return (
                <Field key={field.key} id={id} label={label} hint={hint} className="max-w-sm">
                  <NativeSelect
                    id={id}
                    value={typeof value === 'string' ? value : ''}
                    onChange={(e) => setDetail(field.key, e.target.value || undefined)}
                    data-testid={id}
                  >
                    <option value="">—</option>
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label[locale]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              );
            case 'boolean':
              return (
                <SwitchRow
                  key={field.key}
                  id={id}
                  label={label}
                  checked={value === true}
                  onChange={(v) => setDetail(field.key, v)}
                />
              );
            default:
              return null;
          }
        })}
    </div>
  );
}

const KINDS = ['standard', 'early_bird', 'vip', 'student', 'couple', 'group'] as const;

/** Step 4: registration type, capacity, waitlist and ticket types (TKT-01/02). */
export function TicketsStep({
  form,
  patchForm,
  registrationTypes,
  tickets,
  setTickets,
}: StepProps & {
  registrationTypes: RegistrationType[];
  tickets: TicketForm[];
  setTickets: (tickets: TicketForm[]) => void;
}) {
  const t = useTranslations('Wizard');
  const free = form.registrationType === 'free_rsvp';
  const deposit = form.registrationType === 'deposit';
  const edit = (index: number, patch: Partial<TicketForm>) =>
    setTickets(tickets.map((ticket, i) => (i === index ? { ...ticket, ...patch } : ticket)));

  return (
    <div className="space-y-6">
      <StepHeading step="tickets" />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t('registration')}</legend>
        <RadioGroup
          value={form.registrationType}
          onValueChange={(v) => patchForm({ registrationType: v as RegistrationType })}
          className="grid gap-2 sm:grid-cols-2"
        >
          {registrationTypes.map((type) => (
            <OptionCard
              key={type}
              id={`reg-${type}`}
              value={type}
              selected={form.registrationType === type}
              testId={`wizard-registration-${type}`}
            >
              {t(`registrationOptions.${type}`)}
            </OptionCard>
          ))}
        </RadioGroup>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="capacity" label={t('capacity')} hint={t('capacityHint')}>
          <Input
            id="capacity"
            type="number"
            inputMode="numeric"
            min={1}
            value={form.capacity}
            onChange={(e) => patchForm({ capacity: e.target.value })}
            className={inputClass}
            data-testid="wizard-capacity"
          />
        </Field>
        <Field id="min-confirm" label={t('minToConfirm')}>
          <Input
            id="min-confirm"
            type="number"
            inputMode="numeric"
            min={1}
            value={form.minToConfirm}
            onChange={(e) => patchForm({ minToConfirm: e.target.value })}
            className={inputClass}
          />
        </Field>
      </div>
      <SwitchRow
        id="waitlist"
        label={t('waitlist')}
        checked={form.waitlistEnabled}
        onChange={(v) => patchForm({ waitlistEnabled: v })}
      />

      {free ? (
        <p
          className="rounded-2xl bg-muted/70 p-4 text-sm text-muted-foreground"
          data-testid="free-no-tickets"
        >
          {t('freeNoTickets')}
        </p>
      ) : (
        <fieldset className="space-y-3">
          <legend className="mb-1 text-sm font-medium">
            {tickets.length > 1 ? t('ticketTypes') : t('yourTicket')}
          </legend>
          <p className="text-xs text-muted-foreground">{t('ticketsHint')}</p>
          {tickets.map((ticket, index) => (
            <div
              key={ticket.id ?? `new-${index}`}
              className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-xs"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <Field id={`t-price-${index}`} label={t('price')}>
                  <Input
                    id={`t-price-${index}`}
                    inputMode="decimal"
                    value={ticket.price}
                    onChange={(e) => edit(index, { price: e.target.value })}
                    className={`${inputClass} text-lg font-semibold`}
                    placeholder="0"
                    data-testid={`ticket-price-${index}`}
                  />
                </Field>
                {deposit ? (
                  <Field id={`t-deposit-${index}`} label={t('deposit')}>
                    <Input
                      id={`t-deposit-${index}`}
                      inputMode="decimal"
                      value={ticket.deposit}
                      onChange={(e) => edit(index, { deposit: e.target.value })}
                      className={inputClass}
                    />
                  </Field>
                ) : null}
                <Field
                  id={`t-name-${index}`}
                  label={t('ticketName')}
                  className={deposit ? undefined : 'sm:col-span-2'}
                >
                  <Input
                    id={`t-name-${index}`}
                    value={ticket.name}
                    maxLength={80}
                    onChange={(e) => edit(index, { name: e.target.value })}
                    className={inputClass}
                    data-testid={`ticket-name-${index}`}
                  />
                </Field>
              </div>
              {/* Kind, quantity and people per ticket: rarely needed, folded away. */}
              <details className="group">
                <summary className="flex min-h-11 w-fit cursor-pointer items-center text-sm font-medium text-primary underline-offset-4 hover:underline">
                  {t('moreTicketOptions')}
                </summary>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  <Field id={`t-kind-${index}`} label={t('ticketKind')}>
                    <NativeSelect
                      id={`t-kind-${index}`}
                      value={ticket.kind}
                      onChange={(e) => edit(index, { kind: e.target.value as TicketForm['kind'] })}
                    >
                      {KINDS.map((kind) => (
                        <option key={kind} value={kind}>
                          {t(`kinds.${kind}`)}
                        </option>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field id={`t-qty-${index}`} label={t('quantity')} hint={t('quantityHint')}>
                    <Input
                      id={`t-qty-${index}`}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      value={ticket.quantity}
                      onChange={(e) => edit(index, { quantity: e.target.value })}
                      className={inputClass}
                    />
                  </Field>
                  <Field id={`t-seats-${index}`} label={t('seats')}>
                    <Input
                      id={`t-seats-${index}`}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={20}
                      value={ticket.seats}
                      onChange={(e) => edit(index, { seats: e.target.value })}
                      className={inputClass}
                    />
                  </Field>
                </div>
              </details>
              {tickets.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                  onClick={() => setTickets(tickets.filter((_, i) => i !== index))}
                  data-testid={`remove-ticket-${index}`}
                >
                  <Trash2 aria-hidden="true" />
                  {t('removeTicket')}
                </Button>
              ) : null}
            </div>
          ))}
          {tickets.length < 10 ? (
            <Button
              type="button"
              variant="soft"
              onClick={() =>
                setTickets([
                  ...tickets,
                  { kind: 'standard', name: '', price: '', deposit: '', quantity: '', seats: '1' },
                ])
              }
              data-testid="add-ticket-type"
            >
              <Plus aria-hidden="true" />
              {tickets.length === 0 ? t('addTicket') : t('addAnotherTicket')}
            </Button>
          ) : null}
        </fieldset>
      )}
    </div>
  );
}

/** Step 5: pick-up points (LOG-01), programme (EVT-06) and booking questions (TKT-03). */
export function LogisticsStep({
  showPoints,
  showProgramme,
  points,
  setPoints,
  programme,
  setProgramme,
  questions,
  setQuestions,
}: {
  showPoints: boolean;
  showProgramme: boolean;
  points: PointForm[];
  setPoints: (points: PointForm[]) => void;
  programme: StepForm[];
  setProgramme: (steps: StepForm[]) => void;
  questions: QuestionForm[];
  setQuestions: (questions: QuestionForm[]) => void;
}) {
  const t = useTranslations('Wizard');
  const remove = (label: string, onClick: () => void) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-11 shrink-0 text-destructive hover:bg-destructive-soft hover:text-destructive"
      onClick={onClick}
      aria-label={label ? `${t('removeTicket')}: ${label}` : t('removeTicket')}
    >
      <Trash2 aria-hidden="true" />
    </Button>
  );

  return (
    <div className="space-y-8">
      <StepHeading step="logistics" />

      {showPoints ? (
        <fieldset className="space-y-3">
          <legend className="mb-1 font-semibold">{t('meetingPoints')}</legend>
          {points.map((point, index) => (
            <div key={index} className="flex flex-wrap items-end gap-3">
              <Field id={`p-name-${index}`} label={t('pointName')} className="min-w-48 flex-1">
                <Input
                  id={`p-name-${index}`}
                  value={point.name}
                  maxLength={120}
                  onChange={(e) =>
                    setPoints(
                      points.map((p, i) => (i === index ? { ...p, name: e.target.value } : p)),
                    )
                  }
                  className={inputClass}
                />
              </Field>
              <Field id={`p-time-${index}`} label={t('pointTime')}>
                <Input
                  id={`p-time-${index}`}
                  type="datetime-local"
                  value={point.meetAt}
                  onChange={(e) =>
                    setPoints(
                      points.map((p, i) => (i === index ? { ...p, meetAt: e.target.value } : p)),
                    )
                  }
                  className={inputClass}
                />
              </Field>
              {remove(point.name, () => setPoints(points.filter((_, i) => i !== index)))}
            </div>
          ))}
          <Button
            type="button"
            variant="soft"
            onClick={() => setPoints([...points, { name: '', meetAt: '' }])}
          >
            <Plus aria-hidden="true" />
            {t('addPoint')}
          </Button>
        </fieldset>
      ) : null}

      {showProgramme ? (
        <fieldset className="space-y-3">
          <legend className="mb-1 font-semibold">{t('programme')}</legend>
          {programme.map((step, index) => (
            <div key={index} className="flex flex-wrap items-end gap-3">
              <Field id={`s-day-${index}`} label={t('stepDay')} className="w-20">
                <Input
                  id={`s-day-${index}`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={30}
                  value={step.day}
                  onChange={(e) =>
                    setProgramme(
                      programme.map((s, i) => (i === index ? { ...s, day: e.target.value } : s)),
                    )
                  }
                  className={inputClass}
                />
              </Field>
              <Field id={`s-title-${index}`} label={t('stepTitle')} className="min-w-48 flex-1">
                <Input
                  id={`s-title-${index}`}
                  value={step.title}
                  maxLength={160}
                  onChange={(e) =>
                    setProgramme(
                      programme.map((s, i) => (i === index ? { ...s, title: e.target.value } : s)),
                    )
                  }
                  className={inputClass}
                />
              </Field>
              <Field id={`s-time-${index}`} label={t('stepTime')}>
                <Input
                  id={`s-time-${index}`}
                  type="datetime-local"
                  value={step.startsAt}
                  onChange={(e) =>
                    setProgramme(
                      programme.map((s, i) =>
                        i === index ? { ...s, startsAt: e.target.value } : s,
                      ),
                    )
                  }
                  className={inputClass}
                />
              </Field>
              {remove(step.title, () => setProgramme(programme.filter((_, i) => i !== index)))}
            </div>
          ))}
          <Button
            type="button"
            variant="soft"
            onClick={() =>
              setProgramme([
                ...programme,
                { day: String(programme.at(-1)?.day ?? 1), title: '', startsAt: '' },
              ])
            }
          >
            <Plus aria-hidden="true" />
            {t('addStep')}
          </Button>
        </fieldset>
      ) : null}

      <fieldset className="space-y-3">
        <legend className="mb-1 font-semibold">{t('questions')}</legend>
        {questions.map((question, index) => {
          const set = (patch: Partial<QuestionForm>) =>
            setQuestions(questions.map((q, i) => (i === index ? { ...q, ...patch } : q)));
          return (
            <div
              key={index}
              className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-end gap-3">
                <Field
                  id={`q-label-${index}`}
                  label={t('questionLabel')}
                  className="min-w-48 flex-1"
                >
                  <Input
                    id={`q-label-${index}`}
                    value={question.label}
                    maxLength={160}
                    onChange={(e) => set({ label: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field id={`q-type-${index}`} label={t('questionType')}>
                  <NativeSelect
                    id={`q-type-${index}`}
                    value={question.type}
                    onChange={(e) => set({ type: e.target.value as QuestionForm['type'] })}
                  >
                    {(['text', 'select', 'number'] as const).map((type) => (
                      <option key={type} value={type}>
                        {t(`questionTypes.${type}`)}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                {remove(question.label, () =>
                  setQuestions(questions.filter((_, i) => i !== index)),
                )}
              </div>
              {question.type === 'select' ? (
                <Field id={`q-options-${index}`} label={t('questionOptions')}>
                  <Input
                    id={`q-options-${index}`}
                    value={question.options}
                    onChange={(e) => set({ options: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              ) : null}
              <div className="flex min-h-11 items-center gap-2">
                <Checkbox
                  id={`q-req-${index}`}
                  checked={question.required}
                  onCheckedChange={(checked) => set({ required: checked === true })}
                />
                <Label htmlFor={`q-req-${index}`}>{t('questionRequired')}</Label>
              </div>
            </div>
          );
        })}
        {questions.length < 10 ? (
          <Button
            type="button"
            variant="soft"
            onClick={() =>
              setQuestions([
                ...questions,
                { label: '', type: 'text', options: '', required: false },
              ])
            }
          >
            <Plus aria-hidden="true" />
            {t('addQuestion')}
          </Button>
        ) : null}
      </fieldset>
    </div>
  );
}

/** Step 6: participant brief (EVT-05) and cancellation policy. */
export function BriefStep({ form, patchForm }: StepProps) {
  const t = useTranslations('Wizard');
  const tEvent = useTranslations('Event');
  return (
    <div className="space-y-5">
      <StepHeading step="brief" />
      <Field id="bring" label={t('whatToBring')}>
        <Textarea
          id="bring"
          rows={5}
          value={form.whatToBring}
          onChange={(e) => patchForm({ whatToBring: e.target.value })}
        />
      </Field>
      <Field id="dress" label={t('dressCode')}>
        <Input
          id="dress"
          value={form.dressCode}
          maxLength={300}
          onChange={(e) => patchForm({ dressCode: e.target.value })}
          className={inputClass}
        />
      </Field>
      <Field id="rules" label={t('rules')}>
        <Textarea
          id="rules"
          value={form.rules}
          maxLength={2000}
          onChange={(e) => patchForm({ rules: e.target.value })}
        />
      </Field>
      <Field id="safety" label={t('safety')}>
        <Textarea
          id="safety"
          value={form.safety}
          maxLength={2000}
          onChange={(e) => patchForm({ safety: e.target.value })}
        />
      </Field>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t('policy')}</legend>
        <RadioGroup
          value={form.cancellationPolicy}
          onValueChange={(v) => patchForm({ cancellationPolicy: v as Policy })}
          className="gap-2"
        >
          {(['flexible', 'moderate', 'strict'] as const).map((policy) => (
            <OptionCard
              key={policy}
              id={`policy-${policy}`}
              value={policy}
              selected={form.cancellationPolicy === policy}
            >
              {tEvent(`policy.${policy}`)}
            </OptionCard>
          ))}
        </RadioGroup>
      </fieldset>
    </div>
  );
}

/** Step 7: what is missing, then publish. */
export function PublishStep({
  eventId,
  isDraft,
  problems,
  needsAgreement,
  fields,
  beforePublish,
  goTo,
}: {
  eventId: string;
  isDraft: boolean;
  problems: string[];
  /** First publication: the organizer agreement comes first (F-09). */
  needsAgreement: boolean;
  fields: TemplateField[];
  beforePublish: () => Promise<boolean>;
  goTo: (step: number) => void;
}) {
  const t = useTranslations('Wizard');
  const tOrg = useTranslations('Organizer');
  const locale = useLocale() as Locale;
  const trpc = useTRPC();
  const errorMessage = useErrorMessage();
  const publish = useMutation(trpc.editor.publish.mutationOptions());
  const [current, setCurrent] = useState(problems);
  const [slug, setSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const list = current;

  function describe(problem: string) {
    if (problem === 'details.invalid') return t('problems.invalid');
    if (problem.startsWith('details.')) {
      const field = fields.find((f) => f.key === problem.slice('details.'.length));
      return t('problems.details', { field: field?.label[locale] ?? problem });
    }
    return t(`problems.${problem as 'title'}`);
  }

  async function submit() {
    setError(null);
    if (needsAgreement && !agreed) return setError(t('agreementRequired'));
    if (!(await beforePublish())) return;
    try {
      const result = await publish.mutateAsync({
        eventId,
        ...(needsAgreement ? { agreement: true } : {}),
      });
      if (result.problems.length > 0) setCurrent(result.problems);
      else setSlug(result.slug);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  if (slug || !isDraft) {
    return (
      <div className="space-y-5 py-6 text-center" data-testid="wizard-published">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle2 className="size-8" aria-hidden="true" />
        </span>
        <h2 className="font-display text-2xl font-semibold">{t('published')}</h2>
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href={`/organizer/events/${eventId}`} data-testid="manage-published">
              {tOrg('open')}
            </Link>
          </Button>
          {slug ? (
            <Button asChild variant="outline">
              <Link href={`/events/${slug}`} data-testid="view-published">
                {tOrg('view')}
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <StepHeading step="publish" />
      {list.length > 0 ? (
        <div className="rounded-2xl border border-warning/20 bg-warning-soft p-4 sm:p-5">
          <p className="mb-2 font-semibold text-warning">{t('missingTitle')}</p>
          <ul className="space-y-1" data-testid="publish-problems">
            {list.map((problem) => (
              <li key={problem}>
                <button
                  type="button"
                  onClick={() => goTo(stepForProblem(problem))}
                  className="flex min-h-11 items-center gap-2 text-start text-sm text-foreground underline-offset-2 hover:underline"
                >
                  <AlertCircle className="size-4 shrink-0 text-warning" aria-hidden="true" />
                  {describe(problem)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="flex items-center gap-2 rounded-2xl bg-success-soft px-4 py-3 font-medium text-success">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          {t('ready')}
        </p>
      )}
      {needsAgreement ? (
        <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-4">
          <Checkbox
            id="agreement"
            className="mt-0.5"
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(checked === true)}
            data-testid="accept-agreement"
          />
          <Label htmlFor="agreement" className="block text-sm leading-relaxed font-normal">
            {t.rich('agreement', {
              link: (chunks) => (
                <Link
                  href="/organizer-agreement"
                  target="_blank"
                  className="font-medium text-primary underline underline-offset-2"
                >
                  {chunks}
                </Link>
              ),
            })}
          </Label>
        </div>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-2xl bg-destructive-soft px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
      <Button
        type="button"
        size="lg"
        className="w-full sm:w-auto sm:min-w-48"
        onClick={() => void submit()}
        disabled={publish.isPending}
        data-testid="publish-event"
      >
        {publish.isPending ? t('publishing') : t('publish')}
      </Button>
    </div>
  );
}
