"""Контролируемый вызов модели для бенчмарка.

Строит ТОТ ЖЕ продакшн-промпт, что и НейроИнженер (SINGLE_MODEL_SYSTEM_PROMPT +
build_single_model_context из llm_client — с подмешиванием рецептов), но делает
СВОЙ вызов OpenRouter с фиксированными temperature/seed и возвращает токены
(для стоимости). Продакшн-код не трогаем.

Так бенчмарк меряет модель ровно в тех условиях, в которых она работает внутри
продукта, но с воспроизводимым протоколом (temp 0.2, seed 42) и учётом стоимости.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

_BACKEND = Path(__file__).resolve().parents[1] / "backend"
if str(_BACKEND) not in sys.path:
    sys.path.insert(0, str(_BACKEND))

import llm_client as _lc  # noqa: E402


def build_messages(prompt: str, correction_hint: str = "", prior_response: str = "") -> tuple[str, str]:
    """Собрать (system, user) ровно как в продакшн-пути одиночной модели."""
    msgs = [{"role": "user", "content": prompt}]
    user_ctx = _lc.build_single_model_context(msgs, prompt, auto_improve=False)
    if correction_hint and prior_response:
        user_ctx += (
            "\n\n## Предыдущая попытка отклонена\n\n"
            f"Ошибка: {correction_hint}\n\nТвой прошлый ответ:\n---\n"
            + prior_response.strip()[:4000]
            + "\n---\n\nИсправь. Верни корректный <part-update>, ничего вне него."
        )
    return _lc.SINGLE_MODEL_SYSTEM_PROMPT, user_ctx


def call(model: str, prompt: str, *, temperature: float = 0.2, seed: int | None = 42,
         correction_hint: str = "", prior_response: str = "", timeout_s: float = 90.0) -> dict:
    """Вернуть {text, prompt_tokens, completion_tokens, error}. Никогда не бросает."""
    system, user = build_messages(prompt, correction_hint, prior_response)

    # Mock-режим: переиспользуем заглушку llm_client (куб 20мм) — для смоук-теста.
    if os.environ.get("LLM_MODE", "real").lower() == "mock":
        return {"text": _lc._pick_mock_response(user, prompt),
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
        kwargs["seed"] = seed  # OpenRouter прокинет провайдеру, если тот поддерживает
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
