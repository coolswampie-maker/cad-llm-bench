import { applicationLink } from '~/content/forms';
import { company, isFilled } from '~/content/company';
import { showEditorHints } from '@/lib/env';

interface Props {
  /** Заголовок блока */
  title?: string;
  /** Пояснение под заголовком */
  note?: string;
  /** Страница/позиция, о которой идёт речь — уходит в форму как контекст */
  context?: string;
  /** Компактный вид для боковой колонки */
  compact?: boolean;
  /** Тёмный фон */
  tone?: 'light' | 'dark';
  /** Без внешней рамки — когда блок уже вложен в карточку */
  bare?: boolean;
}

/**
 * Блок связи: телефон компании и кнопка на форму заявки.
 *
 * Форма открывается в новой вкладке, а не встраивается в страницу:
 * так она не зависит от блокировщиков и не тормозит загрузку.
 * Оба элемента появляются только когда заполнены — незаполненные
 * не оставляют пустых мест.
 */
export function CallbackForm({
  title = 'Связаться с компанией',
  note,
  context,
  compact,
  tone = 'light',
  bare,
}: Props) {
  const phone = isFilled(company.phone) ? company.phone : null;
  const tel = phone ? phone.replace(/[^\d+]/g, '') : null;
  const hours = isFilled(company.workHours) ? company.workHours : null;
  const email = isFilled(company.email) ? company.email : null;
  const whatsapp = isFilled(company.whatsapp) ? company.whatsapp : null;

  const formHref = applicationLink(context);
  const hasChannel = Boolean(phone || email || whatsapp || formHref);

  const dark = tone === 'dark';
  const frame = bare
    ? ''
    : dark
      ? 'border border-white/15 bg-white/[0.04] p-6 sm:p-7'
      : 'border border-steel-200 bg-white p-6 sm:p-7';

  return (
    <div className={frame}>
      <h2 className={`font-semibold ${compact ? 'text-lg' : 'text-xl sm:text-2xl'} ${dark ? 'text-white' : 'text-ink-900'}`}>
        {title}
      </h2>
      {note && <p className={`mt-2 text-sm leading-relaxed ${dark ? 'text-steel-400' : 'text-steel-500'}`}>{note}</p>}

      {/* Телефон — основной путь */}
      {phone && (
        <div className={`mt-5 border-t pt-5 ${dark ? 'border-white/15' : 'border-steel-200'}`}>
          <span className="block text-[11px] uppercase tracking-[0.14em] text-steel-500">Телефон</span>
          <a
            href={`tel:${tel}`}
            className={`mt-1 block text-2xl font-semibold tracking-tight transition-colors sm:text-[1.75rem] ${
              dark ? 'text-white hover:text-bronze-400' : 'text-ink-900 hover:text-bronze-700'
            }`}
          >
            {phone}
          </a>
          {hours && <span className={`mt-1 block text-[13px] ${dark ? 'text-steel-400' : 'text-steel-500'}`}>{hours}</span>}
        </div>
      )}

      {/* Кнопка на форму заявки */}
      {formHref && (
        <div className={`mt-5 border-t pt-5 ${dark ? 'border-white/15' : 'border-steel-200'}`}>
          <p className={`text-sm leading-relaxed ${dark ? 'text-steel-300' : 'text-ink-800'}`}>
            {phone
              ? 'Или оставьте заявку — свяжемся сами.'
              : 'Оставьте заявку — специалист свяжется с вами в рабочее время.'}
          </p>
          <a
            href={formHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-[2px] bg-bronze-600 px-5 py-3 text-[15px] font-medium text-white transition-colors hover:bg-bronze-700"
          >
            Оставить заявку
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M5 1.5h7.5V9M12.5 1.5L6 8M9 8.5v4H1.5V5h4" />
            </svg>
          </a>
          <p className={`mt-2.5 text-[13px] ${dark ? 'text-steel-500' : 'text-steel-400'}`}>
            Откроется в новой вкладке. К заявке можно приложить спецификацию,
            протокол анализа или фотографию материала.
          </p>
        </div>
      )}

      {/* Прочие способы связи */}
      {(email || whatsapp) && (
        <div className={`mt-5 border-t pt-5 ${dark ? 'border-white/15' : 'border-steel-200'}`}>
          {email && (
            <div>
              <span className="block text-[11px] uppercase tracking-[0.14em] text-steel-500">E-mail</span>
              <a
                href={`mailto:${email}`}
                className={`mt-1 block text-[15px] font-medium underline underline-offset-2 ${
                  dark ? 'text-bronze-400' : 'text-bronze-700'
                }`}
              >
                {email}
              </a>
            </div>
          )}
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-3 inline-block text-[15px] font-medium underline underline-offset-2 ${
                dark ? 'text-bronze-400' : 'text-bronze-700'
              }`}
            >
              Написать в WhatsApp
            </a>
          )}
        </div>
      )}

      {/* Ничего ещё не заполнено */}
      {!hasChannel && (
        <div className={`mt-5 border-t pt-5 ${dark ? 'border-white/15' : 'border-steel-200'}`}>
          <p className={`text-[15px] leading-relaxed ${dark ? 'text-steel-300' : 'text-ink-800'}`}>
            Контактные данные публикуются в ближайшее время.
          </p>
          {showEditorHints && (
            <p
              className={`mt-4 border-l-2 px-3 py-2 text-[13px] leading-relaxed ${
                dark ? 'border-white/20 text-steel-400' : 'border-steel-300 text-steel-500'
              }`}
            >
              Подсказка (видна только при локальном просмотре): телефон задаётся
              в <code className="font-mono text-[12px]">content/company.ts</code>, ссылка на форму
              заявки — в <code className="font-mono text-[12px]">content/forms.ts</code>.
              Текст самой формы — в <code className="font-mono text-[12px]">docs/forma-zayavki.md</code>.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
