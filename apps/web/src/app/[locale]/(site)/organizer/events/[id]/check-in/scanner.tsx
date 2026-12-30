'use client';

import { formatPrice, formatTime, type Locale } from '@doulisha/i18n';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AlertTriangle, Banknote, Camera, CameraOff, CheckCircle2, XCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useErrorMessage } from '@/lib/errors';
import { createQrReader } from '@/lib/read-qr';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/client';
import type { RouterOutputs } from '@/trpc/types';

type Attendee = RouterOutputs['organizer']['attendees'][number];

type Result =
  | { tone: 'ok' | 'warn' | 'error'; text: string }
  /** Money still due: collect it, then check in (ADR 0018). */
  | { tone: 'collect'; text: string; code: string };

/** Several people may scan at the same door: the list follows them. */
const REFRESH_MS = 20_000;

/** Letters without accents or case, so "Helene" finds "Hélène". */
const plain = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/**
 * Door check-in: the camera reads the QR, the code can be typed, and people
 * without their ticket are found by name (J5). Each result is shown big and
 * coloured so it reads at arm's length.
 */
export function Scanner({
  eventId,
  initialAttendees,
}: {
  eventId: string;
  initialAttendees: Attendee[];
}) {
  const t = useTranslations('Organizer');
  const locale = useLocale() as Locale;
  const trpc = useTRPC();
  const errorMessage = useErrorMessage();
  const checkIn = useMutation(trpc.organizer.checkIn.mutationOptions());
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const lastCode = useRef<{ code: string; at: number } | null>(null);
  const [scanning, setScanning] = useState(false);
  const [code, setCode] = useState('');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [cameraError, setCameraError] = useState(false);

  const list = useQuery({
    ...trpc.organizer.attendees.queryOptions({ eventId }),
    initialData: initialAttendees,
    refetchInterval: REFRESH_MS,
  });
  const expected = list.data.filter((a) => a.ticketCode && a.bookingStatus === 'confirmed');
  const present = expected.filter((a) => a.checkedInAt).length;
  const total = expected.length;
  const needle = plain(query.trim());
  const visible = needle
    ? expected.filter((a) => plain(a.fullName).includes(needle) || a.phone?.includes(needle))
    : expected;

  async function submit(value: string, collect = false) {
    const normalized = value.trim().toUpperCase();
    if (normalized.length < 6) return;
    try {
      const outcome = await checkIn.mutateAsync({ eventId, code: normalized, collect });
      if (outcome.status === 'payment_due') {
        setResult({
          tone: 'collect',
          code: normalized,
          text: t('collectFirst', {
            name: outcome.fullName,
            amount: formatPrice(outcome.dueMillimes, locale),
          }),
        });
        setCode('');
        return;
      }
      if (outcome.status === 'checked_in') {
        setResult({ tone: 'ok', text: t('checkInOk', { name: outcome.fullName }) });
      } else if (outcome.status === 'already') {
        setResult({
          tone: 'warn',
          text: `${outcome.fullName}: ${t('checkInAlready', { time: formatTime(outcome.checkedInAt, locale) })}`,
        });
      } else {
        setResult({ tone: 'error', text: t('checkInInvalid') });
      }
      setCode('');
      setQuery('');
      void list.refetch();
    } catch (e) {
      setResult({ tone: 'error', text: errorMessage(e) });
    }
  }

  function stop() {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    setScanning(false);
  }

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(true);
      return;
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (video.current) {
        video.current.srcObject = stream.current;
        await video.current.play();
      }
      setScanning(true);
      const read = await createQrReader();
      const tick = async () => {
        if (!stream.current || !video.current) return;
        try {
          const found = await read(video.current);
          const now = Date.now();
          // Ignore the same code for three seconds while it stays in front of the camera.
          if (found && !(lastCode.current?.code === found && now - lastCode.current.at < 3000)) {
            lastCode.current = { code: found, at: now };
            await submit(found);
          }
        } catch {
          // A frame that cannot be read; try the next one.
        }
        setTimeout(() => void tick(), 300);
      };
      void tick();
    } catch {
      setCameraError(true);
      stop();
    }
  }

  useEffect(() => stop, []);

  const Icon =
    result?.tone === 'ok'
      ? CheckCircle2
      : result?.tone === 'collect'
        ? Banknote
        : result?.tone === 'warn'
          ? AlertTriangle
          : XCircle;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-card sm:p-5">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="ltr-nums text-2xl font-bold tracking-tight" data-testid="checkin-count">
            {t('present', { count: present })} / {total}
          </span>
          <span className="text-sm text-muted-foreground" data-testid="absent-count">
            {t('absent', { count: total - present })}
          </span>
        </p>
        <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-success transition-[width] duration-300"
            style={{ width: `${total > 0 ? Math.round((present / total) * 100) : 0}%` }}
          />
        </div>
      </div>

      {result ? (
        <div
          role="status"
          data-testid="checkin-result"
          data-tone={result.tone}
          className={cn(
            // Stays in sight while scrolling the list of names.
            'sticky top-20 z-10 shadow-raised',
            'flex items-start gap-3 rounded-2xl border p-4 text-lg font-semibold sm:p-5',
            result.tone === 'ok' && 'border-success/20 bg-success-soft text-success',
            (result.tone === 'warn' || result.tone === 'collect') &&
              'border-warning/20 bg-warning-soft text-warning',
            result.tone === 'error' && 'border-destructive/20 bg-destructive-soft text-destructive',
          )}
        >
          <Icon className="size-7 shrink-0" aria-hidden="true" />
          <div className="flex-1 space-y-3">
            <p>{result.text}</p>
            {result.tone === 'collect' ? (
              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={checkIn.isPending}
                onClick={() => void submit(result.code, true)}
                data-testid="collect-and-check-in"
              >
                <Banknote aria-hidden="true" />
                {t('collectedCheckIn')}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div
        className={cn(
          'overflow-hidden rounded-3xl bg-black shadow-raised',
          scanning ? 'block' : 'hidden',
        )}
      >
        <video ref={video} muted playsInline className="aspect-square w-full object-cover" />
      </div>
      <Button
        type="button"
        size="lg"
        variant={scanning ? 'outline' : 'default'}
        className="w-full"
        onClick={() => (scanning ? stop() : void start())}
        data-testid="scan"
      >
        {scanning ? <CameraOff aria-hidden="true" /> : <Camera aria-hidden="true" />}
        {scanning ? t('stopScan') : t('scan')}
      </Button>
      {cameraError ? (
        <p className="rounded-2xl bg-muted/70 px-4 py-3 text-sm text-muted-foreground">
          {t('cameraUnavailable')}
        </p>
      ) : null}

      <form
        className="space-y-2 rounded-2xl border border-border/70 bg-card p-4 shadow-card sm:p-5"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(code);
        }}
      >
        <Label htmlFor="ticket-code">{t('codeLabel')}</Label>
        <div className="flex flex-col gap-2 min-[420px]:flex-row">
          <Input
            id="ticket-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            dir="ltr"
            className="ltr-nums h-12 font-mono text-lg tracking-widest uppercase"
            data-testid="checkin-code"
          />
          <Button type="submit" size="lg" disabled={checkIn.isPending} data-testid="checkin-submit">
            {t('checkInButton')}
          </Button>
        </div>
      </form>

      <section
        aria-labelledby="by-name"
        className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-card sm:p-5"
      >
        <h2 id="by-name" className="font-sans text-base font-semibold">
          {t('byName')}
        </h2>
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('search')}
          aria-label={t('search')}
          className="h-12"
          data-testid="checkin-search"
        />
        {visible.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('nobodyFound')}</p>
        ) : (
          <ul className="max-h-96 divide-y divide-border/70 overflow-y-auto">
            {visible.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-2" data-testid="checkin-person">
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block truncate font-medium">
                    {a.fullName}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {[a.ticketName, a.phone && `\u2066${a.phone}\u2069`]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                {a.checkedInAt ? (
                  <span className="flex items-center gap-1.5 text-sm font-medium text-success">
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    {formatTime(a.checkedInAt, locale)}
                  </span>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={checkIn.isPending}
                    onClick={() => void submit(a.ticketCode!)}
                    aria-label={`${t('checkInButton')}: ${a.fullName}`}
                  >
                    {t('checkInShort')}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
