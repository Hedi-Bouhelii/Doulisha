import { describe, expect, it } from 'vitest';

import { scrubReport, scrubText } from './scrub';

describe('error reports hold no personal data (F-04)', () => {
  it('removes the values quoted by database errors', () => {
    expect(
      scrubText(
        'Failed query: insert into "attendees" values ($1, $2)\nparams: Yasmine,+21655123456',
      ),
    ).toBe('Failed query: insert into "attendees" values ($1, $2)\nparams: [removed]');
    expect(scrubText('Key (email)=(a@example.tn) already exists.')).toBe(
      'Key [removed] already exists.',
    );
  });

  it('removes invitation tokens, booking references and query strings', () => {
    expect(scrubText('GET https://doulisha.tn/fr/invite/s3cret?name=Ali')).toBe(
      'GET https://doulisha.tn/fr/invite/[removed]',
    );
    expect(scrubText('/ar/tickets/DLS-ABC123')).toBe('/ar/tickets/[removed]');
    expect(scrubText('/fr/explore?q=ali#top')).toBe('/fr/explore');
    expect(scrubText('order DLS-ABC123, call +21655123456 or a.b@example.tn')).toBe(
      'order DLS-[removed], call [phone] or [e-mail]',
    );
  });

  it('keeps the error and drops the visitor', () => {
    const stacktrace = { frames: [{ filename: 'node_modules/next@16.3.6/server.js' }] };
    const report = scrubReport({
      exception: { values: [{ type: 'Error', value: 'for a@example.tn', stacktrace }] },
      contexts: { nextjs: { request_path: '/fr/invite/s3cret' } },
      user: { ip_address: '1.2.3.4' },
      breadcrumbs: [{ message: 'typed a name' }],
      request: {
        url: 'https://doulisha.tn/fr/tickets/DLS-ABC123?booked=1',
        method: 'GET',
        headers: { cookie: 'session=1' },
      },
    });
    expect(report).toEqual({
      exception: { values: [{ type: 'Error', value: 'for [e-mail]', stacktrace }] },
      contexts: { nextjs: { request_path: '/fr/invite/[removed]' } },
      request: { url: 'https://doulisha.tn/fr/tickets/[removed]', method: 'GET' },
    });
  });
});
