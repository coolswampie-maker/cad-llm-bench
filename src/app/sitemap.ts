import type { MetadataRoute } from 'next';
import { absUrl } from '@/lib/site';
import { categories, products } from '~/content/catalog';
import { articles } from '~/content/articles';

export const dynamic = 'force-static';

/** Автоматическая XML-карта сайта (п. 22 ТЗ) — генерируется при сборке. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPages: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
    { path: '/', priority: 1.0, freq: 'weekly' },
    { path: '/babbity/', priority: 0.95, freq: 'weekly' },
    { path: '/pereplavka-babbita/', priority: 0.95, freq: 'monthly' },
    { path: '/katalog/', priority: 0.9, freq: 'weekly' },
    { path: '/sklad/', priority: 0.7, freq: 'monthly' },
    { path: '/o-kompanii/', priority: 0.7, freq: 'monthly' },
    { path: '/dokumenty/', priority: 0.6, freq: 'monthly' },
    { path: '/kontakty/', priority: 0.8, freq: 'monthly' },
    { path: '/zayavka/', priority: 0.8, freq: 'monthly' },
    { path: '/spravochnik/', priority: 0.7, freq: 'weekly' },
  ];

  return [
    ...staticPages.map((p) => ({
      url: absUrl(p.path),
      lastModified: now,
      changeFrequency: p.freq,
      priority: p.priority,
    })),
    ...categories.map((c) => ({
      url: absUrl(`/katalog/${c.slug}/`),
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
    ...products.map((p) => ({
      url: absUrl(`/katalog/${p.category}/${p.slug}/`),
      lastModified: now,
      changeFrequency: 'weekly' as const,
      // Страницы марок баббитов — основные посадочные под товарные запросы
      priority: p.category === 'babbity' ? 0.9 : 0.7,
    })),
    ...articles.map((a) => ({
      url: absUrl(`/spravochnik/${a.slug}/`),
      lastModified: new Date(a.date),
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    })),
  ];
}
