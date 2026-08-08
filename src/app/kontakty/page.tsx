import type { Metadata } from 'next';
import { Container, EditorNote, Section, SectionHead } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { PageHero, SpecTable } from '@/components/blocks';
import { CallbackForm } from '@/components/CallbackForm';
import { pageMeta } from '@/lib/seo';
import { showEditorHints } from '@/lib/env';
import { company, isFilled } from '~/content/company';

export const metadata: Metadata = pageMeta({
  title: 'Контакты | ООО «Доктор Баббит»',
  description:
    'Контакты ООО «Доктор Баббит»: телефон, e-mail, адрес офиса и склада, режим работы. ' +
    'Отдельные контакты отдела продаж и специалиста по баббитам и переплавке.',
  path: '/kontakty/',
});

interface Channel {
  label: string;
  value: string;
  href?: string;
}

function channels(): Channel[] {
  const list: Channel[] = [];
  if (isFilled(company.phone)) {
    list.push({ label: 'Телефон', value: company.phone, href: `tel:${company.phone.replace(/[^\d+]/g, '')}` });
  }
  if (isFilled(company.email)) {
    list.push({ label: 'E-mail', value: company.email, href: `mailto:${company.email}` });
  }
  if (isFilled(company.whatsapp)) {
    list.push({ label: 'WhatsApp', value: 'Написать в WhatsApp', href: `https://wa.me/${company.whatsapp}` });
  }
  if (isFilled(company.telegram)) {
    list.push({ label: 'Telegram', value: `@${company.telegram}`, href: `https://t.me/${company.telegram}` });
  }
  return list;
}

/** Отдельные контакты подразделений — выводятся только если реально используются. */
function departments() {
  const list: { title: string; note: string; items: Channel[] }[] = [];

  const sales: Channel[] = [];
  if (isFilled(company.phoneSales)) {
    sales.push({ label: 'Телефон', value: company.phoneSales, href: `tel:${company.phoneSales.replace(/[^\d+]/g, '')}` });
  }
  if (isFilled(company.emailSales)) {
    sales.push({ label: 'E-mail', value: company.emailSales, href: `mailto:${company.emailSales}` });
  }
  if (sales.length) {
    list.push({
      title: 'Отдел продаж',
      note: 'Коммерческие предложения, наличие, условия поставки и отгрузки',
      items: sales,
    });
  }

  const babbit: Channel[] = [];
  if (isFilled(company.phoneBabbit)) {
    babbit.push({ label: 'Телефон', value: company.phoneBabbit, href: `tel:${company.phoneBabbit.replace(/[^\d+]/g, '')}` });
  }
  if (isFilled(company.emailBabbit)) {
    babbit.push({ label: 'E-mail', value: company.emailBabbit, href: `mailto:${company.emailBabbit}` });
  }
  if (babbit.length) {
    list.push({
      title: 'По вопросам баббитов и переплавки',
      note: 'Подбор марки, оценка некондиционного материала, технические вопросы',
      items: babbit,
    });
  }

  return list;
}

const hasCoords = isFilled(company.mapCenter[0]) && isFilled(company.mapCenter[1]);

