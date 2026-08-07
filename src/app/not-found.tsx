import Link from 'next/link';
import { Button, Container, Section } from '@/components/ui';
import { sortedCategories } from '~/content/catalog';

export const metadata = {
  title: 'Страница не найдена | ООО «Доктор Баббит»',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Section tone="light" className="!py-20 sm:!py-28">
      <Container>
        <div className="max-w-2xl">
          <p className="font-mono text-sm font-semibold text-bronze-600">404</p>
          <h1 className="mt-3 text-3xl sm:text-4xl">Страница не найдена</h1>
          <p className="mt-4 text-base leading-relaxed text-steel-500 sm:text-lg">
            Возможно, страница была перемещена или адрес указан с ошибкой.
            Воспользуйтесь каталогом или направьте запрос — подскажем по нужной позиции.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/katalog/" variant="primary">
              Перейти в каталог
            </Button>
            <Button href="/zayavka/" variant="secondary">
              Отправить запрос
            </Button>
          </div>

          <nav aria-label="Категории каталога" className="mt-12 border-t border-steel-200 pt-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-steel-500">Категории</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {sortedCategories().map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/katalog/${c.slug}/`}
                    className="text-[15px] transition-colors hover:text-bronze-700"
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
    </Section>
  );
}
