import type { MetadataRoute } from 'next';
import { absUrl, SITE_URL } from '@/lib/site';

// robots.txt формируется на этапе сборки: сайт статический
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Инструкции для редактора внутри папок с файлами — не для поиска
        disallow: ['/photos/README.md', '/photos/products/README.md', '/docs/README.md'],
      },
    ],
    sitemap: absUrl('/sitemap.xml').replace(/\/$/, ''),
    host: SITE_URL.replace(/^https?:\/\//, ''),
  };
}
