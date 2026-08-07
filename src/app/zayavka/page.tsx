import type { Metadata } from 'next';
import { Container, Section } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { FactList, PageHero } from '@/components/blocks';
import { RequestTabs } from '@/components/RequestTabs';
import { pageMeta } from '@/lib/seo';
import { company, isFilled } from '~/content/company';

export const metadata: Metadata = pageMeta({
  title: 'Отправить заявку и получить коммерческое предложение | ООО «Доктор Баббит»',
  description:
    'Запрос коммерческого предложения на баббиты и цветные металлы, запрос по баббиту с приложением ' +
    'результатов химического анализа, общая заявка. Ответим в рабочее время.',
  path: '/zayavka/',
});

export default function RequestPage() {
  const phone = isFilled(company.phone) ? company.phone : null;
  const email = isFilled(company.email) ? company.email : null;

  return (
    <>
      <Breadcrumbs items={[{ name: 'Заявка', href: '/zayavka/' }]} />

      <PageHero
        eyebrow="Запрос"
        title="Отправить заявку"
        lead="Выберите тип запроса — форма подстроится под задачу. К любой заявке можно приложить спецификацию, протокол анализа или фотографию материала."
      />

      <Section tone="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <RequestTabs />
            </div>

            <aside>
              <div className="border border-steel-200 bg-white p-6">
                <h2 className="text-lg font-semibold text-ink-900">Что ускорит ответ</h2>
                <div className="mt-5">
                  <FactList
                    items={[
                      'Марка материала или требования, которым он должен соответствовать',
                      'Объём партии и требуемые сроки поставки',
                      'Форма поставки: чушка, прокат, отливка',
                      'Для баббита с отклонением состава — протокол химического анализа',
                      'Реквизиты организации, если требуется счёт или договор',
                    ]}
                  />
                </div>
              </div>

              {(phone || email) && (
                <div className="mt-6 border border-steel-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-ink-900">Связаться напрямую</h2>
                  <ul className="mt-4 grid gap-3">
                    {phone && (
                      <li>
                        <span className="block text-[13px] uppercase tracking-wide text-steel-500">Телефон</span>
                        <a
                          href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                          className="text-lg font-semibold text-ink-900 transition-colors hover:text-bronze-700"
                        >
                          {phone}
                        </a>
                      </li>
                    )}
                    {email && (
                      <li>
                        <span className="block text-[13px] uppercase tracking-wide text-steel-500">E-mail</span>
                        <a href={`mailto:${email}`} className="text-[15px] font-medium text-bronze-700 underline underline-offset-2">
                          {email}
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              )}

              <div className="mt-6 border border-steel-200 bg-white p-6">
                <h2 className="text-lg font-semibold text-ink-900">Обработка запроса</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-steel-500">
                  Заявки принимаются в рабочее время. По коммерческим запросам готовим предложение
                  с учётом объёма и условий отгрузки. По техническим — отвечает специалист
                  по баббитам, при необходимости запрашивая дополнительные данные.
                </p>
                <p className="mt-4 text-[13px] leading-relaxed text-steel-400">
                  Отправляя заявку, вы соглашаетесь на обработку указанных данных для подготовки
                  ответа на обращение.
                </p>
              </div>
            </aside>
          </div>
        </Container>
      </Section>
    </>
  );
}
