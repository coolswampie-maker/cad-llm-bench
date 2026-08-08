import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Container, Section, SectionHead } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand, PageHero, ProductCard } from '@/components/blocks';
import { clampDescription, pageMeta } from '@/lib/seo';
import { categories, categoryBySlug, formsByCategory, marksByCategory } from '~/content/catalog';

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

  const forms = formsByCategory(category.slug);
  const marks = marksByCategory(category.slug);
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

      {/* Виды продукции — основной способ выбора: лист, круг, труба */}
      {forms.length > 0 && (
        <Section tone="light">
          <Container>
            <SectionHead
              eyebrow="Виды продукции"
              title={`${category.title}: сортамент`}
              lead="Выберите вид проката — на странице указаны марки, размеры и область применения."
            />
            <div className="mt-9 grid gap-px sm:grid-cols-2 lg:grid-cols-3">
              {forms.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* Марки — для тех, кто ищет конкретный сплав */}
      {marks.length > 0 && (
        <Section tone={forms.length > 0 ? 'muted' : 'light'}>
          <Container>
            <SectionHead
              eyebrow="Марки"
              title={category.slug === 'babbity' ? 'Марки баббитов' : 'Марки сплавов'}
              lead="Химический состав, характеристики и область применения конкретной марки."
            />
            <div className="mt-9 grid gap-px sm:grid-cols-2 lg:grid-cols-3">
              {marks.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </Container>
        </Section>
      )}

      <Section tone="light" className="!py-10">
        <Container>
          <p className="max-w-3xl text-sm leading-relaxed text-steel-500">
            Указан типовой сортамент. Наличие конкретного типоразмера и срок поставки уточняются
            на дату обращения; стоимость зависит от объёма, состояния материала и условий отгрузки.
            Позиции, которых нет в списке, поставляем под заказ.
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
        title={`Уточнить наличие: ${category.title.toLowerCase()}`}
        text="Назовите марку, объём и требуемые сроки — сообщим наличие, стоимость и срок отгрузки."
        primary={{ href: '/zayavka/', label: 'Оставить заявку' }}
      />
    </>
  );
}
