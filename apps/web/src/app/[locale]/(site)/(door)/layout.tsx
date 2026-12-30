import type { Metadata } from 'next';

import { Container } from '@/components/doulisha/page';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** The door of a trip (TKT-05): for its organizer and for helpers, who are not organizers. */
export default function DoorLayout({ children }: { children: React.ReactNode }) {
  return <Container>{children}</Container>;
}
