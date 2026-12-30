import type { Locale } from '@doulisha/i18n';

import { redirect } from '@/i18n/navigation';
import { getSession } from '@/server/auth';

/** Members only; the others sign in and come back to `path`, with what it carried. */
export async function requireMember(locale: Locale, path: string) {
  const session = await getSession();
  if (!session || session.user.isAnonymous) {
    redirect({ href: `/sign-in?next=${encodeURIComponent(path)}`, locale });
  }
}
