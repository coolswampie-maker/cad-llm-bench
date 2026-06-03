"""Список моделей под тест — это OpenRouter-слаги (llm_client ходит через
OpenRouter). Сменить модель = поменять строку. Перед реальным прогоном
сверь слаги с https://openrouter.ai/models — они меняются.

Деление на проприетарные / OSS соответствует бизнес-вопросу: проприетарные
нельзя on-prem (ИБ), OSS — можно. Бенчмарк показывает разрыв между ними.
"""

# Проприетарные (облако; on-prem недоступны — упираются в ИБ)
PROPRIETARY = [
    "anthropic/claude-opus-4.1",
    "anthropic/claude-sonnet-4-6",
    "openai/gpt-4o",
    "google/gemini-2.0-flash-001",
]

# Open-source (можно развернуть on-prem). В скобках — порядок размера для
# прикидки VRAM под on-prem (часть бизнес-решения).
OSS = [
    "qwen/qwen-2.5-coder-32b-instruct",     # ~32B
    "deepseek/deepseek-chat",               # DeepSeek-V3
    "mistralai/codestral-2501",             # ~22B
    "meta-llama/llama-3.3-70b-instruct",    # ~70B
]

DEFAULT = PROPRIETARY + OSS
