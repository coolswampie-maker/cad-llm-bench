import type { Metadata } from 'next';
import { Container, Section } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { FactList, PageHero } from '@/components/blocks';
import { CallbackForm } from '@/components/CallbackForm';
import { pageMeta } from '@/lib/seo';

export const metadata: Metadata = pageMeta({
  title: 'Связаться с компанией — обратный звонок | ООО «Доктор Баббит»',
  description:
    'Позвоните или оставьте номер телефона — специалист перезвонит, уточнит потребность ' +
    'по баббитам и цветным металлам и ответит на технические вопросы.',
  path: '/zayavka/',
});

export default function RequestPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: 'Связаться', href: '/zayavka/' }]} />

      <PageHero
        eyebrow="Связь"
        title="Связаться с компанией"
        lead="Позвоните напрямую или оставьте заявку — специалист свяжется и обсудит задачу. К заявке можно приложить спецификацию, протокол анализа или фотографию материала."
      />

      <Section tone="muted">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
            <CallbackForm
              title="Как связаться"
              note="Выберите удобный способ: позвонить самому или оставить заявку — ответим в рабочее время."
              context="Страница «Связаться»"
            />

            <aside>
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
                <h2 className="text-lg font-semibold text-ink-900">Что пригодится под рукой</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-steel-500">
                  Разговор пойдёт быстрее, если рядом будут марка материала, требуемый объём
                  и — для задач по некондиционному баббиту — результаты химического анализа.
                  Ничего из этого не обязательно: если данных нет, специалист подскажет,
                  что и как определить.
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
