"""Headless обёртка над продакшн-конвейером генерации детали.

Гоняет ОДИН (model, prompt) по нижнему пути, который НЕ тянет веб-слой
(web_helpers/auth/bcrypt/БД):

    описание → llm_client.generate_single_model_update  (LLM пишет CadQuery)
             → part_update_parser.parse_part_update      (XML → код + параметры)
             → part_executor.run_and_export              (код → STEP/STL через OCC)
             → measurement.measure_step                  (объективный замер геометрии)

Модель меняется подменой llm_client.OPENROUTER_MODEL перед вызовом — она
читается в момент запроса, поэтому продакшн-код трогать не нужно. Это режим
«модель в один проход» (без advice-петли и ретраев) — самый честный замер
сырой способности модели писать производственный CAD.
"""

from __future__ import annotations

import contextlib
import os
import sys
import time
from pathlib import Path

# backend/ на путь импорта
_BACKEND = Path(__file__).resolve().parents[1] / "backend"
if str(_BACKEND) not in sys.path:
    sys.path.insert(0, str(_BACKEND))

# Локальный бенчмарк гоняет наш же код на нашей машине — inprocess-сборка
# надёжнее subprocess-песочницы с rlimit'ами (и на macOS не душит потоки OCC).
# На результат (геометрию STEP) режим песочницы не влияет, только на изоляцию.
os.environ.setdefault("SANDBOX_MODE", "inprocess")

import llm_client                       # noqa: E402
import part_update_parser as _parser    # noqa: E402
import part_executor                    # noqa: E402
import measurement                      # noqa: E402


@contextlib.contextmanager
def use_model(model: str):
    """Временно подменить модель OpenRouter на время одного прогона."""
    prev = llm_client.OPENROUTER_MODEL
    llm_client.OPENROUTER_MODEL = model
    try:
        yield
    finally:
        llm_client.OPENROUTER_MODEL = prev


def run_one(model: str, prompt: str, out_dir: Path, timeout_s: float = 60.0) -> dict:
    """Прогнать одну задачу одной моделью. Никогда не бросает — все сбои
    кладёт в поле `error`, чтобы один провал не валил весь прогон.

    Возвращает:
        model, prompt, built (bool), measurement (dict|None), code (str|None),
        clarification (str|None), error (str|None), llm_seconds, build_seconds,
        step_path (str|None).
    """
    out: dict = {
        "model": model, "prompt": prompt, "built": False, "measurement": None,
        "code": None, "clarification": None, "error": None,
        "llm_seconds": None, "build_seconds": None, "step_path": None,
    }
    out_dir.mkdir(parents=True, exist_ok=True)
    messages = [{"role": "user", "content": prompt}]

    # 1) LLM → сырой XML
    try:
        t0 = time.time()
        with use_model(model):
            raw = llm_client.generate_single_model_update(messages, auto_improve=False)
        out["llm_seconds"] = round(time.time() - t0, 2)
    except Exception as e:  # noqa: BLE001
        out["error"] = f"llm: {type(e).__name__}: {e}"
        return out

    # 2) XML → код + параметры
    try:
        parsed = _parser.parse_part_update(raw)
    except Exception as e:  # noqa: BLE001
        out["error"] = f"parse: {type(e).__name__}: {e}"
        return out

    if parsed.clarification_needed:
        out["clarification"] = parsed.clarification_needed
        return out
    if parsed.part is None:
        out["error"] = "no part in response"
        return out

    out["code"] = parsed.part.code
    params = {name: spec.value for name, spec in (parsed.new_parameters or {}).items()}

    # 3) код → STEP/STL
    try:
        t0 = time.time()
        res = part_executor.run_and_export(parsed.part.code, params, out_dir, timeout_s=timeout_s)
        out["build_seconds"] = round(time.time() - t0, 2)
    except Exception as e:  # noqa: BLE001
        out["error"] = f"build: {type(e).__name__}: {e}"
        return out

    step = res.get("step")
    if not step or not Path(step).exists():
        out["error"] = "build produced no STEP"
        return out
    out["step_path"] = str(step)

    # 4) объективный замер геометрии
    m = measurement.measure_step(Path(step))
    out["measurement"] = m.to_dict()
    out["built"] = bool(m.is_valid) and (m.n_solids == 1)
    return out
