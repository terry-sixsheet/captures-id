import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { LangProvider } from '@/lib/i18n';
import { DemoProvider } from '@/lib/demo';

export const metadata: Metadata = {
  title: 'CAPTURES ID',
  description: 'CAPTURES ID — the ERM platform for events. Local clickable app (sample data, no database yet).',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai+Looped:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <LangProvider>
          <DemoProvider>{children}</DemoProvider>
        </LangProvider>
      </body>
    </html>
  );
}
