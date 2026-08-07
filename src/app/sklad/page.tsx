import type { Metadata } from 'next';
import { Container, EditorNote, Section, SectionHead } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand, FactList, PageHero, SpecTable } from '@/components/blocks';
import { Photo } from '@/components/Photo';
import { photoSlots } from '@/lib/photos';
import { pageMeta } from '@/lib/seo';
import { company, isFilled, warehouseFacts } from '~/content/company';

export const metadata: Metadata = pageMeta({
  title: 'Склад — хранение и отгрузка продукции | ООО «Доктор Баббит»',
  description:
    'Складская инфраструктура компании: хранение цветных металлов и баббитов, комплектование сборных заказов, ' +
    'упаковка и маркировка партии, отгрузка предприятиям.',
  path: '/sklad/',
});

export default function WarehousePage() {
  const facts = warehouseFacts.filter((f) => isFilled(f.value));
  const address = isFilled(company.addressWarehouse) ? company.addressWarehouse : null;

  return (
    <>
      <Breadcrumbs items={[{ name: 'Склад', href: '/sklad/' }]} />

      <PageHero
        eyebrow="Инфраструктура"
        title="Склад"
        lead="Компания работает с металлом физически: хранит номенклатуру, комплектует заказы и отгружает продукцию предприятиям."
      />

      {/* ─── Фотогалерея склада ─── */}
      <Section tone="light" className="!pt-10">
        <Container>
          <div className="grid gap-px sm:grid-cols-2">
            <Photo slot={photoSlots.warehouseBuilding} />
            <Photo slot={photoSlots.warehouseRacks} />
            <Photo slot={photoSlots.warehouseLoading} />
            <Photo slot={photoSlots.warehousePacking} />
          </div>
          <EditorNote>
            На этой странице используются только реальные фотографии компании. Положите снимки
            в <code className="mx-1 font-mono text-[12px]">public/photos/</code> с именами, указанными
            на заглушках, — они подставятся при следующей сборке.
          </EditorNote>
        </Container>
      </Section>

      {/* ─── Возможности склада ─── */}
      <Section tone="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <SectionHead
                eyebrow="Возможности"
                title="Что обеспечивает склад"
                lead="Наличие собственной площадки позволяет отгружать со склада, не завися от сроков производителя по каждой позиции."
              />
              <div className="mt-7">
                <FactList
                  items={[
                    'Хранение номенклатуры с раздельным размещением марок и сохранением маркировки',
                    'Комплектование сборных заказов из нескольких позиций одной отгрузкой',
                    'Подготовка партии: упаковка, маркировка, оформление документов',
                    'Отгрузка самовывозом и через транспортные компании по России',
                    'Отбор проб и подготовка образцов при работе с некондиционным материалом',
                  ]}
                />
              </div>
            </div>

            <div className="border border-steel-200 bg-white p-6 sm:p-7">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-steel-500">
                Характеристики склада
              </h2>
              {facts.length > 0 ? (
                <div className="mt-4">
                  <SpecTable rows={facts} />
                </div>
              ) : (
                <EditorNote>
                  Показатели склада (площадь, регион, техника, сроки отгрузки) публикуются только
                  после подтверждения компанией. Заполните массив
                  <code className="mx-1 font-mono text-[12px]">warehouseFacts</code>
                  в <code className="font-mono text-[12px]">content/company.ts</code>.
                </EditorNote>
              )}

              {address && (
                <>
                  <h3 className="mt-8 text-[13px] font-semibold uppercase tracking-[0.12em] text-steel-500">
                    Адрес склада
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-800">{address}</p>
                </>
              )}
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── Отгрузка ─── */}
      <Section tone="light">
        <Container>
          <SectionHead
            eyebrow="Отгрузка"
            title="Как получить продукцию"
            lead="Способ отгрузки согласовывается при подтверждении заказа."
          />
          <div className="mt-9 grid gap-px sm:grid-cols-3">
            {[
              {
                t: 'Самовывоз со склада',
                d: 'По согласованному времени, с оформлением отгрузочных документов и доверенности получателя.',
              },
              {
                t: 'Транспортная компания',
                d: 'Отправка по России до терминала или до двери. Упаковка подбирается под способ перевозки.',
              },
              {
                t: 'Доставка по региону',
                d: 'Возможность и условия уточняются отдельно в зависимости от объёма партии.',
              },
            ].map((i) => (
              <div key={i.t} className="bg-white p-6 outline outline-1 outline-steel-200">
                <h3 className="text-[15px] font-semibold text-ink-900">{i.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-steel-500">{i.d}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <CtaBand
        title="Уточнить наличие на складе"
        text="Остатки меняются — актуальное наличие и срок отгрузки сообщаем на дату запроса."
        primary={{ href: '/zayavka/', label: 'Запросить наличие' }}
        secondary={{ href: '/katalog/', label: 'Каталог продукции' }}
      />
    </>
  );
}
