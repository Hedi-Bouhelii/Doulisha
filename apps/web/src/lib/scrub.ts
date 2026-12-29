/**
 * Removes personal data from error reports before they leave for Sentry
 * (F-04, privacy rules): invitation tokens and booking references in links,
 * query strings, e-mail addresses, phone numbers, and the values that
 * database errors quote.
 */
export function scrubText(text: string): string {
  return text
    .replace(/\bparams:[\s\S]*$/, 'params: [removed]')
    .replace(/Failing row contains[\s\S]*$/, 'Failing row contains [removed]')
    .replace(/Key \([^)]*\)=\([^)]*\)/g, 'Key [removed]')
    .replace(/\/(invite|tickets|proofs|upload)\/[^/?#\s"')]+/g, '/$1/[removed]')
    .replace(/((?:https?:\/\/|\/)[^\s?#"']*)[?#][^\s"')]*/g, '$1')
    .replace(/\bDLS-[A-Z0-9]+\b/g, 'DLS-[removed]')
    .replace(/[^\s@"'<>(),;:=]+@[^\s@"'<>(),;:]+\.[a-z]{2,}/gi, '[e-mail]')
    .replace(/(?:\+|\b00)\d{8,15}\b/g, '[phone]');
}

function scrubValue(value: unknown, depth = 0): unknown {
  if (typeof value === 'string') return scrubText(value);
  if (value === null || typeof value !== 'object' || depth > 12) return value;
  if (Array.isArray(value)) return value.map((item) => scrubValue(item, depth + 1));
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      // File names and lines of our own code; variable values are not collected.
      key === 'stacktrace' ? item : scrubValue(item, depth + 1),
    ]),
  );
}

/** Sentry's `beforeSend`: keeps the error and where it happened, not who had it. */
export function scrubReport<T extends object>(report: T): T {
  const { user, breadcrumbs, request, extra, sdkProcessingMetadata, ...rest } = report as T & {
    user?: unknown;
    breadcrumbs?: unknown;
    extra?: unknown;
    /** Sentry's own objects, never sent. */
    sdkProcessingMetadata?: unknown;
    request?: { url?: string; method?: string };
  };
  void [user, breadcrumbs, extra];
  const scrubbed = scrubValue({
    ...rest,
    ...(request ? { request: { url: request.url, method: request.method } } : {}),
  }) as T;
  return sdkProcessingMetadata ? { ...scrubbed, sdkProcessingMetadata } : scrubbed;
}
