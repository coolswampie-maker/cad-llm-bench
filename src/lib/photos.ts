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

/**
 * Индекс всех загруженных фотографий: имя без расширения → путь к файлу.
 *
 * Имена приводятся к нижнему регистру, пробелы и подчёркивания заменяются
 * на дефис. Благодаря этому «Sklad Stellazhi.JPG» найдётся так же, как
 * «sklad-stellazhi.jpg» — при загрузке через веб-интерфейс это частая ситуация.
 */
let indexCache: Map<string, string> | null = null;

function normalize(name: string): string {
  return name.trim().toLowerCase().replace(/[\s_]+/g, '-');
}

function photoIndex(): Map<string, string> {
  // В режиме разработки индекс не кэшируем, чтобы новые файлы
  // подхватывались без перезапуска сервера
  if (indexCache && process.env.NODE_ENV === 'production') return indexCache;

  const map = new Map<string, string>();

  const walk = (dir: string, prefix: string) => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return; // каталога может не быть — это не ошибка
    }

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        walk(path.join(dir, entry.name), rel);
        continue;
      }

      const ext = path.extname(entry.name).toLowerCase();
      if (!EXTENSIONS.includes(ext)) continue;

      const key = normalize(rel.slice(0, rel.length - path.extname(rel).length));
      if (!map.has(key)) map.set(key, `/photos/${rel}`);
    }
  };

  walk(PHOTO_DIR, '');
  indexCache = map;
  return map;
}

/**
 * Ищет фотографию по имени (без расширения).
 * Можно передать несколько имён — вернётся первое найденное.
 */
export function findPhoto(name: string | string[]): string | null {
  const names = Array.isArray(name) ? name : [name];
  const idx = photoIndex();
  for (const n of names) {
    const hit = idx.get(normalize(n));
    if (hit) return hit;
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
  /** Запасные имена: используются, если основного файла ещё нет */
  alternates?: string[];
}

/** Реестр требуемых фотографий — техзадание на съёмку в одном месте. */
export const photoSlots = {
  hero: {
    name: 'hero',
    brief: 'Основной кадр: склад компании со стеллажами и продукцией либо крупный план чушек баббита',
    ratio: '21/9',
  },
  warehouseGeneral: {
    name: 'sklad-obshchiy-vid',
    brief: 'Общий вид склада: стеллажи, паллеты с продукцией, ворота',
    ratio: '3/2',
    alternates: ['sklad-zdanie'],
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
  warehouseIntake: {
    name: 'sklad-priemka',
    brief: 'Приёмка и учёт партии, подготовка к отгрузке',
    ratio: '3/2',
    alternates: ['sklad-upakovka'],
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
  babbitCrucible: {
    name: 'babbit-tigel',
    brief: 'Тигель с расплавом в печи — подготовка шихты',
    ratio: '4/3',
  },
  babbitSample: {
    name: 'babbit-proba',
    brief: 'Отбор пробы или образцы материала для анализа',
    ratio: '4/3',
  },
  babbitControl: {
    name: 'babbit-kontrol',
    brief: 'Контроль химического состава: анализ слитка прибором',
    ratio: '4/3',
  },
  babbitSet: {
    name: 'babbit-komplekt',
    brief: 'Вкладыш подшипника, чушки баббита и измерительный инструмент',
    ratio: '4/3',
  },
  babbitBearing: {
    name: 'babbit-vkladysh',
    brief: 'Вкладыш подшипника скольжения с залитым баббитом, крупный план',
    ratio: '4/3',
  },
  rolledMetal: {
    name: 'cvetnoy-prokat',
    brief: 'Цветной прокат: круг, лист, втулки — продукция компании',
    ratio: '4/3',
  },
} as const satisfies Record<string, PhotoSlot>;

export type PhotoSlotKey = keyof typeof photoSlots;

/**
 * Фотография конкретной марки.
 *
 * Своё фото для позиции кладётся в public/photos/products/<slug>.jpg —
 * например public/photos/products/babbit-b83.jpg. Если его нет,
 * подставляется общий кадр по категории.
 */
export function productPhotoSlot(slug: string, title: string, isBabbit: boolean): PhotoSlot {
  const fallback = isBabbit ? photoSlots.babbitIngots : photoSlots.rolledMetal;
  return {
    name: `products/${slug}`,
    brief: `${title} — фотография продукции. Необязательно: без неё используется общий кадр по категории`,
    ratio: '4/3',
    alternates: [fallback.name],
  };
}
