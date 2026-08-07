import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Container, Section } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand, PageHero, ProductCard } from '@/components/blocks';
import { clampDescription, pageMeta } from '@/lib/seo';
import { categories, categoryBySlug, productsByCategory } from '~/content/catalog';

interface Params {
  params: Promise<{ category: string }>;
}

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category: slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) return {};

  return pageMeta({
    title: category.seoTitle ?? `${category.title} — поставка оптом | ООО «Доктор Баббит»`,
    description: clampDescription(category.seoDescription ?? category.short),
    path: `/katalog/${category.slug}/`,
  });
}

export default async function CategoryPage({ params }: Params) {
  const { category: slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) notFound();

  const items = productsByCategory(category.slug);
  const isBabbit = category.slug === 'babbity';

  return (
    <>
      <Breadcrumbs
        items={[
          { name: 'Каталог', href: '/katalog/' },
          { name: category.title, href: `/katalog/${category.slug}/` },
        ]}
      />

      <PageHero eyebrow="Каталог" title={category.h1 ?? category.title} lead={category.intro} />

      <Section tone="light">
        <Container>
          <div className="grid gap-px sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>

          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-steel-500">
            Наличие и сроки поставки уточняются на дату запроса. Стоимость сообщается
            в коммерческом предложении с учётом объёма, формы поставки и условий отгрузки.
          </p>
        </Container>
      </Section>

      {isBabbit && (
        <Section tone="muted">
          <Container>
            <div className="max-w-3xl">
              <h2 className="text-xl font-semibold text-ink-900 sm:text-2xl">Подбор марки и работа с некондицией</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-800">
                Если марка неизвестна или требуется обоснованная замена — направьте параметры узла,
                подберём подходящие варианты. Если имеющийся баббит не проходит по химическому составу,
                оценим возможность переплавки с корректировкой состава.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="/babbity/"
                  className="inline-flex items-center rounded-[2px] border border-steel-300 bg-white px-5 py-2.5 text-sm font-medium transition-colors hover:border-ink-700"
                >
                  Раздел «Баббиты»
                </a>
                <a
                  href="/pereplavka-babbita/"
                  className="inline-flex items-center rounded-[2px] border border-bronze-600 bg-bronze-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-bronze-700"
                >
                  Переплавка баббитов
                </a>
              </div>
            </div>
          </Container>
        </Section>
      )}

      <CtaBand
        title={`Запросить коммерческое предложение: ${category.title.toLowerCase()}`}
        text="Укажите марку, объём и требуемые сроки — подготовим предложение. К запросу можно приложить спецификацию."
        primary={{ href: '/zayavka/', label: 'Получить предложение' }}
      />
    </>
  );
}
