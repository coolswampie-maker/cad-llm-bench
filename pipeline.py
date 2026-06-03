"""Headless обёртка над продакшн-конвейером генерации детали.

Гоняет ОДИН (model, prompt) по нижнему пути (без веб-слоя/БД):

    описание → benchmarks.llm.call          (LLM пишет CadQuery, temp/seed/токены)
             → part_update_parser           (XML → код + параметры)
             → part_executor.run_and_export (код → STEP/STL через OCC)
             → measurement.measure_step      (объективный замер геометрии)

Протокол по спеке: temperature 0.2, seed 42, 1 авто-ретрай при синтаксической/
парсинг-ошибке (2-й провал = fail). Считает итерации, токены (→ стоимость),
latency и тип провала.
"""

from __future__ import annotations

import os
import sys
import time
from pathlib import Path

_HERE = Path(__file__).resolve().parent
_BACKEND = _HERE.parents[0] / "backend"
for p in (str(_HERE), str(_BACKEND)):
    if p not in sys.path:
        sys.path.insert(0, p)

# Локальный бенчмарк — inprocess-сборка надёжнее subprocess-песочницы с rlimit'ами
# (на macOS не душит потоки OCC). На геометрию STEP режим не влияет.
os.environ.setdefault("SANDBOX_MODE", "inprocess")

import llm as _llm                      # noqa: E402  (benchmarks/llm.py)
import part_update_parser as _parser    # noqa: E402
import part_executor                    # noqa: E402
import measurement                      # noqa: E402


def run_one(model: str, prompt: str, out_dir: Path, *, temperature: float = 0.2,
            seed: int | None = 42, timeout_s: float = 60.0, max_iters: int = 2) -> dict:
    """Прогнать одну задачу одной моделью. Никогда не бросает.

    Возвращает: model, prompt, built, measurement, code, clarification, error,
    failure_kind, iterations, llm_seconds, prompt_tokens, completion_tokens, step_path.

    failure_kind ∈ {None, llm_error, parse_error, refused, code_error, no_step,
    invalid_body}. «wrong_geometry» определяется уже скорингом (деталь собралась,
    но размеры не в допуске).
    """
    out: dict = {
        "model": model, "prompt": prompt, "built": False, "measurement": None,
        "code": None, "clarification": None, "error": None, "failure_kind": None,
        "iterations": 0, "llm_seconds": 0.0, "prompt_tokens": 0,
        "completion_tokens": 0, "step_path": None,
    }
    out_dir.mkdir(parents=True, exist_ok=True)

    hint, prior = "", ""
    t_llm = 0.0

    for it in range(1, max_iters + 1):
        out["iterations"] = it

        t0 = time.time()
        r = _llm.call(model, prompt, temperature=temperature, seed=seed,
                      correction_hint=hint, prior_response=prior)
        t_llm += time.time() - t0
        out["prompt_tokens"] += r["prompt_tokens"]
        out["completion_tokens"] += r["completion_tokens"]
        if r["error"]:
            out["error"] = f"llm: {r['error']}"
            out["failure_kind"] = "llm_error"
            break
        raw = r["text"]

        # XML → код
        try:
            parsed = _parser.parse_part_update(raw)
        except Exception as e:  # noqa: BLE001
            hint, prior = f"{type(e).__name__}: {e}", raw
            out["error"], out["failure_kind"] = f"parse: {e}", "parse_error"
            continue  # ретрай

        if parsed.clarification_needed:
            out["clarification"] = parsed.clarification_needed
            out["failure_kind"] = "refused"
            break
        if parsed.part is None:
            hint, prior = "в ответе нет <part>", raw
            out["error"], out["failure_kind"] = "no part", "parse_error"
            continue

        out["code"] = parsed.part.code
        params = {name: spec.value for name, spec in (parsed.new_parameters or {}).items()}

        # код → STEP
        try:
            res = part_executor.run_and_export(parsed.part.code, params, out_dir, timeout_s=timeout_s)
        except Exception as e:  # noqa: BLE001
            hint, prior = f"{type(e).__name__}: {e}", raw
            out["error"], out["failure_kind"] = f"build: {e}", "code_error"
            continue  # ретрай

        step = res.get("step")
        if not step or not Path(step).exists():
            hint, prior = "сборка не дала STEP", raw
            out["error"], out["failure_kind"] = "no STEP", "no_step"
            continue

        # успех — замер
        out["step_path"] = str(step)
        m = measurement.measure_step(Path(step))
        out["measurement"] = m.to_dict()
        out["built"] = bool(m.is_valid) and (m.n_solids == 1)
        out["error"] = None
        out["failure_kind"] = None if out["built"] else "invalid_body"
        break

    out["llm_seconds"] = round(t_llm, 2)
    return out
