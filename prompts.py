"""Два режима промпта для бенчмарка.

- mode="standard" (B, для СТАТЬИ): опубликованный нейтральный CadQuery-expert
  промпт. Не зависит от продукта, воспроизводим, академически честен. Модель
  возвращает один Python-код-блок, присваивающий тело переменной `result`.

- mode="product" (A, внутренний): продакшн-промпт НейроИнженера
  (SINGLE_MODEL_SYSTEM_PROMPT + build_single_model_context с рецептами). Меряет
  «модель внутри нашего продукта». Требует backend/. Дельта A−B = вклад
  продуктового слоя (отдельный результат для статьи).
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

# ── Режим B: опубликованный стандартный промпт ──────────────────────────────
STANDARD_SYSTEM_PROMPT = """You are an expert mechanical CAD engineer who writes CadQuery (Python) to build parametric solid models.

Given a part description, output ONE Python code block that builds the part with CadQuery and assigns the final solid to a variable named `result`.

Rules:
- Use only `cadquery` (imported as `cq`) and the Python standard library `math`. No file I/O, no other imports.
- All dimensions are in millimetres. Follow the description exactly: every stated size, hole, count, chamfer and feature.
- `result` must be a single connected solid. Combine bodies with `.union(...)`; never leave separate solids.
- Through-holes must be cut all the way through (real holes), not blind pockets, unless the description says otherwise.
- Do not call `show_object`, do not export, do not read/write files — only assign `result`.
- Output ONLY one fenced Python code block (```python ... ```), with no prose before or after.
"""

_MOCK_STANDARD = "```python\nimport cadquery as cq\nresult = cq.Workplane('XY').box(20, 20, 20)\n```"


def _backend_on_path() -> None:
    bk = Path(__file__).resolve().parents[1] / "backend"
    if str(bk) not in sys.path:
        sys.path.insert(0, str(bk))


def build_messages(mode: str, prompt: str, correction_hint: str = "",
                   prior_response: str = "") -> tuple[str, str]:
    """Вернуть (system, user) для выбранного режима."""
    if mode == "product":
        _backend_on_path()
        import llm_client as lc
        system = lc.SINGLE_MODEL_SYSTEM_PROMPT
        user = lc.build_single_model_context([{"role": "user", "content": prompt}],
                                             prompt, auto_improve=False)
        if correction_hint and prior_response:
            user += ("\n\n## Предыдущая попытка отклонена\n\n"
                     f"Ошибка: {correction_hint}\n\nПрошлый ответ:\n---\n"
                     + prior_response.strip()[:4000]
                     + "\n---\n\nИсправь. Верни корректный <part-update>.")
        return system, user

    # mode == "standard"
    user = f"Part description:\n{prompt}"
    if correction_hint and prior_response:
        user += (f"\n\nYour previous attempt failed with: {correction_hint}\n"
                 "Previous code:\n```python\n" + prior_response.strip()[:4000]
                 + "\n```\nFix it. Output one corrected ```python code block "
                   "assigning `result`.")
    return STANDARD_SYSTEM_PROMPT, user


def mock_response(mode: str, prompt: str) -> str:
    """Заглушка под режим (для --smoke без ключа)."""
    if mode == "product":
        _backend_on_path()
        import llm_client as lc
        return lc._pick_mock_response("", prompt)
    return _MOCK_STANDARD
