import Link from 'next/link';
import type { Metadata } from 'next';
import { Container, EditorNote, Section, SectionHead } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand, FactList, PageHero, SpecTable } from '@/components/blocks';
import { Photo } from '@/components/Photo';
import { photoSlots } from '@/lib/photos';
import { pageMeta } from '@/lib/seo';
import { company, companyFacts, isFilled } from '~/content/company';

export const metadata: Metadata = pageMeta({
  title: 'О компании — ООО «Доктор Баббит», поставки цветных металлов',
  description:
    'ООО «Доктор Баббит» — оптовые поставки цветных металлов и сплавов предприятиям промышленности. ' +
    'Специализация на баббитах, собственный склад, работа по договорам поставки и техническим требованиям заказчика.',
  path: '/o-kompanii/',
});

export default function AboutPage() {
  const facts = companyFacts.filter((f) => isFilled(f.value));

  return (
    <>
      <Breadcrumbs items={[{ name: 'О компании', href: '/o-kompanii/' }]} />

      <PageHero
        eyebrow="Компания"
        title="ООО «Доктор Баббит»"
        lead="Оптовые поставки цветных металлов и сплавов предприятиям промышленности."
      />

      <Section tone="light">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
            <div className="max-w-2xl">
              <div className="space-y-4 text-[15px] leading-relaxed text-ink-800 sm:text-base">
                <p>
                  Компания поставляет цветные металлы и сплавы предприятиям промышленности:
                  баббиты, бронзу, латунь, медь, алюминий и сопутствующую номенклатуру.
                  Продажи ведутся оптом, по договорам поставки, с отгрузкой по спецификации.
                </p>
                <p>
                  Отдельное направление — баббиты. Помимо поставки готового материала компания
                  работает с баббитом, состав которого не соответствует требуемому: оценивает
                  исходный материал по результатам химического анализа и, при технологической
                  возможности, выполняет переплавку с корректировкой состава.
                </p>
                <p>
                  Такая работа требует не торговой, а технической компетенции: расчёта шихты,
                  понимания поведения легирующих элементов при плавке и корректной постановки
                  контроля. Именно она отличает специализированного поставщика от посредника.
                </p>
              </div>

              <h2 className="mt-11 text-xl font-semibold text-ink-900">Направления работы</h2>
              <div className="mt-5">
                <FactList
                  items={[
                    'Поставка баббитов различных марок для промышленных и ремонтных предприятий',
                    'Поставка цветных металлов и сплавов: бронза, латунь, медь, алюминий',
                    'Подбор марки материала по условиям работы узла',
                    'Оценка некондиционного баббита и переплавка с корректировкой состава',
                    'Поставка редких марок и нестандартной номенклатуры под заказ',
                    'Поставка по техническим требованиям заказчика',
                  ]}
                />
              </div>

              <h2 className="mt-11 text-xl font-semibold text-ink-900">Как строится работа</h2>
              <div className="mt-5">
                <FactList
                  items={[
                    'Запрос с указанием марки, объёма и требуемых сроков',
                    'Коммерческое предложение с условиями поставки и отгрузки',
                    'Договор поставки, спецификация на партию',
                    'Отгрузка со склада или под заказ, документы на продукцию',
                  ]}
                />
              </div>

              <p className="mt-8 text-[15px] leading-relaxed text-steel-500">
                Реквизиты и регистрационные документы —{' '}
                <Link href="/dokumenty/" className="text-bronze-700 underline underline-offset-2">
                  в разделе «Документы»
                </Link>
                . Информация о складской инфраструктуре —{' '}
                <Link href="/sklad/" className="text-bronze-700 underline underline-offset-2">
                  на странице «Склад»
                </Link>
                .
              </p>
            </div>

            <div>
              <Photo slot={photoSlots.rolledMetal} />

              <div className="mt-6 border border-steel-200 p-6">
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-steel-500">
                  Сведения о компании
                </h2>
                {facts.length > 0 ? (
                  <div className="mt-4">
                    <SpecTable rows={facts} />
                  </div>
                ) : (
                  <EditorNote>
                    Данные о компании публикуются после подтверждения. Заполните массив
                    <code className="mx-1 font-mono text-[12px]">companyFacts</code>
                    в файле <code className="font-mono text-[12px]">content/company.ts</code> —
                    таблица появится автоматически.
                  </EditorNote>
                )}

                <h3 className="mt-8 text-[13px] font-semibold uppercase tracking-[0.12em] text-steel-500">
                  Полное наименование
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-800">{company.legalName}</p>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── Заказчики ─── */}
      <Section tone="muted">
        <Container>
          <SectionHead
            eyebrow="Отрасли"
            title="Кому поставляем"
            lead="Работаем с отделами снабжения, закупочными подразделениями и техническими службами предприятий."
          />
          <div className="mt-9 grid gap-px sm:grid-cols-2 lg:grid-cols-3">
            {[
              { t: 'Энергетика', d: 'Подшипники турбоагрегатов, генераторов, вспомогательного оборудования' },
              { t: 'Машиностроение', d: 'Узлы трения станочного и технологического оборудования' },
              { t: 'Металлургия', d: 'Подшипники прокатного оборудования, работа с нагруженными узлами' },
              { t: 'Нефтегазовый комплекс', d: 'Насосно-компрессорное оборудование, ремонтные работы' },
              { t: 'Ремонтные предприятия', d: 'Перезаливка вкладышей, изготовление подшипников скольжения' },
              { t: 'Транспорт и подвижной состав', d: 'Кальциевые и свинцовые баббиты, ремонтная номенклатура' },
            ].map((i) => (
              <div key={i.t} className="bg-white p-6 outline outline-1 outline-steel-200">
                <h3 className="text-[15px] font-semibold text-ink-900">{i.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-steel-500">{i.d}</p>
              </div>
            ))}
          </div>
          <EditorNote>
            Перечень предприятий-заказчиков и их логотипы размещаются только при наличии
            письменного разрешения от соответствующих организаций.
          </EditorNote>
        </Container>
      </Section>

      <CtaBand
        title="Обсудить поставку"
        text="Направьте перечень позиций и объёмы — подготовим коммерческое предложение и условия отгрузки."
        primary={{ href: '/zayavka/', label: 'Отправить запрос' }}
        secondary={{ href: '/dokumenty/', label: 'Документы и реквизиты' }}
      />
    </>
  );
}
