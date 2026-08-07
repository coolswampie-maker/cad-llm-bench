import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { JsonLd } from '@/components/JsonLd';
import { organizationJsonLd } from '@/lib/seo';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Поставка цветных металлов и баббитов для промышленных предприятий | ООО «Доктор Баббит»',
    template: `%s`,
  },
  description:
    'Оптовые поставки цветных металлов и сплавов промышленным предприятиям. Специализация — баббиты: ' +
    'поставка марок по ГОСТ, подбор, переплавка и корректировка химического состава.',
  applicationName: SITE_NAME,
  formatDetection: { telephone: true, address: false, email: true },
  openGraph: { siteName: SITE_NAME, locale: 'ru_RU', type: 'website' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0e1316',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-white"
        >
          Перейти к содержимому
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <JsonLd data={organizationJsonLd()} />
      </body>
    </html>
  );
}
