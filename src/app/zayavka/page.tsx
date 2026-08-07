import type { Metadata } from 'next';
import { Container, Section } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { FactList, PageHero } from '@/components/blocks';
import { FormEmbed } from '@/components/FormEmbed';
import { CallbackForm } from '@/components/CallbackForm';
import { pageMeta } from '@/lib/seo';
import { company, isFilled } from '~/content/company';

export const metadata: Metadata = pageMeta({
  title: 'Оставить заявку | ООО «Доктор Баббит»',
  description:
    'Заявка на поставку баббитов и цветных металлов, подбор марки, переплавку некондиционного ' +
    'материала. К заявке можно приложить спецификацию, протокол анализа или фотографию материала.',
  path: '/zayavka/',
});

export default function RequestPage() {
  const hasPhone = isFilled(company.phone);

  return (
    <>
      <Breadcrumbs items={[{ name: 'Заявка', href: '/zayavka/' }]} />

      <PageHero
        eyebrow="Связь"
        title="Оставить заявку"
        lead="Заполните форму — специалист свяжется с вами в рабочее время. Обязательны только имя и телефон, остальное можно уточнить в разговоре."
      />

      <Section tone="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
            {/* Форма прямо на странице — посетителю не нужно никуда уходить */}
            <div className="border border-steel-200 bg-white p-5 sm:p-7">
              <FormEmbed />
            </div>

            <aside>
              {/* Телефон появится здесь, как только будет заполнен */}
              {hasPhone && (
                <div className="mb-6">
                  <CallbackForm
                    title="Позвонить напрямую"
                    note="Если удобнее обсудить голосом — звоните в рабочее время."
                    context="Страница «Заявка»"
                    showFormButton={false}
                  />
                </div>
              )}

              <div className="border border-steel-200 bg-white p-6">
                <h2 className="text-lg font-semibold text-ink-900">О чём можно спросить</h2>
                <div className="mt-5">
                  <FactList
                    items={[
                      'Наличие нужной марки и сроки поставки',
                      'Подбор марки баббита по условиям работы узла',
                      'Возможность переплавки материала, не проходящего по составу',
                      'Поставка редких марок и нестандартной номенклатуры',
                      'Документы на продукцию и работа по договору поставки',
                    ]}
                  />
                </div>
              </div>

              <div className="mt-6 border border-steel-200 bg-white p-6">
                <h2 className="text-lg font-semibold text-ink-900">Что ускорит ответ</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-steel-500">
                  Марка материала и требуемый объём, а для задач по некондиционному баббиту —
                  результаты химического анализа. Ничего из этого не обязательно: если данных нет,
                  специалист подскажет, что и как определить.
                </p>
                <p className="mt-4 text-[15px] leading-relaxed text-steel-500">
                  К заявке можно приложить спецификацию, протокол анализа, паспорт
                  или фотографию материала.
                </p>
                <p className="mt-4 text-[13px] leading-relaxed text-steel-400">
                  Указанные в заявке данные используются только для ответа на обращение.
                </p>
              </div>
            </aside>
          </div>
        </Container>
      </Section>
    </>
  );
}
