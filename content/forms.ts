/**
 * Интеграция с Яндекс Формами.
 *
 * Сайт статический — собственного бэкенда нет, поэтому все заявки
 * принимаются Яндекс Формами: они же хранят ответы, шлют уведомления
 * на почту и принимают вложения (спецификации, протоколы анализа, фото).
 *
 * Как подключить:
 *  1. forms.yandex.ru → создать форму → «Поделиться» → скопировать ссылку
 *     вида https://forms.yandex.ru/u/689f0c1b2e3a4b5c6d7e8f90/
 *  2. Идентификатор — это часть после /u/. Вставьте его в поле id ниже.
 *  3. В настройках формы включите «Разрешить встраивание на сайт».
 *  4. Для предзаполнения: в вопросе формы задайте «Переменную» (например
 *     product) и укажите её имя в prefillKeys — сайт подставит туда марку
 *     и страницу, с которой пришёл посетитель.
 */

export type FormKey = 'general' | 'quote' | 'babbit' | 'remelting';

export interface YandexFormConfig {
  /** ID формы из ссылки forms.yandex.ru/u/<id>/ */
  id: string;
  /** Заголовок над формой */
  title: string;
  /** Пояснение под заголовком */
  note?: string;
  /** Имена переменных в Яндекс Форме для автоподстановки контекста */
  prefillKeys?: {
    /** Куда подставить наименование/марку продукции */
    product?: string;
    /** Куда подставить URL страницы-источника */
    source?: string;
  };
}

/** Незаполненный ID — вместо формы выводится понятная заглушка с контактами. */
export const FORM_ID_PLACEHOLDER = '';

export const forms: Record<FormKey, YandexFormConfig> = {
  /** Общая заявка (п. 17 ТЗ): имя, компания, телефон, email, текст, файл */
  general: {
    id: FORM_ID_PLACEHOLDER,
    title: 'Запрос в компанию',
    note: 'Ответим в рабочее время. К заявке можно приложить файл.',
    prefillKeys: { source: 'source' },
  },

  /** Запрос КП: продукция, марка, объём, сроки, контакты, спецификация */
  quote: {
    id: FORM_ID_PLACEHOLDER,
    title: 'Запрос коммерческого предложения',
    note: 'Укажите марку, объём и требуемые сроки — подготовим предложение. Можно приложить спецификацию.',
    prefillKeys: { product: 'product', source: 'source' },
  },

  /** Запрос по баббиту: марка, объём, описание задачи, анализ, файлы */
  babbit: {
    id: FORM_ID_PLACEHOLDER,
    title: 'Запрос по баббиту',
    note: 'Опишите задачу и приложите результаты химического анализа, если они есть.',
    prefillKeys: { product: 'product', source: 'source' },
  },

  /** Оценка материала под переплавку: состав, объём, документы, фото */
  remelting: {
    id: FORM_ID_PLACEHOLDER,
    title: 'Отправить баббит на оценку',
    note: 'Приложите протокол анализа, паспорт или фотографию материала — специалист оценит возможность переработки.',
    prefillKeys: { source: 'source' },
  },
};

/** Ссылка на форму для открытия в новой вкладке (запасной вариант к iframe). */
export function formUrl(cfg: YandexFormConfig, prefill?: Record<string, string>): string | null {
  if (!cfg.id) return null;
  const url = new URL(`https://forms.yandex.ru/u/${cfg.id}/`);
  if (prefill) {
    for (const [k, v] of Object.entries(prefill)) {
      if (v) url.searchParams.set(k, v);
    }
  }
  return url.toString();
}

/** Ссылка для встраивания в iframe. */
export function formEmbedUrl(cfg: YandexFormConfig, prefill?: Record<string, string>): string | null {
  const base = formUrl(cfg, prefill);
  if (!base) return null;
  const url = new URL(base);
  url.searchParams.set('iframe', '1');
  return url.toString();
}
