'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { mainNav } from '@/lib/site';
import { company, isFilled } from '~/content/company';
import { applicationLink } from '~/content/forms';

/** Главные пункты в горизонтальном меню; остальное — в «Ещё». */
const PRIMARY = ['/katalog/', '/babbity/', '/pereplavka-babbita/', '/sklad/'];

export function SiteHeader() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const phone = isFilled(company.phone) ? company.phone : null;
  const tel = phone ? phone.replace(/[^\d+]/g, '') : null;

  // Когда форма заявки подключена, главная кнопка ведёт прямо в неё;
  // до этого — на страницу «Связаться»
  const formHref = applicationLink('Кнопка в шапке сайта');
  const ctaLabel = formHref ? 'Оставить заявку' : 'Заказать звонок';
  const ctaClass =
    'whitespace-nowrap rounded-[2px] border border-bronze-600 bg-bronze-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-bronze-700 hover:bg-bronze-700';

  const primary = mainNav.filter((i) => PRIMARY.includes(i.href));
  const secondary = mainNav.filter((i) => !PRIMARY.includes(i.href) && i.href !== '/');

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-steel-200 bg-white/95 backdrop-blur-sm">
      {/* Верхняя служебная полоса */}
      <div className="hidden border-b border-steel-100 bg-steel-50 lg:block">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-8 py-2 text-[13px] text-steel-500">
          <p>Оптовые поставки цветных металлов и сплавов промышленным предприятиям</p>
          <div className="flex items-center gap-5">
            {secondary.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors hover:text-ink-900 ${isActive(item.href) ? 'text-ink-900' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-5 py-3.5 sm:px-8">
        <Logo />

        <nav aria-label="Основная навигация" className="ml-auto hidden items-center gap-1 lg:flex">
          {primary.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={`relative px-3 py-2 text-[15px] transition-colors hover:text-bronze-700 ${
                isActive(item.href) ? 'font-medium text-ink-900' : 'text-ink-800'
              }`}
            >
              {item.label}
              {isActive(item.href) && (
                <span className="absolute inset-x-3 -bottom-[3px] h-0.5 bg-bronze-500" aria-hidden="true" />
              )}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3 lg:ml-4">
          {tel && (
            <a
              href={`tel:${tel}`}
              className="hidden whitespace-nowrap text-[15px] font-semibold text-ink-900 transition-colors hover:text-bronze-700 sm:block"
            >
              {phone}
            </a>
          )}
          {formHref ? (
            <a
              href={formHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden sm:inline-flex ${ctaClass}`}
            >
              {ctaLabel}
            </a>
          ) : (
            <Link href="/zayavka/" className={`hidden sm:inline-flex ${ctaClass}`}>
              {ctaLabel}
            </Link>
          )}

          {/* Телефон в один клик на мобильных (п. 20 ТЗ) */}
          {tel && (
            <a
              href={`tel:${tel}`}
              aria-label="Позвонить"
              className="inline-flex h-10 w-10 items-center justify-center border border-steel-300 text-ink-900 sm:hidden"
            >
              <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5.5 2.5h3l1.5 3.5-2 1.5a10 10 0 004.5 4.5l1.5-2 3.5 1.5v3a1.5 1.5 0 01-1.7 1.5C9.4 15.4 4.6 10.6 4 4.2A1.5 1.5 0 015.5 2.5z" />
              </svg>
            </a>
          )}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            className="inline-flex h-10 w-10 items-center justify-center border border-steel-300 text-ink-900 lg:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
              {open ? <path d="M4 4l12 12M16 4L4 16" /> : <path d="M2.5 5.5h15M2.5 10h15M2.5 14.5h15" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-steel-200 bg-white lg:hidden">
          <nav aria-label="Мобильная навигация" className="mx-auto max-w-[1180px] px-5 py-2 sm:px-8">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col border-b border-steel-100 py-3.5 last:border-0 ${
                  isActive(item.href) ? 'text-bronze-700' : 'text-ink-900'
                }`}
              >
                <span className="text-[15px] font-medium">{item.label}</span>
                {item.note && <span className="mt-0.5 text-[13px] text-steel-500">{item.note}</span>}
              </Link>
            ))}
            {formHref ? (
              <a
                href={formHref}
                target="_blank"
                rel="noopener noreferrer"
                className="my-4 flex items-center justify-center rounded-[2px] bg-bronze-600 px-5 py-3 text-sm font-medium text-white"
              >
                {ctaLabel}
              </a>
            ) : (
              <Link
                href="/zayavka/"
                className="my-4 flex items-center justify-center rounded-[2px] bg-bronze-600 px-5 py-3 text-sm font-medium text-white"
              >
                {ctaLabel}
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={`${company.shortName} — на главную`}>
      <span
        aria-hidden="true"
        className="flex h-10 w-10 items-center justify-center bg-ink-900 font-mono text-[15px] font-bold leading-none text-bronze-400"
      >
        Дb
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold tracking-tight text-ink-900">Доктор Баббит</span>
        <span className="block text-[11px] uppercase tracking-[0.11em] text-steel-500">Цветные металлы</span>
      </span>
    </Link>
  );
}
