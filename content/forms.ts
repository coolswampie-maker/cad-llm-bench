/**
 * Приём обращений с сайта.
 *
 * Сайт статический — собственного бэкенда нет. Заявки принимает
 * Яндекс Форма: она хранит ответы, шлёт уведомления на почту
 * и принимает вложения (спецификации, протоколы анализа, фото).
 *
 * На сайте стоит кнопка, которая открывает форму в новой вкладке.
 * Так надёжнее встраивания: форма не зависит от блокировщиков
 * и не замедляет загрузку страниц.
 *
 * Готовый текст формы со всеми вопросами — в docs/forma-zayavki.md
 */

/**
 * Полная ссылка на форму вида
 * https://forms.yandex.ru/u/689f0c1b2e3a4b5c6d7e8f90/
 *
 * Пока поле пустое, кнопка «Оставить заявку» не выводится,
 * а в блоках связи остаётся телефон.
 */
export const applicationUrl = '';

/**
 * Необязательно: имя «Переменной» скрытого вопроса в Яндекс Форме,
 * куда подставится марка и адрес страницы-источника.
 * Пусто — контекст не передаётся.
 */
export const contextParam = '';

/** Есть ли куда вести кнопку. */
export const hasApplicationForm = (): boolean => applicationUrl.trim().length > 0;

/**
 * Ссылка на форму с подставленным контекстом.
 * context — например «Баббит Б83 (ГОСТ 1320-74)» или «Переплавка баббита».
 */
export function applicationLink(context?: string): string | null {
  const base = applicationUrl.trim();
  if (!base) return null;
  if (!contextParam || !context) return base;

  try {
    const url = new URL(base);
    url.searchParams.set(contextParam, context);
    return url.toString();
  } catch {
    // Некорректная ссылка не должна ломать сборку
    return base;
  }
}
