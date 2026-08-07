import Link from 'next/link';
import { Container } from './ui';
import { JsonLd } from './JsonLd';
import { breadcrumbJsonLd } from '@/lib/seo';

export interface Crumb {
  name: string;
  href: string;
}

/** Хлебные крошки + микроразметка BreadcrumbList. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const full: Crumb[] = [{ name: 'Главная', href: '/' }, ...items];

  return (
    <div className="border-b border-steel-100 bg-steel-50">
      <Container>
        <nav aria-label="Хлебные крошки" className="overflow-x-auto py-3">
          <ol className="flex items-center gap-2 whitespace-nowrap text-[13px] text-steel-500">
            {full.map((c, i) => {
              const last = i === full.length - 1;
              return (
                <li key={c.href} className="flex items-center gap-2">
                  {last ? (
                    <span className="text-ink-800" aria-current="page">
                      {c.name}
                    </span>
                  ) : (
                    <>
                      <Link href={c.href} className="transition-colors hover:text-bronze-700">
                        {c.name}
                      </Link>
                      <span aria-hidden="true" className="text-steel-300">
                        /
                      </span>
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </Container>
      <JsonLd data={breadcrumbJsonLd(full)} />
    </div>
  );
}
