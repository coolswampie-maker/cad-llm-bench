import Link from 'next/link';
import type { Metadata } from 'next';
import { Container, Section } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand, PageHero, ProductCard } from '@/components/blocks';
import { pageMeta } from '@/lib/seo';
import { formsByCategory, marksByCategory, productsByCategory, sortedCategories } from '~/content/catalog';

export const metadata: Metadata = pageMeta({
  title: 'Каталог цветных металлов и сплавов | ООО «Доктор Баббит»',
  description:
    'Каталог продукции: баббиты, бронза, латунь, медь, алюминий, олово, свинец. ' +
    'Характеристики, ГОСТы, формы поставки. Оптовые поставки предприятиям, наличие и цена по телефону.',
  path: '/katalog/',
});

export default function CatalogPage() {
  const categories = sortedCategories();

  return (
    <>
      <Breadcrumbs items={[{ name: 'Каталог', href: '/katalog/' }]} />

      <PageHero
        eyebrow="Продукция"
        title="Каталог цветных металлов и сплавов"
        lead={
          <>
            Каталог информационный: продажа через сайт не ведётся. Наличие и стоимость
            уточняются по телефону под конкретный объём и сроки. Номенклатура расширяется —
            если нужной марки нет в списке, позвоните.
          </>
        }
      />

      {categories.map((category, index) => {
        const items = productsByCategory(category.slug);
        // В плитке показываем сначала виды проката: по ним чаще ищут
        const preview = [...formsByCategory(category.slug), ...marksByCategory(category.slug)].slice(0, 6);
        return (
          <Section key={category.slug} tone={index % 2 === 0 ? 'light' : 'muted'}>
            <Container>
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-steel-200 pb-5">
                <div>
                  <h2 className="text-xl font-semibold text-ink-900 sm:text-2xl">
                    <Link href={`/katalog/${category.slug}/`} className="transition-colors hover:text-bronze-700">
                      {category.title}
                    </Link>
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-steel-500">{category.short}</p>
                </div>
                <Link
                  href={`/katalog/${category.slug}/`}
                  className="text-sm font-medium text-bronze-700 transition-colors hover:text-bronze-600"
                >
                  Все позиции ({items.length}) →
                </Link>
              </div>

              <div className="mt-6 grid gap-px sm:grid-cols-2 lg:grid-cols-3">
                {preview.map((p) => (
                  <ProductCard key={p.slug} product={p} />
                ))}
              </div>
            </Container>
          </Section>
        );
      })}

      <CtaBand
        title="Нужной марки нет в каталоге?"
        text="Поставляем редкие марки и нестандартную номенклатуру под заказ. Позвоните или оставьте номер — проверим возможность поставки и сроки."
        primary={{ href: '/zayavka/', label: 'Оставить заявку' }}
        secondary={{ href: '/kontakty/', label: 'Контакты' }}
      />
    </>
  );
}
