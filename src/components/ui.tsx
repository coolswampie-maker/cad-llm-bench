import Link from 'next/link';
import type { ReactNode } from 'react';
import { showEditorHints } from '@/lib/env';

export function Container({
  children,
  className = '',
  size = 'default',
}: {
  children: ReactNode;
  className?: string;
  size?: 'default' | 'narrow' | 'wide';
}) {
  const width = size === 'narrow' ? 'max-w-3xl' : size === 'wide' ? 'max-w-[1400px]' : 'max-w-[1180px]';
  return <div className={`mx-auto w-full ${width} px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function Section({
  children,
  className = '',
  tone = 'light',
  id,
}: {
  children: ReactNode;
  className?: string;
  tone?: 'light' | 'muted' | 'dark';
  id?: string;
}) {
  const tones = {
    light: 'bg-white text-ink-900',
    muted: 'bg-steel-50 text-ink-900',
    dark: 'bg-ink-900 text-steel-100 grid-texture',
  };
  return (
    <section id={id} className={`${tones[tone]} py-14 sm:py-20 ${className}`}>
      {children}
    </section>
  );
}

/** Надзаголовок: короткая техническая метка над H2 */
export function Eyebrow({ children, tone = 'light' }: { children: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <div
      className={`mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] ${
        tone === 'dark' ? 'text-bronze-400' : 'text-bronze-600'
      }`}
    >
      <span className="h-px w-7 bg-current opacity-60" aria-hidden="true" />
      {children}
    </div>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  tone = 'light',
  className = '',
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <div className={`max-w-3xl ${className}`}>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <h2 className={`text-2xl sm:text-3xl lg:text-[2.1rem] ${tone === 'dark' ? 'text-white' : 'text-ink-900'}`}>
        {title}
      </h2>
      {lead && (
        <p className={`mt-4 text-base leading-relaxed sm:text-lg ${tone === 'dark' ? 'text-steel-300' : 'text-steel-500'}`}>
          {lead}
        </p>
      )}
    </div>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'onDark';

const buttonStyles: Record<ButtonVariant, string> = {
  primary: 'bg-bronze-600 text-white hover:bg-bronze-700 border border-bronze-600 hover:border-bronze-700',
  secondary: 'bg-white text-ink-900 border border-steel-300 hover:border-ink-700 hover:bg-steel-50',
  ghost: 'bg-transparent text-ink-900 border border-transparent hover:bg-steel-100',
  onDark: 'bg-transparent text-white border border-white/30 hover:border-white/70 hover:bg-white/5',
};

interface ButtonProps {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  external?: boolean;
  size?: 'md' | 'lg';
}

export function Button({ href, children, variant = 'primary', className = '', external, size = 'md' }: ButtonProps) {
  const dims = size === 'lg' ? 'px-7 py-3.5 text-[15px]' : 'px-5 py-2.5 text-sm';
  const cls = `inline-flex items-center justify-center gap-2 font-medium leading-none transition-colors duration-150 rounded-[2px] ${dims} ${buttonStyles[variant]} ${className}`;

  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/** Небольшая метка-статус */
export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'stock' | 'order' | 'accent';
}) {
  const tones = {
    neutral: 'bg-steel-100 text-steel-500 border-steel-200',
    stock: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    order: 'bg-steel-100 text-ink-700 border-steel-300',
    accent: 'bg-bronze-100 text-bronze-700 border-bronze-400/40',
  };
  return (
    <span
      className={`inline-flex items-center border px-2 py-1 text-[11px] font-medium uppercase tracking-wider ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/** Карточка-ссылка направления */
export function LinkCard({
  href,
  title,
  children,
  meta,
}: {
  href: string;
  title: string;
  children: ReactNode;
  meta?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col border border-steel-200 bg-white p-6 transition-colors duration-150 hover:border-ink-700 focus-visible:border-ink-700 sm:p-7"
    >
      <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-steel-500">{children}</p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-bronze-700">
        {meta ?? 'Подробнее'}
        <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-1">
          →
        </span>
      </span>
    </Link>
  );
}

/** Показатель: крупное значение + подпись */
export function Stat({ value, label, tone = 'light' }: { value: string; label: string; tone?: 'light' | 'dark' }) {
  return (
    <div className={`border-t pt-4 ${tone === 'dark' ? 'border-white/15' : 'border-steel-200'}`}>
      <div className={`text-2xl font-semibold sm:text-[1.75rem] ${tone === 'dark' ? 'text-white' : 'text-ink-900'}`}>
        {value}
      </div>
      <div className={`mt-1.5 text-sm ${tone === 'dark' ? 'text-steel-400' : 'text-steel-500'}`}>{label}</div>
    </div>
  );
}

/**
 * Заметка для того, кто наполняет сайт.
 * На опубликованном сайте не выводится — только при локальном просмотре.
 */
export function EditorNote({ children }: { children: ReactNode }) {
  if (!showEditorHints) return null;
  return (
    <p className="mt-3 border-l-2 border-steel-300 bg-steel-50 px-3 py-2 text-[13px] leading-relaxed text-steel-500">
      {children}
    </p>
  );
}
