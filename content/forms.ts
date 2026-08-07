/**
 * Приём обращений с сайта.
 *
 * Сайт статический — собственного бэкенда нет. Единственное действие
 * посетителя: оставить номер телефона, чтобы ему перезвонили.
 * Номера принимает Яндекс Форма: она хранит ответы и шлёт уведомления
 * на почту.
 *
 * Как подключить:
 *  1. forms.yandex.ru → создать форму с ОДНИМ обязательным вопросом
 *     «Номер телефона» (тип ответа — телефон). Второе поле «Имя»
 *     можно добавить, но лучше оставить необязательным.
 *  2. Настройки формы → включить «Разрешить встраивание на сайт».
 *  3. «Поделиться» → скопировать ссылку вида
 *     https://forms.yandex.ru/u/689f0c1b2e3a4b5c6d7e8f90/
 *  4. Часть после /u/ вставить в поле id ниже.
 *
 * Пока id пустой, вместо формы показывается телефон компании —
 * сайт остаётся рабочим.
 */

export interface CallbackFormConfig {
  /** ID формы из ссылки forms.yandex.ru/u/<id>/ */
  id: string;
  /**
   * Имя переменной в Яндекс Форме, куда подставится страница, с которой
   * оставили номер. Удобно, чтобы понимать контекст обращения.
   * Задаётся в настройках вопроса («Переменная»). Необязательно.
   */
  sourceKey?: string;
}

export const callbackForm: CallbackFormConfig = {
  id: '',
  sourceKey: 'source',
};

/** Ссылка на форму для открытия в новой вкладке. */
export function formUrl(prefill?: Record<string, string>): string | null {
  if (!callbackForm.id) return null;
  const url = new URL(`https://forms.yandex.ru/u/${callbackForm.id}/`);
  if (prefill) {
    for (const [k, v] of Object.entries(prefill)) {
      if (v) url.searchParams.set(k, v);
    }
  }
  return url.toString();
}

/** Ссылка для встраивания в iframe. */
export function formEmbedUrl(prefill?: Record<string, string>): string | null {
  const base = formUrl(prefill);
  if (!base) return null;
  const url = new URL(base);
  url.searchParams.set('iframe', '1');
  return url.toString();
}
