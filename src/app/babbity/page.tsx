import Link from 'next/link';
import type { Metadata } from 'next';
import { Badge, Button, Container, Section, SectionHead } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand, FactList, FaqList, PageHero } from '@/components/blocks';
import { Photo } from '@/components/Photo';
import { JsonLd } from '@/components/JsonLd';
import { photoSlots } from '@/lib/photos';
import { faqJsonLd, pageMeta } from '@/lib/seo';
import { babbits } from '~/content/catalog';
import { babbitFaq } from '~/content/faq';

export const metadata: Metadata = pageMeta({
  title: 'Баббиты — поставка, подбор марки, переплавка | ООО «Доктор Баббит»',
  description:
    'Баббиты Б83, Б88, Б83С, Б16, БН, БС6, БКА, БК2 по ГОСТ 1320-74 и ГОСТ 1209-90. ' +
    'Поставка предприятиям, помощь с подбором марки, переплавка некондиционного материала, контроль качества.',
  path: '/babbity/',
});

export default function BabbitPage() {
  const marks = babbits();

  return (
    <>
      <Breadcrumbs items={[{ name: 'Баббиты', href: '/babbity/' }]} />

      <PageHero
        eyebrow="Основная специализация"
        title="Баббиты"
        lead={
          <>
            Баббит — антифрикционный сплав для заливки вкладышей подшипников скольжения.
            Его задача — принимать на себя износ узла трения: мягкая основа сплава прирабатывается
            к валу, удерживает смазку и защищает более дорогую деталь. От правильного выбора марки
            напрямую зависит ресурс подшипника.
          </>
        }
      />

      {/* ─── Марки ─── */}
      <Section tone="light">
        <Container>
          <SectionHead
            eyebrow="Номенклатура"
            title="Марки баббитов"
            lead="Оловянные и свинцовые баббиты по ГОСТ 1320-74, кальциевые — по ГОСТ 1209-90. Поставка в чушке, объём согласовывается отдельно."
          />

          <div className="mt-10 grid gap-px sm:grid-cols-2 lg:grid-cols-3">
            {marks.map((p) => (
              <Link
                key={p.slug}
                href={`/katalog/${p.category}/${p.slug}/`}
                className="group flex flex-col bg-white p-6 outline outline-1 outline-steel-200 transition-colors hover:outline-ink-700"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-2xl font-semibold text-ink-900">{p.mark ?? p.title}</span>
                  {p.stock === 'in-stock' && <Badge tone="stock">В наличии</Badge>}
                </div>
                <p className="mt-1.5 font-mono text-[12px] text-steel-500">{p.gost}</p>
                <p className="mt-3.5 flex-1 text-sm leading-relaxed text-steel-500">{p.summary}</p>

                <dl className="mt-5 grid gap-1.5 border-t border-steel-100 pt-4 text-[13px]">
                  {p.specs?.[0] && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-steel-400">Тип</dt>
                      <dd className="text-right text-ink-800">{p.specs[0].value}</dd>
                    </div>
                  )}
                  {p.forms && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-steel-400">Форма поставки</dt>
                      <dd className="text-right text-ink-800">{p.forms[0]}</dd>
                    </div>
                  )}
                </dl>

                <span className="mt-4 text-sm font-medium text-bronze-700">Состав и применение →</span>
              </Link>
            ))}
          </div>

          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-steel-500">
            Химические составы на страницах марок приведены справочно по требованиям стандартов.
            Фактический состав партии подтверждается паспортом качества.
          </p>
        </Container>
      </Section>

      {/* ─── Подбор марки ─── */}
      <Section tone="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <SectionHead
                eyebrow="Техническая поддержка"
                title="Помощь с подбором марки"
                lead="Если марка не указана в документации или требуется обоснованная замена — направьте параметры узла, предложим варианты и укажем ограничения по каждому."
              />
              <div className="mt-7">
                <h3 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-steel-500">
                  Что указать в запросе
                </h3>
                <div className="mt-4">
                  <FactList
                    items={[
                      'Марку по конструкторской документации, если она известна',
                      'Тип и назначение оборудования',
                      'Диаметр вала, ширину вкладыша, частоту вращения',
                      'Удельную нагрузку и её характер: спокойная или знакопеременная',
                      'Рабочую температуру узла и тип смазки',
                      'Наблюдаемую проблему, если узел уже эксплуатировался',
                    ]}
                  />
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/zayavka/" variant="primary">
                  Обсудить подбор марки
                </Button>
                <Button href="/spravochnik/kak-podobrat-marku-babbita/" variant="secondary">
                  Как подбирается марка
                </Button>
              </div>
            </div>

            <div className="grid gap-px">
              <Photo slot={photoSlots.babbitSet} />
              <Photo slot={photoSlots.babbitCrucible} />
              <div className="bg-white p-6 outline outline-1 outline-steel-200">
                <h3 className="text-lg font-semibold text-ink-900">Переплавка баббита</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-steel-500">
                  Работаем с материалом, состав которого отличается от требуемого. По результатам
                  анализа определяем, достижим ли требуемый результат, и предлагаем технологию
                  корректировки состава.
                </p>
                <Link
                  href="/pereplavka-babbita/"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-bronze-700"
                >
                  Подробнее об услуге →
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── Контроль качества ─── */}
      <Section tone="light">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
            <div>
              <SectionHead
                eyebrow="Качество"
                title="Контроль качества"
                lead="Пишем только о том, что подтверждается документально. Состав пакета документов согласовывается при поставке."
              />
              <div className="mt-8">
                <Photo slot={photoSlots.babbitSample} />
              </div>
            </div>
            <div className="grid gap-5">
              {[
                {
                  t: 'Паспорт качества на партию',
                  d: 'Оформляется на конкретную партию и передаётся с отгрузкой. Содержит фактический химический состав материала.',
                },
                {
                  t: 'Химический анализ',
                  d: 'Основной инструмент контроля при работе с некондиционным материалом: анализ выполняется до принятия решения о переработке и после неё.',
                },
                {
                  t: 'Идентификация партии',
                  d: 'Маркировка продукции и сохранение соответствия между биркой, паспортом и отгрузочными документами.',
                },
                {
                  t: 'Входной контроль у заказчика',
                  d: 'Не препятствуем и не заменяем его: при расхождении результатов разбираем ситуацию по фактическим пробам.',
                },
              ].map((i) => (
                <div key={i.t} className="border-l-2 border-steel-200 pl-5">
                  <h3 className="text-[15px] font-semibold text-ink-900">{i.t}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-steel-500">{i.d}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── FAQ ─── */}
      <Section tone="muted">
        <Container>
          <SectionHead eyebrow="Вопросы" title="Частые вопросы по баббитам" />
          <div className="mt-8 max-w-3xl">
            <FaqList items={babbitFaq} />
          </div>
        </Container>
      </Section>

      <CtaBand
        title="Запросить баббит или обсудить техническую задачу"
        text="Поставка со склада и под заказ, подбор марки, оценка возможности переплавки. Ответим в рабочее время."
        primary={{ href: '/zayavka/', label: 'Оставить заявку' }}
        secondary={{ href: '/pereplavka-babbita/', label: 'Переплавка баббитов' }}
      />

      <JsonLd data={faqJsonLd(babbitFaq)} />
    </>
  );
}
