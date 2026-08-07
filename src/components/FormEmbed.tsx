'use client';

import { useEffect, useRef, useState } from 'react';
import { applicationUrl, embedUrl, formId } from '~/content/forms';

const EMBED_SCRIPT = 'https://forms.yandex.ru/_static/embed.js';

/**
 * Форма заявки, встроенная прямо в страницу.
 *
 * Скрипт Яндекса подгоняет высоту iframe под содержимое, поэтому
 * прокрутки внутри формы не возникает. Загружается только когда блок
 * приблизился к области видимости — чтобы сторонний скрипт
 * не замедлял открытие страницы.
 *
 * Если форма не откроется (расширение в браузере, корпоративный фильтр),
 * под ней остаётся прямая ссылка — сценарий не ломается.
 */
export function FormEmbed() {
  const [visible, setVisible] = useState(false);
  const holder = useRef<HTMLDivElement>(null);

  const id = formId();
  const src = embedUrl();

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
      { rootMargin: '500px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible || !id) return;
    if (document.querySelector(`script[src="${EMBED_SCRIPT}"]`)) return;
    const el = document.createElement('script');
    el.src = EMBED_SCRIPT;
    el.async = true;
    document.body.appendChild(el);
  }, [visible, id]);

  if (!src || !id) return null;

  return (
    <div ref={holder}>
      {visible ? (
        <iframe
          src={src}
          name={`ya-form-${id}`}
          title="Форма заявки"
          loading="lazy"
          className="w-full border-0"
          style={{ minHeight: 760 }}
        />
      ) : (
        <div className="h-[560px] animate-pulse bg-steel-100" aria-hidden="true" />
      )}

      {/*
        Запасной путь на виду: встроенную форму может не пропустить
        расширение в браузере или корпоративный фильтр, и тогда на её месте
        остаётся пустая область. Заметная кнопка спасает сценарий.
      */}
      <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-steel-200 pt-5">
        <a
          href={applicationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-[2px] border border-steel-300 px-4 py-2.5 text-sm font-medium text-ink-900 transition-colors hover:border-ink-700 hover:bg-steel-50"
        >
          Открыть форму в новой вкладке
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M5 1.5h7.5V9M12.5 1.5L6 8M9 8.5v4H1.5V5h4" />
          </svg>
        </a>
        <p className="text-[13px] leading-relaxed text-steel-400">
          Если форма выше не отобразилась
        </p>
      </div>
    </div>
  );
}
