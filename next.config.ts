import type { NextConfig } from 'next';

// Для GitHub Pages на project-домене (user.github.io/<repo>) задайте
// NEXT_PUBLIC_BASE_PATH=/<repo>. Для своего домена — оставьте пустым.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const config: NextConfig = {
  // Полностью статическая сборка: на выходе каталог out/ с готовыми HTML.
  // Сервер (Node/PHP/БД) для работы сайта не нужен.
  output: 'export',
  trailingSlash: true,
  basePath: basePath || undefined,
  poweredByHeader: false,
  images: {
    // Статический экспорт не умеет оптимизировать картинки на лету
    unoptimized: true,
  },
};

export default config;
