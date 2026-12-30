'use client';

import { ThemeProvider } from 'next-themes';
import { Direction } from 'radix-ui';
import type { ReactNode } from 'react';

import { Toaster } from '@/components/ui/sonner';
import { TRPCReactProvider } from '@/trpc/client';

/**
 * Client-side providers: light/dark theme, reading direction, tRPC + TanStack
 * Query, toasts. Radix does not read `dir` from the page: without being told,
 * its tabs and menus are left to right in Arabic.
 */
export function Providers({ children, dir }: { children: ReactNode; dir: 'ltr' | 'rtl' }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <TRPCReactProvider>
        <Direction.DirectionProvider dir={dir}>{children}</Direction.DirectionProvider>
        <Toaster position={dir === 'rtl' ? 'bottom-left' : 'bottom-right'} dir={dir} />
      </TRPCReactProvider>
    </ThemeProvider>
  );
}
