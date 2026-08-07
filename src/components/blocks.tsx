import Link from 'next/link';
import type { ReactNode } from 'react';
import { Badge, Button, Container, Eyebrow, Section, SectionHead } from './ui';
import { md } from '@/lib/md';
import type { CompositionRow, Product, SpecRow } from '~/content/catalog';
import type { FaqItem } from '~/content/faq';

/** Шапка внутренней страницы */
export function PageHero({
  eyebrow,
  title,
  lead,
  aside,
}: {
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="border-b border-steel-200 bg-white py-10 sm:py-14">
      <Container>
        <div className={aside ? 'grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end' : ''}>
          <div className="max-w-3xl">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h1 className="text-[1.75rem] leading-tight sm:text-4xl lg:text-[2.6rem]">{title}</h1>
            {lead && <div className="mt-4 text-base leading-relaxed text-steel-500 sm:text-lg">{lead}</div>}
          </div>
          {aside && <div className="shrink-0">{aside}</div>}
        </div>
      </Container>
    </div>
  );
}

/**
 * Таблица характеристик.
 * На узких экранах превращается в список пар «параметр — значение»,
 * чтобы ничего не уезжало за край (п. 20 ТЗ).
 */
export function SpecTable({ rows, caption }: { rows: SpecRow[]; caption?: string }) {
  if (!rows.length) return null;
  return (
    <div>
      <dl className="divide-y divide-steel-200 border-y border-steel-200">
        {rows.map((r) => (
          <div key={r.label} className="grid gap-1 py-3 sm:grid-cols-[minmax(180px,34%)_1fr] sm:gap-6 sm:py-3.5">
            <dt className="text-[13px] uppercase tracking-wide text-steel-500 sm:text-sm sm:normal-case sm:tracking-normal">
              {r.label}
            </dt>
            <dd className="text-[15px] text-ink-900">{r.value}</dd>
          </div>
        ))}
      </dl>
      {caption && <p className="mt-3 text-[13px] leading-relaxed text-steel-400">{caption}</p>}
    </div>
  );
}

/** Таблица химического состава со скроллом на узких экранах */
export function CompositionTable({
  rows,
  basis,
  source,
}: {
  rows: CompositionRow[];
  basis: string;
  source: string;
}) {
  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[380px] border-collapse text-[15px]">
          <caption className="sr-only">Химический состав, массовая доля в процентах. Основа — {basis}</caption>
          <thead>
            <tr className="border-y border-steel-300 bg-steel-50 text-left">
              <th scope="col" className="px-3 py-2.5 font-semibold sm:px-4">
                Элемент
              </th>
              <th scope="col" className="px-3 py-2.5 font-mono text-sm font-semibold sm:px-4">
                Символ
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-semibold sm:px-4">
                Содержание, %
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.symbol} className="border-b border-steel-200">
                <td className="px-3 py-2.5 sm:px-4">{r.element}</td>
                <td className="px-3 py-2.5 font-mono text-sm text-steel-500 sm:px-4">{r.symbol}</td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums sm:px-4">
                  {r.value === 'основа' ? <span className="font-sans text-steel-500">основа</span> : r.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-steel-400">{source}</p>
    </div>
  );
}

/** Нумерованный технологический процесс */
export function ProcessSteps({
  steps,
  tone = 'light',
}: {
  steps: { title: string; text: string }[];
  tone?: 'light' | 'dark';
}) {
  const dark = tone === 'dark';
  return (
    <ol className="grid gap-px sm:grid-cols-2 lg:grid-cols-5">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className={`relative flex flex-col p-5 sm:p-6 ${
            dark ? 'bg-white/[0.04] outline outline-1 outline-white/10' : 'bg-steel-50 outline outline-1 outline-steel-200'
          }`}
        >
          <span
            className={`font-mono text-[13px] font-semibold ${dark ? 'text-bronze-400' : 'text-bronze-600'}`}
            aria-hidden="true"
          >
            {String(i + 1).padStart(2, '0')}
          </span>
          <h3 className={`mt-2.5 text-[15px] font-semibold ${dark ? 'text-white' : 'text-ink-900'}`}>{s.title}</h3>
          <p className={`mt-2 text-sm leading-relaxed ${dark ? 'text-steel-400' : 'text-steel-500'}`}>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Аккордеон вопросов — на нативных <details>, без JS */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-steel-200 border-y border-steel-200">
      {items.map((item) => (
        <details key={item.question} className="group py-1">
          <summary className="flex cursor-pointer list-none items-start gap-4 py-4 text-[15px] font-medium text-ink-900 marker:hidden hover:text-bronze-700 sm:text-base">
            <span className="flex-1">{item.question}</span>
            <span
              aria-hidden="true"
              className="mt-1 shrink-0 text-steel-400 transition-transform duration-200 group-open:rotate-45"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M7 1v12M1 7h12" />
              </svg>
            </span>
          </summary>
          <div
            className="prose-industrial max-w-2xl pb-5 text-[15px]"
            dangerouslySetInnerHTML={{ __html: md(item.answer) }}
          />
        </details>
      ))}
    </div>
  );
}

/** Карточка марки в списке каталога */
export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/katalog/${product.category}/${product.slug}/`}
      className="group flex flex-col border border-steel-200 bg-white p-5 transition-colors duration-150 hover:border-ink-700 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-ink-900">{product.title}</h3>
        {product.stock === 'in-stock' && <Badge tone="stock">В наличии</Badge>}
      </div>
      {product.gost && <p className="mt-1.5 font-mono text-[13px] text-steel-500">{product.gost}</p>}
      <p className="mt-3 flex-1 text-sm leading-relaxed text-steel-500">{product.summary}</p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-bronze-700">
        Характеристики
        <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-1">
          →
        </span>
      </span>
    </Link>
  );
}

/** Тёмная полоса с призывом к действию */
export function CtaBand({
  eyebrow = 'Запрос',
  title,
  text,
  primary = { href: '/zayavka/', label: 'Получить предложение' },
  secondary,
}: {
  eyebrow?: string;
  title: string;
  text: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <Section tone="dark">
      <Container>
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <SectionHead eyebrow={eyebrow} title={title} lead={text} tone="dark" />
          <div className="flex flex-wrap gap-3">
            <Button href={primary.href} variant="primary" size="lg">
              {primary.label}
            </Button>
            {secondary && (
              <Button href={secondary.href} variant="onDark" size="lg">
                {secondary.label}
              </Button>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}

/** Список-«галочки» преимуществ без рекламного тона */
export function FactList({ items, tone = 'light' }: { items: string[]; tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark';
  return (
    <ul className="grid gap-3">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-[15px] leading-relaxed">
          <span className={`mt-2 h-px w-4 shrink-0 ${dark ? 'bg-bronze-400' : 'bg-bronze-500'}`} aria-hidden="true" />
          <span className={dark ? 'text-steel-300' : 'text-ink-800'}>{t}</span>
        </li>
      ))}
    </ul>
  );
}
