import Link from 'next/link';
import type { Metadata } from 'next';
import { Badge, Button, Container, LinkCard, Section, SectionHead } from '@/components/ui';
import { CtaBand, FactList, ProcessSteps } from '@/components/blocks';
import { Photo } from '@/components/Photo';
import { photoSlots } from '@/lib/photos';
import { pageMeta } from '@/lib/seo';
import { featuredBabbits, productCount, sortedCategories } from '~/content/catalog';
import { sortedArticles } from '~/content/articles';

export const metadata: Metadata = pageMeta({
  title: 'Поставка цветных металлов и баббитов для промышленных предприятий | ООО «Доктор Баббит»',
  description:
    'Оптовые поставки цветных металлов и сплавов со склада и под заказ. Специализация — баббиты Б83, Б88, Б16, БН: ' +
    'подбор марки, переплавка и корректировка химического состава. Запрос коммерческого предложения.',
  path: '/',
});

/** Шаги работы с некондиционным баббитом (п. 8 ТЗ) */
const remeltingSteps = [
  {
    title: 'Получаем информацию о материале',
    text: 'Марка, объём, результаты анализа, имеющиеся документы.',
  },
  {
    title: 'Оцениваем состав',
    text: 'Определяем фактические характеристики материала и возможность его переработки.',
  },
  {
    title: 'Подбираем технологию',
    text: 'Определяем возможность корректировки химического состава.',
  },
  {
    title: 'Выполняем переплавку',
    text: 'При технологической возможности материал перерабатывается с доведением характеристик до требуемых значений.',
  },
  {
    title: 'Контроль результата',
    text: 'Проверка полученного материала.',
  },
];

