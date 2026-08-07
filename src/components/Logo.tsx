import Link from 'next/link';

/**
 * Логотип «Доктор Баббит».
 *
 * Знак — изометрическая плита с послойной структурой: залитый баббит,
 * подслой, бронза, стальное основание. Нарисован вектором, а не картинкой:
 * остаётся чётким на любом экране, весит десяток строк разметки
 * и перекрашивается под тёмный фон подвала.
 *
 * Надпись — обычный текст, а не изображение: её читают поисковые системы
 * и программы экранного доступа.
 */

interface MarkProps {
  tone?: 'light' | 'dark';
  className?: string;
}

/** Только знак — без надписи. */
export function LogoMark({ tone = 'light', className = '' }: MarkProps) {
  const dark = tone === 'dark';
  // На тёмном фоне графитовое основание сливается — осветляем грани
  const baseLeft = dark ? '#46525a' : '#1b2328';
  const baseRight = dark ? '#586670' : '#252f35';

  return (
    <svg
      viewBox="0 0 100 62"
      className={className}
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      {/* верхняя грань — залитый баббит */}
      <polygon points="50,3 97,24 50,45 3,24" fill={dark ? '#d5dadd' : '#cdd3d7'} />

      {/* левый торец: слои сверху вниз */}
      <polygon points="3,24 50,45 50,50 3,29" fill="#aeb6bb" />
      <polygon points="3,29 50,50 50,51.6 3,30.6" fill="#f0f3f4" />
      <polygon points="3,30.6 50,51.6 50,55.6 3,34.6" fill="#b87333" />
      <polygon points="3,34.6 50,55.6 50,59 3,38" fill={baseLeft} />

      {/* правый торец */}
      <polygon points="50,45 97,24 97,29 50,50" fill="#9aa3a9" />
      <polygon points="50,50 97,29 97,30.6 50,51.6" fill="#e1e6e8" />
      <polygon points="50,51.6 97,30.6 97,34.6 50,55.6" fill="#a4652c" />
      <polygon points="50,55.6 97,34.6 97,38 50,59" fill={baseRight} />
    </svg>
  );
}

interface LogoProps {
  tone?: 'light' | 'dark';
  /** Полная подпись под названием — уместна там, где есть место */
  withTagline?: boolean;
  /** Обернуть ссылкой на главную */
  asLink?: boolean;
  className?: string;
}

export function Logo({ tone = 'light', withTagline, asLink, className = '' }: LogoProps) {
  const dark = tone === 'dark';

  const content = (
    <span className={`flex flex-col gap-2.5 ${className}`}>
      <span className="flex items-center gap-3">
        <LogoMark tone={tone} className="h-9 w-auto shrink-0 sm:h-10" />

        <span className="leading-none">
          <span
            className={`block text-[11px] font-medium uppercase leading-none tracking-[0.28em] sm:text-[12px] ${
              dark ? 'text-steel-300' : 'text-ink-800'
            }`}
          >
            Доктор
          </span>
          <span
            className={`mt-1 block text-[19px] font-extrabold uppercase leading-none tracking-[0.01em] sm:text-[21px] ${
              dark ? 'text-white' : 'text-ink-900'
            }`}
          >
            Баббит
          </span>
        </span>
      </span>

      {/* Подпись идёт под всем блоком: рядом со знаком ей не хватает ширины */}
      {withTagline && (
        <span
          className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase leading-none tracking-[0.09em] ${
            dark ? 'text-steel-400' : 'text-steel-500'
          }`}
        >
          <span>Баббиты</span>
          <span className="text-bronze-500" aria-hidden="true">
            •
          </span>
          <span>Цветные металлы</span>
          <span className="text-bronze-500" aria-hidden="true">
            •
          </span>
          <span>Контроль состава</span>
        </span>
      )}
    </span>
  );

  if (!asLink) return content;

  return (
    <Link href="/" aria-label="Доктор Баббит — на главную" className="inline-flex">
      {content}
    </Link>
  );
}
