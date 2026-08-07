'use client';

import { useEffect, useRef, useState } from 'react';
import { forms, formEmbedUrl, formUrl, type FormKey } from '~/content/forms';
import { company, isFilled } from '~/content/company';

const EMBED_SCRIPT = 'https://forms.yandex.ru/_static/embed.js';

/** Подключает скрипт автоподстройки высоты один раз на страницу. */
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
  /** Какая из форм используется */
  form: FormKey;
  /** Марка/наименование продукции для автоподстановки в форму */
  product?: string;
  /** Заголовок можно переопределить под контекст страницы */
  title?: string;
  note?: string;
  /** Компактный режим — для боковой колонки в карточке товара */
  compact?: boolean;
}

export function YandexForm({ form, product, title, note, compact }: Props) {
  const cfg = forms[form];
  const [source, setSource] = useState('');
  const [visible, setVisible] = useState(false);
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSource(window.location.href);
  }, []);

  // Грузим iframe только когда блок появился в зоне видимости —
  // сторонний скрипт не тормозит первый экран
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

  useYandexEmbedScript(visible && Boolean(cfg.id));

  const prefill: Record<string, string> = {};
  if (cfg.prefillKeys?.product && product) prefill[cfg.prefillKeys.product] = product;
  if (cfg.prefillKeys?.source && source) prefill[cfg.prefillKeys.source] = source;

  const embedSrc = formEmbedUrl(cfg, prefill);
  const directUrl = formUrl(cfg, prefill);

  const heading = title ?? cfg.title;
  const subtitle = note ?? cfg.note;

  return (
    <div ref={holder} className={compact ? '' : 'border border-steel-200 bg-white p-6 sm:p-8'}>
      <h2 className={`font-semibold text-ink-900 ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>{heading}</h2>
      {subtitle && <p className="mt-2 text-sm leading-relaxed text-steel-500">{subtitle}</p>}

      {embedSrc ? (
        <div className="mt-6">
          {visible ? (
            <iframe
              src={embedSrc}
              name={`ya-form-${cfg.id}`}
              title={heading}
              loading="lazy"
              className="w-full border-0"
              style={{ minHeight: compact ? 480 : 620 }}
            />
          ) : (
            <div className="h-[420px] animate-pulse bg-steel-50" aria-hidden="true" />
          )}
          {directUrl && (
            <p className="mt-3 text-[13px] text-steel-400">
              Форма не открылась?{' '}
              <a
                href={directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-bronze-700 underline underline-offset-2"
              >
                Открыть в новой вкладке
              </a>
            </p>
          )}
        </div>
      ) : (
        <FormFallback />
      )}
    </div>
  );
}

/**
 * Пока форма Яндекса не подключена — не показываем пустоту,
 * а выводим прямые способы связи.
 */
function FormFallback() {
  const phone = isFilled(company.phone) ? company.phone : null;
  const email = isFilled(company.email) ? company.email : null;

  return (
    <div className="mt-6">
      <div className="border border-steel-200 bg-steel-50 p-5">
        <p className="text-sm leading-relaxed text-ink-800">
          {phone || email ? 'Направьте запрос удобным способом — ответим в рабочее время.' : 'Форма приёма заявок подключается.'}
        </p>
        <div className="mt-4 grid gap-2 text-sm">
          {phone && (
            <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="font-medium text-bronze-700 underline underline-offset-2">
              {phone}
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} className="font-medium text-bronze-700 underline underline-offset-2">
              {email}
            </a>
          )}
        </div>
      </div>
      <p className="mt-3 border-l-2 border-steel-300 bg-white px-3 py-2 text-[13px] leading-relaxed text-steel-500">
        Администратору: создайте форму на forms.yandex.ru, включите «Разрешить встраивание на сайт»
        и впишите её идентификатор в <code className="font-mono text-[12px]">content/forms.ts</code>.
      </p>
    </div>
  );
}
