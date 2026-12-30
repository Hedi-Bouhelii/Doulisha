const escapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => escapes[c]!);

/**
 * A simple e-mail that reads well everywhere, right to left in Arabic. Images
 * are attached files shown by their id (`cid:`), since many mail apps block
 * remote and inline-encoded images.
 */
export function renderEmailHtml(input: {
  locale: string;
  dir: 'ltr' | 'rtl';
  title: string;
  text: string;
  button?: { label: string; url: string };
  images?: readonly { id: string; caption: string }[];
  /** A list to choose from: each line opens its page. */
  links?: readonly { label: string; detail: string; url: string }[];
  footer?: { text: string; label: string; url: string };
}): string {
  const align = input.dir === 'rtl' ? 'right' : 'left';
  const images = (input.images ?? [])
    .map(
      (image) =>
        `<div style="margin:24px 0;text-align:center"><img src="cid:${escapeHtml(image.id)}" width="220" height="220" alt="QR" style="display:block;margin:0 auto 8px"><strong>${escapeHtml(image.caption)}</strong></div>`,
    )
    .join('');
  const links = (input.links ?? [])
    .map(
      (link) =>
        `<p style="margin:16px 0 0;padding:12px 16px;border-radius:12px;background:#f5f0e8"><a href="${escapeHtml(link.url)}" style="color:#2d5a27;font-weight:bold">${escapeHtml(link.label)}</a><br>${escapeHtml(link.detail)}</p>`,
    )
    .join('');
  const footer = input.footer
    ? `<p style="margin:24px 0 0;font-size:14px;color:#6b5f55">${escapeHtml(input.footer.text)} <a href="${escapeHtml(input.footer.url)}" style="color:#6b5f55">${escapeHtml(input.footer.label)}</a></p>`
    : '';
  const button = input.button
    ? `<p style="margin:24px 0"><a href="${escapeHtml(input.button.url)}" style="display:inline-block;padding:14px 24px;border-radius:999px;background:#2d5a27;color:#ffffff;text-decoration:none;font-weight:bold">${escapeHtml(input.button.label)}</a></p>`
    : '';
  return `<!doctype html><html lang="${escapeHtml(input.locale)}" dir="${input.dir}"><body style="margin:0;padding:24px;background:#f5f0e8;color:#2a2420;font-family:Arial,sans-serif;font-size:16px;line-height:1.6"><div style="max-width:520px;margin:0 auto;padding:24px;background:#ffffff;border-radius:16px;text-align:${align}"><p style="margin:0 0 16px;color:#2d5a27;font-weight:bold">Doulisha</p><h1 style="margin:0 0 12px;font-size:22px;line-height:1.3">${escapeHtml(input.title)}</h1><p style="margin:0;white-space:pre-line">${escapeHtml(input.text)}</p>${links}${images}${button}${footer}</div></body></html>`;
}
