/** Host of the Docker database (docker-compose.yml): it only ever holds test data. */
const LOCAL_HOSTS = ['db.localtest.me', 'localhost', '127.0.0.1'];

/** Addresses the demo data and the automated tests use; anyone else is a real person. */
const DEMO_DOMAINS = [
  'doulisha.tn',
  'kroumirie-trekkers.tn',
  'tunislive.tn',
  'atelier-fekhar.tn',
  'tunistech.org',
  'sahara-nomads.tn',
  'example.tn',
];

export function isDemoEmail(email: string): boolean {
  const domain = email.split('@').at(-1)!.toLowerCase();
  return domain.endsWith('.invalid') || DEMO_DOMAINS.includes(domain);
}

function isLocal(url: string): boolean {
  return URL.canParse(url) && LOCAL_HOSTS.includes(new URL(url).hostname);
}

/**
 * Why the demo data must not be written to this database, or null when it may
 * (F-02). The seed wipes everything first, so production is refused whatever
 * the options, and so is a hosted database that does not say which branch it is.
 */
export function seedRefusal(target: {
  url: string;
  branch: string | undefined;
  vercelEnv: string | undefined;
}): string | null {
  if (target.branch === 'production' || target.vercelEnv === 'production') {
    return 'Demo data is never written to production.';
  }
  if (!target.branch && !isLocal(target.url)) {
    return 'NEON_BRANCH is not set, so this could be production. Set it to the name of the branch in DATABASE_URL.';
  }
  return null;
}

/** Real accounts found on a hosted branch stop the seed, unless `--force` is given. */
export function realAccountsRefusal(url: string, emails: string[], force: boolean): string | null {
  if (force || isLocal(url)) return null;
  const real = emails.filter((email) => !isDemoEmail(email)).length;
  if (real === 0) return null;
  return `This database holds ${real} account(s) that are not demo data, and the seed would erase them. Check that it is not production, then pass --force.`;
}
