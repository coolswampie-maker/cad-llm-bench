import type { Metadata } from 'next';
import { Container, Section, SectionHead } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand, FactList, FaqList, PageHero, ProcessSteps } from '@/components/blocks';
import { CallbackForm } from '@/components/CallbackForm';
import { Photo } from '@/components/Photo';
import { JsonLd } from '@/components/JsonLd';
import { photoSlots } from '@/lib/photos';
import { faqJsonLd, pageMeta } from '@/lib/seo';
import { remeltingFaq } from '~/content/faq';

export const metadata: Metadata = pageMeta({
  title: 'Переплавка баббитов и корректировка химического состава | ООО «Доктор Баббит»',
  description:
    'Переплавка баббита, состав которого не соответствует требованиям ГОСТ. Оценка исходного материала ' +
    'по результатам химического анализа, корректировка состава, контроль результата. Отправьте материал на оценку.',
  path: '/pereplavka-babbita/',
});

const steps = [
  { title: 'Получаем информацию', text: 'Марка, объём, результаты анализа, имеющиеся документы на материал.' },
  { title: 'Оцениваем состав', text: 'Определяем фактические характеристики материала и возможность переработки.' },
  { title: 'Подбираем технологию', text: 'Определяем возможность корректировки химического состава и рассчитываем шихту.' },
  { title: 'Выполняем переплавку', text: 'При технологической возможности материал перерабатывается с доведением характеристик до требуемых значений.' },
  { title: 'Контроль результата', text: 'Проверка полученного материала по химическому составу.' },
];

export default function RemeltingPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: 'Переплавка баббитов', href: '/pereplavka-babbita/' }]} />

      <PageHero
        eyebrow="Услуга"
        title="Переплавка и корректировка состава баббитов"
        lead={
          <>
            Работаем с баббитами, фактический химический состав которых отличается от требуемых
            значений. В зависимости от исходного состава материала и требуемого результата может быть
            рассмотрена возможность переплавки с корректировкой содержания компонентов.
          </>
        }
      />

      {/* ─── Суть услуги ─── */}
      <Section tone="light">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold text-ink-900 sm:text-2xl">Когда это имеет смысл</h2>
              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-ink-800">
                <p>
                  Цель такой работы — получение материала, соответствующего требованиям заказчика
                  и применимого нормативного документа.
                </p>
                <p>
                  Типичная ситуация: на предприятии лежит баббит, который не проходит входной контроль
                  или анализ показал отклонение по одному-двум элементам. Материал формально
                  непригоден, но по составу находится недалеко от требований стандарта. В таких случаях
                  переплавка с расчётной корректировкой состава обходится существенно дешевле закупки
                  нового материала.
                </p>
                <p>
                  Столь же типична обратная ситуация: материал содержит примеси, которые доступными
                  методами не удаляются. Тогда приведение к исходной марке невозможно, и обсуждается
                  другой достижимый результат — либо материал признаётся непригодным.
                </p>
              </div>

              <div className="mt-8 border-l-2 border-bronze-500 bg-steel-50 p-5">
                <h3 className="text-[15px] font-semibold text-ink-900">Без предварительных обещаний</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-800">
                  Мы не гарантируем автоматическое приведение любого поступившего материала
                  к требованиям ГОСТ. Возможность и достижимый результат определяются
                  после оценки исходного материала. Если требуемый результат недостижим,
                  мы сообщаем об этом до начала работ.
                </p>
              </div>

              <figure className="mt-8">
                <Photo slot={photoSlots.babbitBearing} />
                <figcaption className="mt-3 text-[13px] leading-relaxed text-steel-400">
                  Конечная цель работы — вкладыш с заливкой, отвечающей требованиям узла.
                </figcaption>
              </figure>
            </div>

            <div>
              <Photo slot={photoSlots.babbitMelt} />
              <div className="mt-6 border border-steel-200 p-6">
                <h3 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-steel-500">
                  Что можно направить для оценки
                </h3>
                <div className="mt-4">
                  <FactList
                    items={[
                      'Марку баббита — фактическую или предполагаемую',
                      'Количество материала',
                      'Результаты химического анализа',
                      'Фотографию материала',
                      'Сертификат или паспорт, если сохранился',
                      'Требования к итоговому составу',
                    ]}
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── Процесс ─── */}
      <Section tone="dark">
        <Container>
          <SectionHead
            eyebrow="Порядок работы"
            title="Как проходит работа с материалом"
            lead="Пять шагов — от получения данных до контроля результата."
            tone="dark"
          />
          <div className="mt-10">
            <ProcessSteps steps={steps} tone="dark" />
          </div>
        </Container>
      </Section>

      {/* ─── Результат оценки ─── */}
      <Section tone="light">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
            <div>
              <SectionHead
                eyebrow="Обратная связь"
                title="Результат предварительной оценки"
                lead="По присланным данным специалист даёт конкретный ответ, а не общую консультацию."
              />
              <figure className="mt-8">
                <Photo slot={photoSlots.babbitControl} />
                <figcaption className="mt-3 text-[13px] leading-relaxed text-steel-400">
                  Контроль химического состава — основа и оценки исходного материала,
                  и проверки результата после переплавки.
                </figcaption>
              </figure>
            </div>
            <div className="grid gap-5">
              {[
                { t: 'Возможно ли переработать данный материал', d: 'Ответ по существу: да, нет или требуются дополнительные данные.' },
                { t: 'Какой результат потенциально достижим', d: 'Целевая марка либо диапазон, в который реально уложить состав.' },
                { t: 'Какие дополнительные данные необходимы', d: 'Например, повторный анализ пробы из перемешанного расплава.' },
                { t: 'Ориентировочные условия выполнения работ', d: 'Порядок, сроки и что потребуется со стороны заказчика.' },
              ].map((i, idx) => (
                <div key={i.t} className="flex gap-5 border-b border-steel-200 pb-5 last:border-0">
                  <span className="font-mono text-[13px] font-semibold text-bronze-600" aria-hidden="true">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold text-ink-900">{i.t}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-steel-500">{i.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── Форма с загрузкой файлов ─── */}
      <Section tone="muted" id="zayavka">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <SectionHead
                eyebrow="Заявка"
                title="Отправить баббит на оценку"
                lead="Оставьте номер — специалист перезвонит, разберёт вашу ситуацию и скажет, какие данные нужны для оценки."
              />
              <p className="mt-6 text-[15px] leading-relaxed text-steel-500">
                Если результатов анализа нет — это не препятствие. Подскажем, какой анализ нужно
                выполнить и как правильно отобрать пробу. Документы по материалу передадите позже,
                когда станет понятно, что именно требуется.
              </p>
            </div>
            <div className="scroll-mt-28">
              <CallbackForm
                title="Оставьте номер — перезвоним"
                note="Специалист свяжется, уточнит состояние материала и подскажет, какие данные нужны для оценки."
                context="Переплавка баббита"
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── FAQ ─── */}
      <Section tone="light">
        <Container>
          <SectionHead eyebrow="Вопросы" title="Вопросы о переплавке" />
          <div className="mt-8 max-w-3xl">
            <FaqList items={remeltingFaq} />
          </div>
        </Container>
      </Section>

      <CtaBand
        title="Не уверены, подлежит ли материал переработке?"
        text="Пришлите то, что есть: марку, объём и любые имеющиеся документы. Скажем, что можно сделать и какие данные потребуются дополнительно."
        primary={{ href: '#zayavka', label: 'Оставить номер' }}
        secondary={{ href: '/kontakty/', label: 'Контакты' }}
      />

      <JsonLd data={faqJsonLd(remeltingFaq)} />
    </>
  );
}
