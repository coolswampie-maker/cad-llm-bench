"""Standalone-исполнитель CadQuery → STEP/STL (для публичного режима B).

Зависит только от cadquery. Берёт строку Python-кода, который присваивает
итоговое тело переменной `result`, исполняет его в ограниченном пространстве
имён и экспортирует STEP+STL. Перед исполнением — статическая AST-проверка на
опасные импорты/вызовы (тот же класс защиты, что в продукте).

Не песочница уровня ОС: бенчмарк гоняет свой код на своей машине. Для строгой
изоляции в проде используется subprocess+rlimit (backend/part_executor_subprocess).
"""

from __future__ import annotations

import ast
import math
from pathlib import Path
from typing import Any


class CodeRejected(Exception):
    pass


class ExecError(Exception):
    pass


# Разрешённые к импорту модули (всё остальное — отказ).
_ALLOWED_IMPORTS = {"cadquery", "cq", "math"}
# Запрещённые имена/атрибуты.
_FORBIDDEN_NAMES = {"eval", "exec", "compile", "open", "__import__", "input",
                    "globals", "locals", "vars", "getattr", "setattr", "delattr"}


def _static_check(code: str) -> None:
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        raise CodeRejected(f"SyntaxError: {e}") from e
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for a in node.names:
                if a.name.split(".")[0] not in _ALLOWED_IMPORTS:
                    raise CodeRejected(f"import запрещён: {a.name}")
        elif isinstance(node, ast.ImportFrom):
            if (node.module or "").split(".")[0] not in _ALLOWED_IMPORTS:
                raise CodeRejected(f"from-import запрещён: {node.module}")
        elif isinstance(node, ast.Attribute):
            if isinstance(node.attr, str) and node.attr.startswith("__"):
                raise CodeRejected(f"доступ к dunder запрещён: {node.attr}")
        elif isinstance(node, ast.Name) and node.id in _FORBIDDEN_NAMES:
            raise CodeRejected(f"имя запрещено: {node.id}")


def run(code: str, out_dir: Path, *, params: dict[str, Any] | None = None,
        timeout_s: float = 60.0) -> dict:
    """Исполнить код, экспортировать STEP+STL. Вернуть {step, stl, duration_seconds}.
    Бросает CodeRejected (статика) / ExecError (рантайм/нет result)."""
    import time
    import cadquery as cq

    _static_check(code)
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    g: dict[str, Any] = {"cq": cq, "cadquery": cq, "math": math}
    if params is not None:
        g["params"] = params
        # Продакшн-код (режим A) ссылается на параметры и как на верхнеуровневые
        # имена (cube_side, …), и через params[...] — поддерживаем оба.
        for k, v in params.items():
            if isinstance(k, str) and k.isidentifier():
                g.setdefault(k, v)

    # Мягкий таймаут на POSIX (на Windows просто исполняем без него).
    t0 = time.time()
    try:
        import signal

        def _alarm(_s, _f):
            raise ExecError(f"timeout {timeout_s}s")
        old = signal.signal(signal.SIGALRM, _alarm)
        signal.setitimer(signal.ITIMER_REAL, timeout_s)
    except Exception:  # noqa: BLE001
        old = None

    try:
        exec(compile(code, "<model>", "exec"), g)  # noqa: S102
    except CodeRejected:
        raise
    except Exception as e:  # noqa: BLE001
        raise ExecError(f"{type(e).__name__}: {e}") from e
    finally:
        if old is not None:
            try:
                import signal
                signal.setitimer(signal.ITIMER_REAL, 0)
                signal.signal(signal.SIGALRM, old)
            except Exception:  # noqa: BLE001
                pass

    result = g.get("result")
    if result is None:
        raise ExecError("код не присвоил переменную `result`")

    step = out_dir / "model.step"
    stl = out_dir / "model.stl"
    try:
        cq.exporters.export(result, str(step))
        cq.exporters.export(result, str(stl))
    except Exception as e:  # noqa: BLE001
        raise ExecError(f"export failed: {type(e).__name__}: {e}") from e
    return {"step": step, "stl": stl, "duration_seconds": round(time.time() - t0, 2)}
