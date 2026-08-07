'use client';

import { useEffect, useState } from 'react';
import { YandexForm } from './YandexForm';
import type { FormKey } from '~/content/forms';

interface Tab {
  key: FormKey;
  hash: string;
  label: string;
  note: string;
}

/** Контекстные формы заявок (п. 17 ТЗ). */
const tabs: Tab[] = [
  {
    key: 'quote',
    hash: 'kp',
    label: 'Коммерческое предложение',
    note: 'Продукция, марка, объём, сроки, контактные данные, спецификация',
  },
  {
    key: 'babbit',
    hash: 'babbit',
    label: 'Запрос по баббиту',
    note: 'Имеющаяся и предполагаемая марка, объём, описание проблемы, результаты анализа',
  },
  {
    key: 'general',
    hash: 'obshchaya',
    label: 'Общая заявка',
    note: 'Имя, компания, телефон, e-mail, текст запроса, файл',
  },
];

export function RequestTabs() {
  const [active, setActive] = useState<Tab>(tabs[0]);

  // Прямые ссылки вида /zayavka/#babbit открывают нужную форму
  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.replace('#', '');
      const found = tabs.find((t) => t.hash === h);
      if (found) setActive(found);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const select = (tab: Tab) => {
    setActive(tab);
    if (typeof history !== 'undefined') {
      history.replaceState(null, '', `#${tab.hash}`);
    }
  };

  return (
    <div>
      <div role="tablist" aria-label="Тип заявки" className="grid gap-px sm:grid-cols-3">
        {tabs.map((tab) => {
          const isActive = tab.key === active.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`tab-${tab.hash}`}
              aria-selected={isActive}
              aria-controls="form-panel"
              onClick={() => select(tab)}
              className={`flex flex-col items-start p-5 text-left outline outline-1 transition-colors ${
                isActive
                  ? 'bg-ink-900 text-white outline-ink-900'
                  : 'bg-white text-ink-900 outline-steel-200 hover:outline-ink-700'
              }`}
            >
              <span className="text-[15px] font-semibold">{tab.label}</span>
              <span className={`mt-1.5 text-[13px] leading-snug ${isActive ? 'text-steel-400' : 'text-steel-500'}`}>
                {tab.note}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="form-panel"
        role="tabpanel"
        aria-labelledby={`tab-${active.hash}`}
        className="mt-8 border border-steel-200 bg-white p-6 sm:p-8"
      >
        {/* key заставляет перемонтировать iframe при смене вкладки */}
        <YandexForm key={active.key} form={active.key} compact />
      </div>
    </div>
  );
}
