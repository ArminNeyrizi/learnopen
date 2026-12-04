import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RootProvider } from 'fumadocs-ui/provider/next';
import '@fontsource-variable/vazirmatn/index.css';
import './docs.css';

export const metadata: Metadata = {
  title: { default: 'Unipedia Docs', template: '%s | Unipedia Docs' },
  description: 'مستندات محصول، دانش، جامعه و مهندسی یونی‌پدیا',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body dir="rtl" className="flex min-h-screen flex-col">
        <RootProvider dir="rtl" theme={{ defaultTheme: 'dark', enableSystem: false }}>{children}</RootProvider>
      </body>
    </html>
  );
}
