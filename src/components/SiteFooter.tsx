import Link from 'next/link';
import { Container } from './ui';
import { company, isFilled } from '~/content/company';
import { sortedCategories } from '~/content/catalog';
import { showEditorHints } from '@/lib/env';
import { applicationLink } from '~/content/forms';

const YEAR = new Date().getFullYear();

export function SiteFooter() {
  const formHref = applicationLink('Кнопка в подвале сайта');
  const phone = isFilled(company.phone) ? company.phone : null;
  const email = isFilled(company.email) ? company.email : null;
  const office = isFilled(company.addressOffice) ? company.addressOffice : null;
  const warehouse = isFilled(company.addressWarehouse) ? company.addressWarehouse : null;
  const hours = isFilled(company.workHours) ? company.workHours : null;
  const inn = isFilled(company.inn) ? company.inn : null;
  const ogrn = isFilled(company.ogrn) ? company.ogrn : null;

  return (
    <footer className="border-t border-ink-700 bg-ink-950 text-steel-300">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center bg-bronze-600 font-mono text-sm font-bold text-white"
              >
                Дb
              </span>
              <span className="text-[15px] font-semibold text-white">Доктор Баббит</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-steel-400">
              Оптовые поставки цветных металлов и сплавов предприятиям промышленности.
              Специализация — баббиты: поставка, подбор марки, переплавка и корректировка состава.
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-steel-500">
              Сайт носит информационный характер и не является публичной офертой.
            </p>
          </div>

          <nav aria-label="Каталог продукции">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-steel-500">Каталог</h2>
            <ul className="mt-4 grid gap-2.5 text-sm">
              {sortedCategories().map((c) => (
                <li key={c.slug}>
                  <Link href={`/katalog/${c.slug}/`} className="transition-colors hover:text-white">
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Разделы сайта">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-steel-500">Компания</h2>
            <ul className="mt-4 grid gap-2.5 text-sm">
              <li>
                <Link href="/babbity/" className="transition-colors hover:text-white">
                  Баббиты
                </Link>
              </li>
              <li>
                <Link href="/pereplavka-babbita/" className="transition-colors hover:text-white">
                  Переплавка баббитов
                </Link>
              </li>
              <li>
                <Link href="/o-kompanii/" className="transition-colors hover:text-white">
                  О компании
                </Link>
              </li>
              <li>
                <Link href="/sklad/" className="transition-colors hover:text-white">
                  Склад
                </Link>
              </li>
              <li>
                <Link href="/dokumenty/" className="transition-colors hover:text-white">
                  Документы
                </Link>
              </li>
              <li>
                <Link href="/spravochnik/" className="transition-colors hover:text-white">
                  Справочник
                </Link>
              </li>
              <li>
                <Link href="/kontakty/" className="transition-colors hover:text-white">
                  Контакты
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-steel-500">Контакты</h2>
            <ul className="mt-4 grid gap-3 text-sm">
              {phone && (
                <li>
                  <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="text-base font-semibold text-white">
                    {phone}
                  </a>
                </li>
              )}
              {email && (
                <li>
                  <a href={`mailto:${email}`} className="transition-colors hover:text-white">
                    {email}
                  </a>
                </li>
              )}
              {hours && <li className="text-steel-400">{hours}</li>}
              {office && (
                <li className="text-steel-400">
                  <span className="block text-[11px] uppercase tracking-wider text-steel-500">Офис</span>
                  {office}
                </li>
              )}
              {warehouse && (
                <li className="text-steel-400">
                  <span className="block text-[11px] uppercase tracking-wider text-steel-500">Склад</span>
                  {warehouse}
                </li>
              )}
              {!phone && !email && showEditorHints && (
                <li className="text-steel-400">
                  Контактные данные заполняются в <code className="font-mono text-[12px]">content/company.ts</code>
                </li>
              )}
            </ul>
            {formHref ? (
              <a
                href={formHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center rounded-[2px] bg-bronze-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-bronze-700"
              >
                Оставить заявку
              </a>
            ) : (
              <Link
                href="/zayavka/"
                className="mt-5 inline-flex items-center justify-center rounded-[2px] bg-bronze-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-bronze-700"
              >
                Заказать звонок
              </Link>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ink-700 pt-6 text-[13px] text-steel-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {YEAR} {company.shortName}
            {inn && <span className="ml-3">ИНН {inn}</span>}
            {ogrn && <span className="ml-3">ОГРН {ogrn}</span>}
          </p>
          <p>Цены на сайте не публикуются — стоимость уточняется по телефону.</p>
        </div>
      </Container>
    </footer>
  );
}