export default function ContactsPage() {
  const main = channels();
  const deps = departments();

  const addresses: { label: string; value: string }[] = [];
  if (isFilled(company.addressOffice)) addresses.push({ label: 'Офис', value: company.addressOffice });
  if (isFilled(company.addressWarehouse)) addresses.push({ label: 'Склад', value: company.addressWarehouse });
  if (isFilled(company.addressLegal)) addresses.push({ label: 'Юридический адрес', value: company.addressLegal });
  if (isFilled(company.workHours)) addresses.push({ label: 'Режим работы', value: company.workHours });

  return (
    <>
      <Breadcrumbs items={[{ name: 'Контакты', href: '/kontakty/' }]} />

      <PageHero
        eyebrow="Связь"
        title="Контакты"
        lead={`${company.legalName}. Оптовые поставки цветных металлов и сплавов предприятиям промышленности.`}
      />

      <Section tone="light">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
            {/* Контактные данные */}
            <div>
              {/* Без подтверждённых контактов заголовок не выводится */}
              {(main.length > 0 || showEditorHints) && (
                <h2 className="text-xl font-semibold text-ink-900 sm:text-2xl">Как связаться</h2>
              )}

              {main.length > 0 ? (
                <ul className="mt-6 grid gap-4">
                  {main.map((c) => (
                    <li key={c.label} className="border-b border-steel-200 pb-4">
                      <span className="block text-[13px] uppercase tracking-wide text-steel-500">{c.label}</span>
                      {c.href ? (
                        <a
                          href={c.href}
                          target={c.href.startsWith('http') ? '_blank' : undefined}
                          rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="mt-1 block text-lg font-semibold text-ink-900 transition-colors hover:text-bronze-700"
                        >
                          {c.value}
                        </a>
                      ) : (
                        <span className="mt-1 block text-lg font-semibold text-ink-900">{c.value}</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <EditorNote>
                  Телефон и e-mail заполняются в <code className="font-mono text-[12px]">content/company.ts</code>.
                  До заполнения блок контактов на сайте не выводится.
                </EditorNote>
              )}

              {addresses.length > 0 && (
                <div className="mt-10">
                  <h2 className="text-xl font-semibold text-ink-900">Адреса и режим работы</h2>
                  <div className="mt-5">
                    <SpecTable rows={addresses} />
                  </div>
                </div>
              )}

              {deps.length > 0 && (
                <div className="mt-10 grid gap-5">
                  {deps.map((d) => (
                    <div key={d.title} className="border border-steel-200 bg-steel-50 p-5">
                      <h3 className="text-[15px] font-semibold text-ink-900">{d.title}</h3>
                      <p className="mt-1.5 text-sm text-steel-500">{d.note}</p>
                      <ul className="mt-3 grid gap-1.5">
                        {d.items.map((c) => (
                          <li key={c.label}>
                            <a href={c.href} className="text-[15px] font-medium text-bronze-700 underline underline-offset-2">
                              {c.value}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-8 text-[15px] leading-relaxed text-steel-500">
                Реквизиты для договора и оплаты — в разделе{' '}
                <a href="/dokumenty/" className="text-bronze-700 underline underline-offset-2">
                  «Документы»
                </a>
                .
              </p>
            </div>

            {/* Обратный звонок */}
            <div>
              <CallbackForm
                title="Оставить заявку"
                note="Заполните форму или позвоните — ответим в рабочее время."
                context="Страница контактов"
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* ─── Карта. Строится по координатам, иначе по адресу офиса ─── */}
      {(hasCoords || isFilled(company.addressOffice)) && (
        <Section tone="muted">
          <Container>
            <SectionHead eyebrow="Расположение" title="Как нас найти" />
            <div className="mt-8">
              <MapBlock />
            </div>
          </Container>
        </Section>
      )}
    </>
  );
}

/**
 * Карта Яндекса без ключа API — обычный iframe, работает на статике.
 *
 * Точные координаты необязательны: если их нет, карта строится поиском
 * по адресу офиса. Это заметно практичнее — адрес уже известен, а метку
 * при необходимости можно уточнить координатами позже.
 */
function MapBlock() {
  const address = isFilled(company.addressOffice) ? company.addressOffice : null;

  let src: string | null = null;
  if (hasCoords) {
    const [lat, lon] = company.mapCenter;
    src = `https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=17&pt=${lon},${lat},pm2rdm`;
  } else if (address) {
    src = `https://yandex.ru/map-widget/v1/?text=${encodeURIComponent(address)}&z=17`;
  }

  if (!src) {
    return (
      <div className="hatch flex min-h-[280px] items-center justify-center border border-steel-200 bg-white p-8">
        <p className="max-w-md text-center text-[15px] text-steel-500">
          Карта появится после указания адреса офиса.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="border border-steel-200">
        <iframe
          src={src}
          title="Карта расположения компании"
          loading="lazy"
          className="block h-[420px] w-full border-0"
          allowFullScreen
        />
      </div>
      {address && <p className="mt-3 text-[15px] text-ink-800">{address}</p>}
    </div>
  );
}
