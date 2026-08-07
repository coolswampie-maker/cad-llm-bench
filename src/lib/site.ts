import { company } from '~/content/company';

/**
 * Базовые настройки сайта.
 * SITE_URL нужен для canonical, sitemap.xml и микроразметки —
 * задайте реальный домен в .env перед публикацией.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://doctor-babbit.ru').replace(/\/$/, '');
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const SITE_NAME = company.shortName;

/** Абсолютный URL для canonical / og:url / sitemap. */
export function absUrl(path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const withSlash = clean === '/' ? '/' : clean.endsWith('/') ? clean : `${clean}/`;
  return `${SITE_URL}${BASE_PATH}${withSlash === '/' ? '/' : withSlash}`;
}

/** Путь к статическому файлу в public/ с учётом basePath. */
export function asset(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_PATH}${clean}`;
}

export interface NavItem {
  href: string;
  label: string;
  /** Короткая подпись для выпадающего меню */
  note?: string;
}

/** Основное меню (п. 5 ТЗ). */
export const mainNav: NavItem[] = [
  { href: '/', label: 'Главная' },
  { href: '/katalog/', label: 'Каталог', note: 'Цветные металлы и сплавы' },
  { href: '/babbity/', label: 'Баббиты', note: 'Марки, подбор, контроль качества' },
  { href: '/pereplavka-babbita/', label: 'Переплавка баббитов', note: 'Корректировка химического состава' },
  { href: '/o-kompanii/', label: 'О компании' },
  { href: '/sklad/', label: 'Склад' },
  { href: '/dokumenty/', label: 'Документы' },
  { href: '/kontakty/', label: 'Контакты' },
  { href: '/spravochnik/', label: 'Справочник', note: 'Статьи по баббитам' },
];
