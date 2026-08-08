import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Container, Section } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand } from '@/components/blocks';
import { JsonLd } from '@/components/JsonLd';
import { md } from '@/lib/md';
import { articleJsonLd, clampDescription, pageMeta } from '@/lib/seo';
import { articleBySlug, articles, sortedArticles } from '~/content/articles';
import { productBySlug } from '~/content/catalog';

interface Params {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const article = articleBySlug(slug);
  if (!article) return {};

  return pageMeta({
    title: article.seoTitle ?? `${article.title} | ООО «Доктор Баббит»`,
    description: clampDescription(article.seoDescription ?? article.excerpt),
    path: `/spravochnik/${article.slug}/`,
  });
}

const dateFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const article = articleBySlug(slug);
  if (!article) notFound();

  const related = (article.relatedProducts ?? []).map(productBySlug).filter((p) => p !== undefined);
  const others = sortedArticles()
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);

  return (
    <>
      <Breadcrumbs
        items={[
          { name: 'Справочник', href: '/spravochnik/' },
          { name: article.title, href: `/spravochnik/${article.slug}/` },
        ]}
      />

      <Section tone="light" className="!pt-10 sm:!pt-14">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
            <article className="min-w-0 max-w-2xl">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-steel-400">
                <time dateTime={article.date}>{dateFmt.format(new Date(article.date))}</time>
                {article.readingTime && <span>{article.readingTime} мин чтения</span>}
              </div>

              <h1 className="mt-4 text-[1.9rem] leading-tight sm:text-[2.4rem]">{article.title}</h1>
              <p className="mt-5 text-lg leading-relaxed text-steel-500">{article.excerpt}</p>

              <div
                className="prose-industrial mt-10"
                dangerouslySetInnerHTML={{ __html: md(article.body) }}
              />

              <div className="mt-12 border-t border-steel-200 pt-6">
                <p className="text-[15px] leading-relaxed text-steel-500">
                  Материал носит справочный характер. Решение по конкретному узлу принимается
                  с учётом конструкторской документации и фактических условий эксплуатации.
                </p>
              </div>
            </article>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              {related.length > 0 && (
                <nav aria-label="Упомянутые марки" className="border border-steel-200 bg-white p-5">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-steel-500">
                    Марки из статьи
                  </h2>
                  <ul className="mt-4 grid gap-2.5">
                    {related.map((p) => (
                      <li key={p.slug}>
                        <Link
                          href={`/katalog/${p.category}/${p.slug}/`}
                          className="flex items-baseline justify-between gap-3 text-[15px] transition-colors hover:text-bronze-700"
                        >
                          <span>{p.title}</span>
                          <span className="shrink-0 font-mono text-[12px] text-steel-400">{p.mark ?? ""}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}

              <div className="mt-6 border border-steel-200 bg-steel-50 p-5">
                <h2 className="text-[15px] font-semibold text-ink-900">Нужна консультация?</h2>
                <p className="mt-2 text-sm leading-relaxed text-steel-500">
                  Опишите узел и условия работы — предложим марку и укажем ограничения.
                </p>
                <Link
                  href="/zayavka/"
                  className="mt-4 inline-flex items-center rounded-[2px] bg-bronze-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-bronze-700"
                >
                  Задать вопрос
                </Link>
              </div>

              {others.length > 0 && (
                <nav aria-label="Другие материалы" className="mt-6 border border-steel-200 bg-white p-5">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-steel-500">
                    Другие материалы
                  </h2>
                  <ul className="mt-4 grid gap-3">
                    {others.map((a) => (
                      <li key={a.slug}>
                        <Link
                          href={`/spravochnik/${a.slug}/`}
                          className="text-[15px] leading-snug transition-colors hover:text-bronze-700"
                        >
                          {a.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </aside>
          </div>
        </Container>
      </Section>

      <CtaBand
        title="Запросить материал или консультацию"
        text="Поставка баббитов и цветных металлов, подбор марки, оценка возможности переплавки."
        primary={{ href: '/zayavka/', label: 'Оставить заявку' }}
        secondary={{ href: '/spravochnik/', label: 'Все материалы' }}
      />

      <JsonLd data={articleJsonLd(article)} />
    </>
  );
}
