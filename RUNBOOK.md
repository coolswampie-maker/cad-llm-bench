# RUNBOOK — что и как мы прогоняем

Файл прогона: какие детали, по какому протоколу, какой командой. Полная
таксономия — в [`SPEC.md`](SPEC.md); каркас статьи — в [`paper/DRAFT.md`](paper/DRAFT.md).

## Команды
```bash
# смоук-тест харнесса (без ключа; LLM_MODE=mock строит куб 20мм):
python benchmarks/runner.py --smoke

# реальный MVP-прогон (минимум для подачи: 3 модели × 5 задач × 5 прогонов ≈ $2–5):
OPENROUTER_API_KEY=sk-... python benchmarks/runner.py \
    --models anthropic/claude-sonnet-4-6 openai/gpt-4o qwen/qwen-2.5-coder-32b-instruct \
    --tasks smoke-cube P-01 R-cyl R-bushing F-bolt4 --runs 5

# полный прогон всех ready-задач, все модели из models.py:
OPENROUTER_API_KEY=sk-... python benchmarks/runner.py --runs 5
```
Протокол (фикс): temperature 0.2, seed 42, 5 прогонов, 1 авто-ретрай при
синтакс-ошибке. Результаты → `benchmarks/results/<timestamp>/leaderboard.md`.

## Текущий набор задач (`tasks.json`)
Статус `ready` — гоняется; остальные пропускаются до заливки реальных данных
(`--include-unready` чтобы включить).

| ID | Деталь | Кат. | Источник | Статус | Ключевые проверки |
|----|--------|------|----------|--------|-------------------|
| smoke-cube | Куб 20³ | primitive | синтетика | ready | bbox 20/20/20 |
| P-01 | Пластина 100×60×8, 4×Ø6.6 | prismatic | синтетика | ready | габариты, n_holes=4 |
| R-cyl | Цилиндр Ø30×50 | revolve | синтетика | ready | Ø30, h50 |
| R-bushing | Втулка Ø16/Ø8.2×20 | revolve | [статья: втулки/проставки](../backend/templates/blog/3d-model-vtulki-prostavki.html) | ready | Ø16, L20, bore |
| R-hexnut | Гайка AF17, h8, Ø10 | revolve | синтетика | ready | под ключ 17, bore |
| F-bolt4 | Фланец Ø80 t10, центр Ø30 + 4×Ø9 | flange | синтетика | ready | Ø80, n_holes=5 |
| R-01 | Болт M12×60 ГОСТ 7798 | revolve | ГОСТ 7798 | needs_gost_values | — |
| F-01 | Фланец DN50 PN16 ГОСТ 12820 | flange | ГОСТ 12820 | needs_gost_values | — |
| S-02 | Серия фланцев DN15–100 | series | ГОСТ 12820 | needs_table | — |
| D-01 | Вал по чертежу (2 вида) | drawing | чертёж-ассет | needs_drawing | — |

## Задачи из наших статей (план расширения — golden-эталоны)
Конкретные описания деталей берём дословно из примеров-`blockquote` в статьях
блога (реальные пользовательские запросы) и делаем для каждой **эталонное
решение CadQuery → golden STEP**. Источники:

| Деталь | Статья | Размеры |
|--------|--------|---------|
| Переходной фланец | [3d-model-flanca](../backend/templates/blog/3d-model-flanca.html) | Ø130, t12, 6×Ø11 на Ø100, центр Ø50, бурт Ø70×4 |
| Кольцевая прокладка | [3d-model-prokladki](../backend/templates/blog/3d-model-prokladki.html) | Ø180/Ø80, t2, 8×Ø14 на Ø150 |
| Опорная втулка с буртом | [3d-model-vtulki-prostavki](../backend/templates/blog/3d-model-vtulki-prostavki.html) | Ø20/Ø12, L25, бурт Ø26×4 |
| L-кронштейн | [3d-model-kronshteyna](../backend/templates/blog/3d-model-kronshteyna.html) | 80×60, ш50, t4, 4 отв., ребро |
| Г-кронштейн под датчик | [sozdat-3d-model-po-tekstu](../backend/templates/blog/sozdat-3d-model-po-tekstu.html) | 70×45×40, t5, 2×Ø9 + Ø18 |
| Прямозубая шестерня | [3d-model-shesterni](../backend/templates/blog/3d-model-shesterni.html) | m2 z24, ширина 10, Ø8 |
| Корпус под плату | [3d-model-korpusa-pod-platu](../backend/templates/blog/3d-model-korpusa-pod-platu.html) | внутр. 80×60×25, стенки 2.5 |

## Готовность к публикации (по критике)
- [ ] **Реальные числа** — нужен ключ OpenRouter, команда выше (≈вечер, $2–5).
- [~] **Публичный харнесс** — код есть (`pipeline/scoring/runner/measurement`),
      MIT + README; осталось вынести measure-скрипт в standalone и решить
      «продакшн-промпт vs публичный стандартный».
- [~] **Задачи как артефакты** — промпт + check-скрипт есть; **golden STEP**
      (эталонные решения) — в работе (`references/`), каждый эталон обязан
      проходить свои checks.
