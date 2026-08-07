import { asset } from '@/lib/site';
import { findPhoto, type PhotoSlot } from '@/lib/photos';

/**
 * Фотография компании с корректной деградацией.
 *
 * Если файла ещё нет — вместо стокового изображения показывается
 * техническая заглушка с описанием нужного кадра (п. 19 ТЗ прямо
 * запрещает стоковые фото людей в касках и чужих производств).
 */
export function Photo({
  slot,
  alt,
  className = '',
  priority,
  tone = 'light',
}: {
  slot: PhotoSlot;
  alt?: string;
  className?: string;
  priority?: boolean;
  tone?: 'light' | 'dark';
}) {
  const src = findPhoto([slot.name, ...(slot.alternates ?? [])]);
  const ratio = slot.ratio ?? '4/3';

  if (src) {
    return (
      // Статический экспорт: обычный img без оптимизатора Next
      // eslint-disable-next-line @next/next/no-img-element
      <img
        // encodeURI: имя файла может содержать пробелы или кириллицу
        src={asset(encodeURI(src))}
        alt={alt ?? slot.brief}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        // Высоту задаёт aspect-ratio, а не растягивание по строке грида:
        // иначе картинка забирает всю высоту ячейки и выталкивает соседние
        // блоки за пределы секции. h-full добавляется точечно там,
        // где кадр действительно должен заполнить контейнер (фон первого экрана).
        className={`block w-full object-cover ${className}`}
        style={{ aspectRatio: ratio }}
      />
    );
  }

  const isDark = tone === 'dark';
  return (
    <div
      role="img"
      aria-label={`Место для фотографии: ${slot.brief}`}
      style={{ aspectRatio: ratio }}
      className={`hatch flex items-center justify-center border ${
        isDark ? 'border-white/15 bg-white/[0.03]' : 'border-steel-200 bg-steel-50'
      } ${className}`}
    >
      <div className="max-w-xs px-6 py-8 text-center">
        <div
          className={`mx-auto mb-3 flex h-9 w-9 items-center justify-center border ${
            isDark ? 'border-white/25 text-white/60' : 'border-steel-300 text-steel-400'
          }`}
          aria-hidden="true"
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
            <rect x="1.5" y="3.5" width="17" height="13" />
            <path d="M1.5 13l5-4.5 4 3.5 3.5-3 4.5 4" />
            <circle cx="13.5" cy="7.5" r="1.4" />
          </svg>
        </div>
        <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${isDark ? 'text-white/50' : 'text-steel-400'}`}>
          Фото компании
        </p>
        <p className={`mt-2 text-[13px] leading-snug ${isDark ? 'text-white/45' : 'text-steel-500'}`}>{slot.brief}</p>
        <p className={`mt-2.5 font-mono text-[11px] ${isDark ? 'text-white/30' : 'text-steel-400'}`}>
          public/photos/{slot.name}.jpg
        </p>
      </div>
    </div>
  );
}
