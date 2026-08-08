import type { Metadata } from 'next';
import { Container, EditorNote, Section, SectionHead } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand, PageHero, SpecTable } from '@/components/blocks';
import { asset } from '@/lib/site';
import { pageMeta } from '@/lib/seo';
import { company, isFilled } from '~/content/company';
import { documentGroups } from '~/content/documents';

export const metadata: Metadata = pageMeta({
  title: 'Документы и реквизиты | ООО «Доктор Баббит»',
  description:
    'Реквизиты ООО «Доктор Баббит», регистрационные документы, карточка предприятия, ' +
    'документы на продукцию и образец паспорта качества. Скачать для подготовки договора.',
  path: '/dokumenty/',
});

type Row = { label: string; value: string };

const rowsOf = (pairs: [string, string][]): Row[] =>
  pairs.filter(([, v]) => isFilled(v)).map(([label, value]) => ({ label, value }));

/**
 * Реквизиты разбиты на три блока, как в стандартной карточке предприятия:
 * договорной отдел смотрит первый, бухгалтерия — банковский,
 * тендерные площадки требуют коды статистики.
 */
function requisiteGroups(): { title: string; rows: Row[] }[] {
  const groups = [
    {
      title: 'Организация',
      rows: [
        { label: 'Полное наименование', value: company.legalName },
        { label: 'Сокращённое наименование', value: company.shortName },
        ...rowsOf([
          ['Юридический адрес', company.addressLegal],
          ['Почтовый адрес', company.addressOffice],
          ['ИНН', company.inn],
          ['КПП', company.kpp],
          ['ОГРН', company.ogrn],
          ['Руководитель', company.director],
        ]),
      ],
    },
    {
      title: 'Банковские реквизиты',
      rows: rowsOf([
        ['Банк', company.bankName],
        ['Расчётный счёт', company.bankAccount],
        ['Корреспондентский счёт', company.bankCorr],
        ['БИК', company.bankBik],
      ]),
    },
    {
      title: 'Коды статистики',
      rows: rowsOf([
        ['ОКПО', company.okpo],
        ['ОКАТО', company.okato],
        ['ОКТМО', company.oktmo],
        ['ОКФС', company.okfs],
        ['ОКОГУ', company.okogu],
        ['ОКОПФ', company.okopf],
        ['Регистрационный номер ПФР и ФСС', company.pfrFss],
      ]),
    },
  ];
  return groups.filter((g) => g.rows.length > 0);
}

export default function DocumentsPage() {
  const groups = requisiteGroups();
  const card = isFilled(company.companyCardPdf) ? company.companyCardPdf : null;

  return (
    <>
      <Breadcrumbs items={[{ name: 'Документы', href: '/dokumenty/' }]} />

      <PageHero
        eyebrow="Юридическая информация"
        title="Документы и реквизиты"
        lead="Материалы для подготовки договора, включения в реестр поставщиков и прохождения проверки службой безопасности заказчика."
      />

      {/* ─── Реквизиты ─── */}
      <Section tone="light">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <SectionHead eyebrow="Реквизиты" title="Реквизиты организации" />
              <div className="mt-7 grid gap-9">
                {groups.map((g) => (
                  <div key={g.title}>
                    <h3 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-steel-500">
                      {g.title}
                    </h3>
                    <div className="mt-4">
                      <SpecTable rows={g.rows} />
                    </div>
                  </div>
                ))}
              </div>
              {groups.length <= 1 && (
                <EditorNote>
                  Реквизиты заполняются в файле <code className="font-mono text-[12px]">content/company.ts</code>.
                  Незаполненные поля на сайт не выводятся.
                </EditorNote>
              )}
            </div>

            <div className="border border-steel-200 bg-steel-50 p-6 sm:p-7">
              <h2 className="text-lg font-semibold text-ink-900">Карточка предприятия</h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-steel-500">
                Полный набор реквизитов одним файлом — для бухгалтерии и договорного отдела.
              </p>
              {card ? (
                <a
                  href={asset(`/docs/${card}`)}
                  download
                  className="mt-5 inline-flex items-center gap-2 rounded-[2px] border border-bronze-600 bg-bronze-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-bronze-700"
                >
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M8 1.5v9M4.5 7.5L8 11l3.5-3.5M2 13.5h12" />
                  </svg>
                  Скачать PDF
                </a>
              ) : (
                <p className="mt-5 text-[15px] text-ink-800">Предоставляется по запросу.</p>
              )}
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── Группы документов ─── */}
      <Section tone="muted">
        <Container>
          <SectionHead
            eyebrow="Документы"
            title="Документы компании и на продукцию"
            lead="Документы, доступные для скачивания, отмечены ссылкой. Остальные предоставляются по запросу — направьте его через форму или на почту."
          />

          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {documentGroups.map((group) => (
              <section key={group.id} className="border border-steel-200 bg-white p-6">
                <h3 className="text-lg font-semibold text-ink-900">{group.title}</h3>
                {group.intro && <p className="mt-2.5 text-sm leading-relaxed text-steel-500">{group.intro}</p>}

                {group.items.length > 0 ? (
                  <ul className="mt-5 grid gap-3">
                    {group.items.map((item) => (
                      <li key={item.title} className="border-b border-steel-100 pb-3 last:border-0 last:pb-0">
                        {item.file ? (
                          <a
                            href={asset(`/docs/${item.file}`)}
                            download
                            className="group flex items-start gap-3 text-[15px] text-ink-900"
                          >
                            <span className="mt-0.5 shrink-0 text-bronze-600" aria-hidden="true">
                              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M9 1.5H4a1 1 0 00-1 1v11a1 1 0 001 1h8a1 1 0 001-1V5.5L9 1.5z" />
                                <path d="M9 1.5v4h4" />
                              </svg>
                            </span>
                            <span>
                              <span className="underline decoration-steel-300 underline-offset-2 group-hover:decoration-bronze-500">
                                {item.title}
                              </span>
                              {item.size && <span className="ml-2 text-[13px] text-steel-400">{item.size}</span>}
                              {item.note && <span className="block text-[13px] text-steel-500">{item.note}</span>}
                            </span>
                          </a>
                        ) : (
                          <div className="flex items-start gap-3 text-[15px] text-ink-800">
                            <span className="mt-0.5 shrink-0 text-steel-300" aria-hidden="true">
                              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M9 1.5H4a1 1 0 00-1 1v11a1 1 0 001 1h8a1 1 0 001-1V5.5L9 1.5z" />
                                <path d="M9 1.5v4h4" />
                              </svg>
                            </span>
                            <span>
                              {item.title}
                              <span className="block text-[13px] text-steel-500">
                                {item.note ?? 'Предоставляется по запросу'}
                              </span>
                            </span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-5 text-[15px] text-steel-500">Раздел пополняется.</p>
                )}
              </section>
            ))}
          </div>

          <EditorNote>
            Как добавить документ: положите файл в <code className="mx-1 font-mono text-[12px]">public/docs/</code>,
            затем впишите его имя в поле <code className="mx-1 font-mono text-[12px]">file</code> нужной записи
            в <code className="font-mono text-[12px]">content/documents.ts</code>.
          </EditorNote>
        </Container>
      </Section>

      <CtaBand
        title="Нужны документы для проверки поставщика?"
        text="Направим полный комплект по запросу: регистрационные документы, карточку предприятия, образцы паспортов качества."
        primary={{ href: '/zayavka/', label: 'Оставить заявку' }}
        secondary={{ href: '/kontakty/', label: 'Контакты' }}
      />
    </>
  );
}
