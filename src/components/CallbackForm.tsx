'use client';

import { useEffect, useRef, useState } from 'react';
import { callbackForm, formEmbedUrl, formUrl } from '~/content/forms';
import { company, isFilled } from '~/content/company';
import { showEditorHints } from '@/lib/env';

const EMBED_SCRIPT = 'https://forms.yandex.ru/_static/embed.js';

function useYandexEmbedScript(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    if (document.querySelector(`script[src="${EMBED_SCRIPT}"]`)) return;
    const el = document.createElement('script');
    el.src = EMBED_SCRIPT;
    el.async = true;
    document.body.appendChild(el);
  }, [enabled]);
}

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
 * Единственное целевое действие сайта: позвонить самому
 * либо оставить свой номер, чтобы перезвонили.
 */
export function CallbackForm({
  title = 'Оставьте номер — перезвоним',
  note,
  context,
  compact,
  tone = 'light',
  bare,
}: Props) {
  const [source, setSource] = useState('');
  const [visible, setVisible] = useState(false);
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSource(context ? `${context} — ${window.location.href}` : window.location.href);
  }, [context]);

  // iframe грузится, только когда блок появился в зоне видимости
  useEffect(() => {
    const node = holder.current;
    if (!node || visible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [visible]);

  useYandexEmbedScript(visible && Boolean(callbackForm.id));

  const prefill: Record<string, string> = {};
  if (callbackForm.sourceKey && source) prefill[callbackForm.sourceKey] = source;

  const embedSrc = formEmbedUrl(prefill);
  const directUrl = formUrl(prefill);

  const phone = isFilled(company.phone) ? company.phone : null;
  const tel = phone ? phone.replace(/[^\d+]/g, '') : null;
  const hours = isFilled(company.workHours) ? company.workHours : null;

  const hasChannel = Boolean(phone || isFilled(company.email) || isFilled(company.whatsapp) || callbackForm.id);
  const dark = tone === 'dark';
  const frame = bare
    ? ''
    : dark
      ? 'border border-white/15 bg-white/[0.04] p-6 sm:p-7'
      : 'border border-steel-200 bg-white p-6 sm:p-7';

  return (
    <div ref={holder} className={frame}>
      <h2 className={`font-semibold ${compact ? 'text-lg' : 'text-xl sm:text-2xl'} ${dark ? 'text-white' : 'text-ink-900'}`}>
        {title}
      </h2>
      {note && <p className={`mt-2 text-sm leading-relaxed ${dark ? 'text-steel-400' : 'text-steel-500'}`}>{note}</p>}

      {/* Позвонить напрямую — основной путь */}
      {phone && (
        <div className={`mt-5 border-t pt-5 ${dark ? 'border-white/15' : 'border-steel-200'}`}>
          <span className={`block text-[11px] uppercase tracking-[0.14em] ${dark ? 'text-steel-500' : 'text-steel-500'}`}>
            Телефон
          </span>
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

      {embedSrc ? (
        <div className={`mt-5 border-t pt-5 ${dark ? 'border-white/15' : 'border-steel-200'}`}>
          <p className={`text-sm ${dark ? 'text-steel-300' : 'text-ink-800'}`}>
            Или оставьте свой номер — перезвоним сами.
          </p>
          {visible ? (
            <iframe
              src={embedSrc}
              name={`ya-form-${callbackForm.id}`}
              title="Оставить номер телефона"
              loading="lazy"
              className="mt-3 w-full border-0"
              style={{ minHeight: 320 }}
            />
          ) : (
            <div className="mt-3 h-[220px] animate-pulse bg-steel-50" aria-hidden="true" />
          )}
          {directUrl && (
            <p className={`mt-2 text-[13px] ${dark ? 'text-steel-500' : 'text-steel-400'}`}>
              Форма не открылась?{' '}
              <a
                href={directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={dark ? 'text-bronze-400 underline underline-offset-2' : 'text-bronze-700 underline underline-offset-2'}
              >
                Открыть в новой вкладке
              </a>
            </p>
          )}
        </div>
      ) : (
        <Fallback dark={dark} hasPhone={Boolean(phone)} hasChannel={hasChannel} />
      )}
    </div>
  );
}

/** Пока форма не подключена — показываем оставшиеся способы связи. */
function Fallback({ dark, hasPhone, hasChannel }: { dark: boolean; hasPhone: boolean; hasChannel: boolean }) {
  const email = isFilled(company.email) ? company.email : null;
  const whatsapp = isFilled(company.whatsapp) ? company.whatsapp : null;

  return (
    <div className={`mt-5 border-t pt-5 ${dark ? 'border-white/15' : 'border-steel-200'}`}>
      {/* Ни одного способа связи ещё не задано: нейтральная строка вместо пустоты */}
      {!hasChannel && (
        <p className={`text-[15px] leading-relaxed ${dark ? 'text-steel-300' : 'text-ink-800'}`}>
          Контактные данные публикуются в ближайшее время.
        </p>
      )}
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
      {showEditorHints && (
        <>
          {!hasPhone && !email && (
            <p className={`text-sm ${dark ? 'text-steel-400' : 'text-steel-500'}`}>
              Контактные данные заполняются в <code className="font-mono text-[12px]">content/company.ts</code>.
            </p>
          )}
          <p
            className={`mt-4 border-l-2 px-3 py-2 text-[13px] leading-relaxed ${
              dark ? 'border-white/20 text-steel-400' : 'border-steel-300 text-steel-500'
            }`}
          >
            Подсказка (видна только при локальном просмотре): чтобы посетитель мог оставить номер
            прямо на сайте, создайте форму из одного поля на forms.yandex.ru и впишите её
            идентификатор в <code className="font-mono text-[12px]">content/forms.ts</code>.
          </p>
        </>
      )}
    </div>
  );
}
