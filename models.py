"""Модели под тест — OpenRouter-слаги + метаданные для лидерборда и decision map.

Деление proprietary / oss соответствует бизнес-вопросу: proprietary нельзя
on-prem (ИБ), oss — можно. `vram_gb` — прикидка под on-prem (GPU ≤80GB).
`price_in/out` — $ за 1M токенов (сверь на openrouter.ai/models перед прогоном —
цены и слаги меняются). on_prem: True (влезает в 1×80GB), "borderline" (нужны
2×80GB или int4-квантизация), False (только облако).
"""

MODELS = [
    # ── Проприетарные (только облако) ──
    {"id": "anthropic/claude-opus-4.1",          "label": "Claude Opus 4",   "cls": "proprietary", "size_b": None, "vram_gb": None, "on_prem": False, "price_in": 15.0, "price_out": 75.0},
    {"id": "anthropic/claude-sonnet-4-6",        "label": "Claude Sonnet 4", "cls": "proprietary", "size_b": None, "vram_gb": None, "on_prem": False, "price_in": 3.0,  "price_out": 15.0},
    {"id": "openai/gpt-4o",                       "label": "GPT-4o",          "cls": "proprietary", "size_b": None, "vram_gb": None, "on_prem": False, "price_in": 2.5,  "price_out": 10.0},
    {"id": "openai/o3",                           "label": "o3",              "cls": "proprietary", "size_b": None, "vram_gb": None, "on_prem": False, "price_in": 2.0,  "price_out": 8.0},
    {"id": "google/gemini-2.5-pro",               "label": "Gemini 2.5 Pro",  "cls": "proprietary", "size_b": None, "vram_gb": None, "on_prem": False, "price_in": 1.25, "price_out": 10.0},

    # ── Open-source (можно on-prem) ──
    {"id": "qwen/qwen3-32b",                      "label": "Qwen3-32B",                "cls": "oss", "size_b": 32, "vram_gb": 70,  "on_prem": True,         "price_in": 0.0, "price_out": 0.0},
    {"id": "qwen/qwen-2.5-coder-32b-instruct",    "label": "Qwen2.5-Coder-32B",        "cls": "oss", "size_b": 32, "vram_gb": 70,  "on_prem": True,         "price_in": 0.0, "price_out": 0.0},
    {"id": "deepseek/deepseek-coder",             "label": "DeepSeek-Coder-V2-Lite",   "cls": "oss", "size_b": 16, "vram_gb": 35,  "on_prem": True,         "price_in": 0.0, "price_out": 0.0},
    {"id": "mistralai/codestral-2501",            "label": "Codestral-22B",            "cls": "oss", "size_b": 22, "vram_gb": 48,  "on_prem": True,         "price_in": 0.0, "price_out": 0.0},
    {"id": "meta-llama/llama-3.3-70b-instruct",   "label": "Llama-3.3-70B",            "cls": "oss", "size_b": 70, "vram_gb": 140, "on_prem": "borderline", "price_in": 0.0, "price_out": 0.0},
]

BY_ID = {m["id"]: m for m in MODELS}
DEFAULT = [m["id"] for m in MODELS]


def cost_per_run(model_id: str, prompt_tokens: int, completion_tokens: int) -> float | None:
    """Стоимость одного прогона по токенам ($). None для on-prem (цена за вызов 0,
    но считать стоит по амортизации железа — вне scope бенчмарка)."""
    m = BY_ID.get(model_id)
    if not m or m["cls"] == "oss":
        return None
    return round(prompt_tokens / 1e6 * m["price_in"] + completion_tokens / 1e6 * m["price_out"], 4)
