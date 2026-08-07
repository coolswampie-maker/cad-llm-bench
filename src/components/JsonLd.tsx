/** Вставка микроразметки JSON-LD (п. 22 ТЗ). */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // Данные формируются на этапе сборки из файлов проекта
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
