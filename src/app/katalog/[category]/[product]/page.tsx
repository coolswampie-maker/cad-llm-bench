import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Badge, Button, Container, Section } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CompositionTable, SpecTable } from '@/components/blocks';
import { CallbackForm } from '@/components/CallbackForm';
import { JsonLd } from '@/components/JsonLd';
import { Photo } from '@/components/Photo';
import { productPhotoSlot } from '@/lib/photos';
import { md } from '@/lib/md';
import { clampDescription, pageMeta, productJsonLd } from '@/lib/seo';
import { categoryBySlug, productBySlug, products, productsByCategory } from '~/content/catalog';

interface Params {
  params: Promise<{ category: string; product: string }>;
}

export function generateStaticParams() {
  return products.map((p) => ({ category: p.category, product: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { product: slug } = await params;
  const product = productBySlug(slug);
  if (!product) return {};

  return pageMeta({
    title: product.seoTitle ?? `${product.title} — купить оптом, наличие и цена | Доктор Баббит`,
    description: clampDescription(product.seoDescription ?? product.summary),
    path: `/katalog/${product.category}/${product.slug}/`,
  });
}

export default async function ProductPage({ params }: Params) {
  const { product: slug } = await params;
  const product = productBySlug(slug);
  if (!product) notFound();

  const category = categoryBySlug(product.category);
  if (!category) notFound();

  const siblings = productsByCategory(product.category)
    .filter((p) => p.slug !== product.slug)
    .slice(0, 5);

  const isBabbit = product.category === 'babbity';
  const photo = productPhotoSlot(product.slug, product.title, isBabbit);

  return (
    <>
      <Breadcrumbs
        items={[
          { name: 'Каталог', href: '/katalog/' },
          { name: category.title, href: `/katalog/${category.slug}/` },
          { name: product.title, href: `/katalog/${category.slug}/${product.slug}/` },
        ]}
      />

      <Section tone="light" className="!pb-10 !pt-10 sm:!pt-14">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
            {/* Основная колонка */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {product.gost && <Badge tone="accent">{product.gost}</Badge>}
                {product.stock === 'in-stock' && <Badge tone="stock">В наличии на складе</Badge>}
                {product.stock !== 'in-stock' && product.onOrder && <Badge tone="order">Поставка под заказ</Badge>}
              </div>

              <h1 className="mt-4 text-[1.9rem] leading-tight sm:text-4xl">{product.title}</h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-steel-500 sm:text-lg">{product.summary}</p>

              <div className="mt-7 flex flex-wrap gap-3 lg:hidden">
                <Button href="#zapros" variant="primary">
                  Узнать наличие и цену
                </Button>
                <Button href="/kontakty/" variant="secondary">
                  Контакты
                </Button>
              </div>

              {product.description && (
                <div
                  className="prose-industrial mt-9 max-w-2xl"
                  dangerouslySetInnerHTML={{ __html: md(product.description) }}
                />
              )}

              {product.composition && (
                <div className="mt-11">
                  <h2 className="text-xl font-semibold text-ink-900">Химический состав</h2>
                  <p className="mt-2 text-sm text-steel-500">Основа сплава — {product.composition.basis}</p>
                  <div className="mt-5">
                    <CompositionTable
                      rows={product.composition.rows}
                      basis={product.composition.basis}
                      source={product.composition.source}
                    />
                  </div>
                </div>
              )}

              {product.marks && product.marks.length > 0 && (
                <div className="mt-11">
                  <h2 className="text-xl font-semibold text-ink-900">Марки</h2>
                  <p className="mt-2 text-sm text-steel-500">
                    Поставляем в следующих марках. Нужной нет в списке — уточните, проверим возможность поставки.
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {product.marks.map((m) => (
                      <li
                        key={m}
                        className="border border-steel-200 bg-steel-50 px-3 py-1.5 font-mono text-[14px] text-ink-900"
                      >
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.sizes && product.sizes.length > 0 && (
                <div className="mt-11">
                  <h2 className="text-xl font-semibold text-ink-900">Сортамент</h2>
                  <div className="mt-5">
                    <SpecTable
                      rows={product.sizes}
                      caption="Типовой сортамент. Наличие конкретного типоразмера уточняется на дату обращения."
                    />
                  </div>
                </div>
              )}

              {product.specs && product.specs.length > 0 && (
                <div className="mt-11">
                  <h2 className="text-xl font-semibold text-ink-900">Основные характеристики</h2>
                  <div className="mt-5">
                    <SpecTable rows={product.specs} />
                  </div>
                </div>
              )}

              {product.applications && product.applications.length > 0 && (
                <div className="mt-11">
                  <h2 className="text-xl font-semibold text-ink-900">Область применения</h2>
                  <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                    {product.applications.map((a) => (
                      <li key={a} className="flex gap-3 text-[15px] leading-relaxed text-ink-800">
                        <span className="mt-2.5 h-px w-4 shrink-0 bg-bronze-500" aria-hidden="true" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-11 grid gap-8 sm:grid-cols-2">
                {product.forms && product.forms.length > 0 && (
                  <div>
                    <h2 className="text-lg font-semibold text-ink-900">Формы поставки</h2>
                    <ul className="mt-4 grid gap-2 text-[15px] text-ink-800">
                      {product.forms.map((f) => (
                        <li key={f} className="border-b border-steel-100 pb-2 last:border-0">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h2 className="text-lg font-semibold text-ink-900">Объёмы и наличие</h2>
                  <ul className="mt-4 grid gap-2 text-[15px] text-ink-800">
                    {product.volumes && <li className="border-b border-steel-100 pb-2">{product.volumes}</li>}
                    <li className="border-b border-steel-100 pb-2">
                      {product.stock === 'in-stock'
                        ? 'Позиция поддерживается на складе — остаток уточняется на дату запроса'
                        : 'Поставка под заказ, срок сообщается при подтверждении'}
                    </li>
                    {product.onOrder && <li className="pb-2">Возможна поставка нестандартных объёмов по согласованию</li>}
                  </ul>
                </div>
              </div>

              {product.documents && product.documents.length > 0 && (
                <div className="mt-11">
                  <h2 className="text-lg font-semibold text-ink-900">Документы на продукцию</h2>
                  <ul className="mt-4 grid gap-2 text-[15px] text-ink-800">
                    {product.documents.map((d) => (
                      <li key={d} className="flex gap-3">
                        <span className="mt-2.5 h-px w-4 shrink-0 bg-steel-300" aria-hidden="true" />
                        {d}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm text-steel-500">
                    Полный перечень —{' '}
                    <Link href="/dokumenty/" className="text-bronze-700 underline underline-offset-2">
                      в разделе «Документы»
                    </Link>
                    .
                  </p>
                </div>
              )}

              {isBabbit && (
                <div className="mt-11 border-l-2 border-bronze-500 bg-steel-50 p-5 sm:p-6">
                  <h2 className="text-lg font-semibold text-ink-900">Материал не соответствует требованиям?</h2>
                  <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-ink-800">
                    Если у вас есть баббит {product.mark ?? product.title}, химический состав которого отличается от
                    требуемого, — оценим возможность переплавки с корректировкой состава. Возможность
                    определяется после анализа исходного материала.
                  </p>
                  <Link
                    href="/pereplavka-babbita/"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-bronze-700"
                  >
                    Переплавка баббитов →
                  </Link>
                </div>
              )}
            </div>

            {/* Боковая колонка: фото + форма запроса */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <Photo slot={photo} alt={`${product.title} — продукция компании`} />

              <div id="zapros" className="mt-6 scroll-mt-28">
                <CallbackForm
                  compact
                  title="Узнать наличие и цену"
                  note={`Позвоните или оставьте заявку — уточним наличие и условия поставки: ${product.mark ?? product.title.toLowerCase()}.`}
                  context={`${product.title}${product.gost ? ` (${product.gost})` : ''}`}
                />
              </div>

              {siblings.length > 0 && (
                <nav aria-label="Другие позиции категории" className="mt-6 border border-steel-200 bg-white p-5 sm:p-6">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-steel-500">
                    Другие позиции: {category.title.toLowerCase()}
                  </h2>
                  <ul className="mt-4 grid gap-2.5">
                    {siblings.map((s) => (
                      <li key={s.slug}>
                        <Link
                          href={`/katalog/${s.category}/${s.slug}/`}
                          className="flex items-baseline justify-between gap-3 text-[15px] transition-colors hover:text-bronze-700"
                        >
                          <span>{s.title}</span>
                          {s.mark && <span className="shrink-0 font-mono text-[12px] text-steel-400">{s.mark}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/katalog/${category.slug}/`}
                    className="mt-4 inline-block text-sm font-medium text-bronze-700"
                  >
                    Вся категория →
                  </Link>
                </nav>
              )}
            </aside>
          </div>
        </Container>
      </Section>

      <JsonLd
        data={productJsonLd({
          name: product.title,
          description: product.summary,
          path: `/katalog/${product.category}/${product.slug}/`,
          gost: product.gost,
          inStock: product.stock === 'in-stock',
        })}
      />
    </>
  );
}
