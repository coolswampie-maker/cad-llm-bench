"""Прогон одной (model, task) через выбранный режим промпта.

standard (B, для статьи) — полностью standalone: LLM → код-блок → execute.run →
measure.measure_step. Не зависит от backend/.
product (A) — продакшн-промпт + парсер НейроИнженера (через backend), та же
сборка/замер standalone-компонентами.

Протокол: temperature 0.2, seed 42, 1 авто-ретрай при ошибке кода/парсинга.
Считает итерации, токены, latency, тип провала.
"""

from __future__ import annotations

import sys
import time
from pathlib import Path

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import llm        # noqa: E402
import extract    # noqa: E402
import execute    # noqa: E402
import measure    # noqa: E402


def run_one(model: str, prompt: str, out_dir: Path, *, mode: str = "standard",
            temperature: float = 0.2, seed: int | None = 42,
            timeout_s: float = 60.0, max_iters: int = 2) -> dict:
    """Никогда не бросает. Возвращает словарь с built/measurement/code/...
    failure_kind ∈ {None, llm_error, parse_error, refused, code_error, no_step, invalid_body}."""
    out: dict = {
        "model": model, "mode": mode, "prompt": prompt, "built": False,
        "measurement": None, "code": None, "clarification": None, "error": None,
        "failure_kind": None, "iterations": 0, "llm_seconds": 0.0,
        "prompt_tokens": 0, "completion_tokens": 0, "step_path": None,
    }
    Path(out_dir).mkdir(parents=True, exist_ok=True)
    hint, prior = "", ""
    t_llm = 0.0

    for it in range(1, max_iters + 1):
        out["iterations"] = it

        t0 = time.time()
        r = llm.call(model, prompt, mode=mode, temperature=temperature, seed=seed,
                     correction_hint=hint, prior_response=prior)
        t_llm += time.time() - t0
        out["prompt_tokens"] += r["prompt_tokens"]
        out["completion_tokens"] += r["completion_tokens"]
        if r["error"]:
            out["error"], out["failure_kind"] = f"llm: {r['error']}", "llm_error"
            break

        ex = extract.extract(mode, r["text"])
        if ex["error"]:
            hint, prior = ex["error"], r["text"]
            out["error"], out["failure_kind"] = f"parse: {ex['error']}", "parse_error"
            continue
        if ex["clarification"]:
            out["clarification"], out["failure_kind"] = ex["clarification"], "refused"
            break

        out["code"] = ex["code"]
        try:
            res = execute.run(ex["code"], out_dir, params=ex["params"], timeout_s=timeout_s)
        except (execute.CodeRejected, execute.ExecError) as e:
            hint, prior = str(e), r["text"]
            out["error"], out["failure_kind"] = f"code: {e}", "code_error"
            continue

        step = res.get("step")
        if not step or not Path(step).exists():
            hint, prior = "no STEP produced", r["text"]
            out["error"], out["failure_kind"] = "no STEP", "no_step"
            continue

        out["step_path"] = str(step)
        m = measure.measure_step(Path(step))
        out["measurement"] = m.to_dict()
        out["built"] = bool(m.is_valid) and (m.n_solids == 1)
        out["error"] = None
        out["failure_kind"] = None if out["built"] else "invalid_body"
        break

    out["llm_seconds"] = round(t_llm, 2)
    return out
