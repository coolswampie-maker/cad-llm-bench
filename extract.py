"""Разбор ответа модели → исполняемый CadQuery-код, по режиму.

- standard (B): достаём первый Python-код-блок (```python ... ```), иначе весь текст.
- product (A): парсим <part-update> XML продакшн-парсером (backend), берём код+параметры.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

_CODE_FENCE = re.compile(r"```(?:python|py)?\s*(.*?)```", re.S | re.I)


def _backend_on_path() -> None:
    bk = Path(__file__).resolve().parents[1] / "backend"
    if str(bk) not in sys.path:
        sys.path.insert(0, str(bk))


def extract(mode: str, text: str) -> dict:
    """Вернуть {code, params, clarification, error} (любое поле может быть None)."""
    if mode == "product":
        _backend_on_path()
        import part_update_parser as _p
        try:
            parsed = _p.parse_part_update(text)
        except Exception as e:  # noqa: BLE001
            return {"code": None, "params": None, "clarification": None,
                    "error": f"{type(e).__name__}: {e}"}
        if parsed.clarification_needed:
            return {"code": None, "params": None,
                    "clarification": parsed.clarification_needed, "error": None}
        if parsed.part is None:
            return {"code": None, "params": None, "clarification": None,
                    "error": "no <part> in response"}
        params = {n: s.value for n, s in (parsed.new_parameters or {}).items()}
        return {"code": parsed.part.code, "params": params,
                "clarification": None, "error": None}

    # standard
    m = _CODE_FENCE.search(text)
    code = (m.group(1) if m else text).strip()
    if not code:
        return {"code": None, "params": None, "clarification": None,
                "error": "empty output"}
    return {"code": code, "params": None, "clarification": None, "error": None}
