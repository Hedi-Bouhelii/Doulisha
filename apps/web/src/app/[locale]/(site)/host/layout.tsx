import type { Metadata } from 'next';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Private events a member hosts (INV-01). Each page calls `requireMember`; guests answer through /invite. */
export default function HostLayout({ children }: LayoutProps<'/[locale]/host'>) {
  return <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">{children}</div>;
}