export default function HomePage() {
  const categories = sortedCategories();
  const babbits = featuredBabbits();
  const articles = sortedArticles().slice(0, 3);

  return (
    <>
      <Hero />

      {/* ─── Основные направления ─── */}
      <Section tone="light">
        <Container>
          <SectionHead
            eyebrow="Направления"
            title="Что поставляем"
            lead="Работаем с промышленными предприятиями: поставка со склада, комплектование под заказ и решение нестандартных задач по баббитам."
          />
          <div className="mt-10 grid gap-px sm:grid-cols-2 lg:grid-cols-4">
            <LinkCard href="/babbity/" title="Баббиты" meta="Марки и подбор">
              Марки баббитов для промышленного применения: оловянные, свинцовые и кальциевые
              по ГОСТ 1320-74 и ГОСТ 1209-90.
            </LinkCard>
            <LinkCard href="/katalog/" title="Цветные металлы и сплавы" meta="Смотреть каталог">
              Алюминий, бронза, латунь, медь и другая номенклатура компании — в чушке и прокате.
            </LinkCard>
            <LinkCard href="/pereplavka-babbita/" title="Переплавка баббитов" meta="Отправить на оценку">
              Работа с материалом, состав или характеристики которого требуют корректировки.
            </LinkCard>
            <LinkCard href="/zayavka/" title="Поставка под заказ" meta="Отправить запрос">
              Поиск и поставка редких марок и нестандартной номенклатуры по требованиям заказчика.
            </LinkCard>
          </div>
        </Container>
      </Section>

      {/* ─── Специализация на баббитах ─── */}
      <Section tone="muted">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <SectionHead
                eyebrow="Специализация"
                title="Баббиты — наша основная специализация"
                lead="Поставляем баббиты различных марок для предприятий промышленности и ремонтных организаций."
              />
              <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink-800">
                <p>
                  Помимо поставки готового материала работаем с баббитами, которые не соответствуют
                  требуемому химическому составу или характеристикам.
                </p>
                <p>
                  После анализа исходного материала может быть предложена технология переплавки
                  и корректировки состава для получения материала с требуемыми показателями.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/babbity/" variant="primary">
                  Подробнее о баббитах
                </Button>
                <Button href="/katalog/babbity/" variant="secondary">
                  Марки в каталоге
                </Button>
              </div>
            </div>

            <div className="grid gap-px sm:grid-cols-2">
              {babbits.map((p) => (
                <Link
                  key={p.slug}
                  href={`/katalog/${p.category}/${p.slug}/`}
                  className="group bg-white p-5 outline outline-1 outline-steel-200 transition-colors hover:outline-ink-700"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-xl font-semibold text-ink-900">{p.mark}</span>
                    {p.stock === 'in-stock' && <Badge tone="stock">В наличии</Badge>}
                  </div>
                  <p className="mt-1 font-mono text-[12px] text-steel-500">{p.gost}</p>
                  <p className="mt-3 text-[13px] leading-relaxed text-steel-500">{p.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── Блок «Баббит не соответствует ГОСТ?» (п. 8 ТЗ) ─── */}
      <Section tone="dark" id="nekondiciya">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <SectionHead
              eyebrow="Некондиционный материал"
              title="Баббит не соответствует ГОСТ?"
              lead="Не всегда материал нужно списывать."
              tone="dark"
            />
            <div className="flex flex-wrap gap-3">
              <Button href="/pereplavka-babbita/#zayavka" variant="primary" size="lg">
                Отправить результаты анализа
              </Button>
              <Button href="/pereplavka-babbita/" variant="onDark" size="lg">
                Обсудить переплавку
              </Button>
            </div>
          </div>

          <div className="mt-10">
            <ProcessSteps steps={remeltingSteps} tone="dark" />
          </div>

          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-steel-400">
            Возможность доведения характеристик до требований стандарта определяется по результатам
            оценки исходного материала. Если требуемый результат недостижим, мы сообщаем об этом до
            начала работ.
          </p>
        </Container>
      </Section>

      {/* ─── Каталог ─── */}
      <Section tone="light">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              eyebrow="Каталог"
              title="Цветные металлы и сплавы"
              lead="Информационный каталог с характеристиками. Стоимость сообщается в коммерческом предложении."
            />
            <Button href="/katalog/" variant="secondary">
              Весь каталог
            </Button>
          </div>

          <div className="mt-10 grid gap-px sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/katalog/${c.slug}/`}
                className="group flex items-start justify-between gap-4 bg-white p-6 outline outline-1 outline-steel-200 transition-colors hover:outline-ink-700"
              >
                <div>
                  <h3 className="text-lg font-semibold text-ink-900">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-steel-500">{c.short}</p>
                </div>
                <span className="shrink-0 font-mono text-[13px] text-steel-400">{productCount(c.slug)}</span>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* ─── Склад и компетенции ─── */}
      <Section tone="muted">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <Photo slot={photoSlots.warehouseRacks} />
            <div>
              <SectionHead
                eyebrow="Инфраструктура"
                title="Собственный склад и отгрузка предприятиям"
                lead="Работаем с металлом физически: храним номенклатуру, комплектуем сборные заказы, отгружаем по спецификации."
              />
              <div className="mt-7">
                <FactList
                  items={[
                    'Поставка со склада и под заказ, включая редкие марки',
                    'Комплектование заказа из нескольких позиций одной отгрузкой',
                    'Работа по договорам поставки с промышленными предприятиями',
                    'Паспорт качества на партию, отгрузочные документы',
                    'Консультация по подбору марки и условиям применения',
                  ]}
                />
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/sklad/" variant="secondary">
                  О складе
                </Button>
                <Button href="/o-kompanii/" variant="ghost">
                  О компании
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── Справочник ─── */}
      <Section tone="light">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              eyebrow="Справочник"
              title="Технические материалы по баббитам"
              lead="Разборы вопросов, которые чаще всего возникают у снабжения и технических специалистов."
            />
            <Button href="/spravochnik/" variant="secondary">
              Все материалы
            </Button>
          </div>

          <div className="mt-10 grid gap-px sm:grid-cols-3">
            {articles.map((a) => (
              <Link
                key={a.slug}
                href={`/spravochnik/${a.slug}/`}
                className="group flex flex-col bg-white p-6 outline outline-1 outline-steel-200 transition-colors hover:outline-ink-700"
              >
                <h3 className="text-[17px] font-semibold leading-snug text-ink-900">{a.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-steel-500">{a.excerpt}</p>
                <span className="mt-5 text-sm font-medium text-bronze-700">Читать →</span>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      <CtaBand
        title="Направьте запрос на поставку или технический вопрос"
        text="Укажите марку и объём — подготовим коммерческое предложение. По баббитам можно сразу приложить результаты химического анализа."
        primary={{ href: '/zayavka/', label: 'Получить предложение' }}
        secondary={{ href: '/kontakty/', label: 'Контакты' }}
      />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink-900 text-white">
      <div className="absolute inset-0 opacity-60">
        <Photo slot={photoSlots.hero} tone="dark" priority className="h-full w-full" />
      </div>
      <div
        className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/90 to-ink-950/40"
        aria-hidden="true"
      />
      <div className="grid-texture absolute inset-0 opacity-40" aria-hidden="true" />

      <Container className="relative py-16 sm:py-24 lg:py-28">
        <div className="max-w-2xl">
          <div className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-bronze-400">
            <span className="h-px w-7 bg-current opacity-60" aria-hidden="true" />
            ООО «Доктор Баббит»
          </div>

          <h1 className="text-[2rem] leading-[1.1] sm:text-5xl lg:text-[3.25rem]">
            Поставка цветных металлов и баббитов для промышленных предприятий
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-steel-300 sm:text-lg">
            Специализируемся на поставке баббитов. Продукция со склада и под заказ.
            Работаем с нестандартными задачами и некондиционным материалом.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="/zayavka/" variant="primary" size="lg">
              Получить предложение
            </Button>
            <Button href="/katalog/" variant="onDark" size="lg">
              Перейти в каталог
            </Button>
          </div>

          <dl className="mt-12 grid max-w-lg grid-cols-2 gap-x-8 gap-y-5 border-t border-white/15 pt-7 sm:grid-cols-3">
            {[
              { t: 'Баббиты', d: 'Оловянные, свинцовые, кальциевые' },
              { t: 'Переплавка', d: 'Корректировка состава' },
              { t: 'Отгрузка', d: 'Предприятиям по России' },
            ].map((i) => (
              <div key={i.t}>
                <dt className="text-[15px] font-semibold text-white">{i.t}</dt>
                <dd className="mt-1 text-[13px] leading-snug text-steel-400">{i.d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
