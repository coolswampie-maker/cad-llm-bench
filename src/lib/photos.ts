import fs from 'node:fs';
import path from 'node:path';

/**
 * Работа с фотографиями компании.
 *
 * П. 18–19 ТЗ: на сайте используются ТОЛЬКО реальные фотографии компании.
 * Стоковые изображения (люди в касках, чужие металлургические цеха)
 * не применяются принципиально.
 *
 * Пока реального файла нет, на его месте выводится техническая заглушка
 * с описанием нужного кадра. Положите файл с соответствующим именем
 * в public/photos/ — при следующей сборке он подставится автоматически.
 */

const PHOTO_DIR = path.join(process.cwd(), 'public', 'photos');
const EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];

/** Ищет файл public/photos/<name>.<ext>. Возвращает путь от корня сайта. */
export function findPhoto(name: string): string | null {
  for (const ext of EXTENSIONS) {
    const candidate = path.join(PHOTO_DIR, `${name}${ext}`);
    try {
      if (fs.existsSync(candidate)) return `/photos/${name}${ext}`;
    } catch {
      // каталога может не быть на раннем этапе — это не ошибка
    }
  }
  return null;
}

export interface PhotoSlot {
  /** Имя файла без расширения: public/photos/<name>.jpg */
  name: string;
  /** Что должно быть на кадре — подсказка для фотосъёмки и alt по умолчанию */
  brief: string;
  /** Пропорции кадра */
  ratio?: '16/9' | '4/3' | '3/2' | '1/1' | '21/9';
}

/** Реестр требуемых фотографий — техзадание на съёмку в одном месте. */
export const photoSlots = {
  hero: {
    name: 'hero',
    brief: 'Основной кадр: склад компании со стеллажами и продукцией либо крупный план чушек баббита',
    ratio: '21/9',
  },
  warehouseBuilding: {
    name: 'sklad-zdanie',
    brief: 'Здание склада снаружи, общий план',
    ratio: '3/2',
  },
  warehouseRacks: {
    name: 'sklad-stellazhi',
    brief: 'Стеллажи с продукцией внутри склада',
    ratio: '3/2',
  },
  warehouseLoading: {
    name: 'sklad-pogruzka',
    brief: 'Погрузка продукции, работа погрузчика',
    ratio: '3/2',
  },
  warehousePacking: {
    name: 'sklad-upakovka',
    brief: 'Упаковка и маркировка партии перед отгрузкой',
    ratio: '3/2',
  },
  babbitIngots: {
    name: 'babbit-chushki',
    brief: 'Чушки баббита с маркировкой, крупный план',
    ratio: '4/3',
  },
  babbitMelt: {
    name: 'babbit-pereplavka',
    brief: 'Работа с материалом: расплав, разливка или подготовка шихты',
    ratio: '4/3',
  },
  babbitSample: {
    name: 'babbit-proba',
    brief: 'Отбор пробы или образцы материала для анализа',
    ratio: '4/3',
  },
  rolledMetal: {
    name: 'cvetnoy-prokat',
    brief: 'Цветной прокат: круг, лист, втулки — продукция компании',
    ratio: '4/3',
  },
} as const satisfies Record<string, PhotoSlot>;

export type PhotoSlotKey = keyof typeof photoSlots;
