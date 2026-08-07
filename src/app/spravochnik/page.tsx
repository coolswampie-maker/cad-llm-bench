import Link from 'next/link';
import type { Metadata } from 'next';
import { Container, Section } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand, PageHero } from '@/components/blocks';
import { pageMeta } from '@/lib/seo';
import { sortedArticles } from '~/content/articles';

export const metadata: Metadata = pageMeta({
  title: 'Справочник по баббитам — технические материалы | ООО «Доктор Баббит»',
  description:
    'Справочник по баббитам: подбор марки, отличия Б83 и Б16, причины несоответствия химического анализа, ' +
    'хранение и приёмка материала на предприятии.',
  path: '/spravochnik/',
});

const dateFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

export default function ArticlesPage() {
  const list = sortedArticles();

  return (
    <>
      <Breadcrumbs items={[{ name: 'Справочник', href: '/spravochnik/' }]} />

      <PageHero
        eyebrow="Материалы"
        title="Справочник по баббитам"
        lead="Разборы вопросов, которые чаще всего возникают у отделов снабжения и технических специалистов при работе с антифрикционными сплавами."
      />

      <Section tone="light">
        <Container>
          <div className="grid gap-px">
            {list.map((a) => (
              <Link
                key={a.slug}
                href={`/spravochnik/${a.slug}/`}
                className="group grid gap-4 bg-white p-6 outline outline-1 outline-steel-200 transition-colors hover:outline-ink-700 sm:grid-cols-[minmax(0,1fr)_180px] sm:p-7"
              >
                <div>
                  <h2 className="text-lg font-semibold text-ink-900 sm:text-xl">{a.title}</h2>
                  <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-steel-500">{a.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-bronze-700">
                    Читать
                    <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </div>
                <div className="text-[13px] text-steel-400 sm:text-right">
                  <time dateTime={a.date}>{dateFmt.format(new Date(a.date))}</time>
                  {a.readingTime && <div className="mt-1">{a.readingTime} мин чтения</div>}
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      <CtaBand
        title="Не нашли ответ на свой вопрос?"
        text="Опишите задачу — ответим по существу. Если вопрос типовой, добавим разбор в справочник."
        primary={{ href: '/zayavka/', label: 'Заказать звонок' }}
        secondary={{ href: '/babbity/', label: 'Раздел «Баббиты»' }}
      />
    </>
  );
}
