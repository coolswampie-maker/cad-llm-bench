"""Контролируемый вызов модели для бенчмарка (по режиму промпта).

Собирает (system, user) через prompts.build_messages(mode, ...) и делает вызов
OpenRouter с фиксированными temperature/seed, возвращая токены (для стоимости).
mode="standard" — публичный нейтральный промпт (для статьи); mode="product" —
продакшн-промпт НейроИнженера.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import prompts  # noqa: E402


def call(model: str, prompt: str, *, mode: str = "standard", temperature: float = 0.2,
         seed: int | None = 42, correction_hint: str = "", prior_response: str = "",
         timeout_s: float = 90.0) -> dict:
    """Вернуть {text, prompt_tokens, completion_tokens, error}. Не бросает."""
    system, user = prompts.build_messages(mode, prompt, correction_hint, prior_response)

    if os.environ.get("LLM_MODE", "real").lower() == "mock":
        return {"text": prompts.mock_response(mode, prompt),
                "prompt_tokens": 0, "completion_tokens": 0, "error": None}

    api_key = os.getenv("OPENROUTER_API_KEY")
    if not api_key:
        return {"text": "", "prompt_tokens": 0, "completion_tokens": 0,
                "error": "OPENROUTER_API_KEY не задан"}

    import httpx
    from openai import OpenAI

    client = OpenAI(
        base_url="https://openrouter.ai/api/v1",
        api_key=api_key,
        http_client=httpx.Client(timeout=httpx.Timeout(connect=15.0, read=timeout_s, write=20.0, pool=5.0)),
        timeout=timeout_s,
    )
    kwargs: dict = {
        "model": model,
        "messages": [{"role": "system", "content": system},
                     {"role": "user", "content": user}],
        "temperature": temperature,
    }
    if seed is not None:
        kwargs["seed"] = seed
    try:
        resp = client.chat.completions.create(**kwargs)
    except Exception as e:  # noqa: BLE001
        return {"text": "", "prompt_tokens": 0, "completion_tokens": 0,
                "error": f"{type(e).__name__}: {e}"}

    u = getattr(resp, "usage", None)
    return {
        "text": (resp.choices[0].message.content or "").strip(),
        "prompt_tokens": getattr(u, "prompt_tokens", 0) or 0,
        "completion_tokens": getattr(u, "completion_tokens", 0) or 0,
        "error": None,
    }
