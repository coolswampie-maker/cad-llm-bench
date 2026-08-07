import { marked } from 'marked';

marked.setOptions({ gfm: true, breaks: false });

/**
 * Рендер markdown в HTML на этапе сборки.
 * Контент берётся только из файлов репозитория (не из пользовательского
 * ввода), поэтому дополнительная санитизация не требуется.
 */
export function md(source: string): string {
  return marked.parse(source, { async: false });
}
