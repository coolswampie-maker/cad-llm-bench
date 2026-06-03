"""CAD-LLM бенчмарк: прогоняет каждую модель по набору задач N раз, объективно
оценивает геометрию готового STEP и пишет лидерборд.

Запуск:
    # смоук-тест харнесса без ключа (LLM_MODE=mock, всегда строит куб 20мм):
    python benchmarks/runner.py --smoke

    # реальный прогон (нужен ключ OpenRouter):
    OPENROUTER_API_KEY=sk-... python benchmarks/runner.py \
        --models anthropic/claude-sonnet-4-6 qwen/qwen-2.5-coder-32b-instruct \
        --runs 3

    # все модели из models.py по умолчанию:
    OPENROUTER_API_KEY=sk-... python benchmarks/runner.py --runs 3

Метрики на модель (агрегаты по задачам × прогонам):
    build_rate     — доля прогонов, где собрался валидный STEP (одно тело);
    spec_score     — средняя доля пройденных проверок размеров/отверстий;
    full_pass_rate — доля прогонов, где деталь годная ПО ВСЕМ критериям;
    avg_llm_s      — среднее время ответа модели.

Результаты: benchmarks/results/<timestamp>/  (leaderboard.md + raw.json + STEP-файлы).
"""

from __future__ import annotations

import argparse
import json
import statistics
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import pipeline      # noqa: E402
import scoring       # noqa: E402
from models import DEFAULT  # noqa: E402


def load_tasks() -> list[dict]:
    return json.loads((HERE / "tasks.json").read_text(encoding="utf-8"))


def _safe(model: str) -> str:
    return model.replace("/", "_").replace(":", "_")


def main() -> None:
    ap = argparse.ArgumentParser(description="CAD-LLM benchmark runner")
    ap.add_argument("--models", nargs="*", default=None,
                    help="OpenRouter-слаги моделей (по умолчанию — все из models.py)")
    ap.add_argument("--runs", type=int, default=1, help="прогонов на задачу (для дисперсии)")
    ap.add_argument("--timeout", type=float, default=60.0, help="таймаут сборки, сек")
    ap.add_argument("--tasks", nargs="*", default=None, help="id задач (по умолчанию — все)")
    ap.add_argument("--smoke", action="store_true",
                    help="LLM_MODE=mock, одна псевдомодель — проверка работоспособности харнесса")
    args = ap.parse_args()

    import os
    if args.smoke:
        os.environ["LLM_MODE"] = "mock"
        models = ["mock/mock-cube"]
    else:
        models = args.models or DEFAULT

    tasks = load_tasks()
    if args.tasks:
        tasks = [t for t in tasks if t["id"] in set(args.tasks)]

    stamp = time.strftime("%Y%m%d-%H%M%S")
    out_root = HERE / "results" / stamp
    out_root.mkdir(parents=True, exist_ok=True)

    raw_rows: list[dict] = []
    print(f"Модели: {len(models)} | задач: {len(tasks)} | прогонов: {args.runs}\n")

    for model in models:
        for task in tasks:
            for r in range(args.runs):
                wd = out_root / _safe(model) / task["id"] / f"run{r}"
                res = pipeline.run_one(model, task["prompt"], wd, timeout_s=args.timeout)
                sc = scoring.score_task(res.get("measurement"), task["expected"])
                row = {
                    "model": model, "task": task["id"], "run": r,
                    "built": res["built"], "spec_score": sc["score"],
                    "full_pass": sc["full_pass"], "error": res.get("error"),
                    "clarification": res.get("clarification"),
                    "llm_seconds": res.get("llm_seconds"),
                    "checks": sc["checks"], "measurement": res.get("measurement"),
                }
                raw_rows.append(row)
                flag = "OK " if res["built"] else "—  "
                tail = res.get("error") or res.get("clarification") or ""
                print(f"  {flag}{model:38} {task['id']:18} run{r}  "
                      f"score={sc['score']:.2f} full={'Y' if sc['full_pass'] else 'n'}  {tail}")

    # ── агрегаты по моделям ──
    leaderboard: list[dict] = []
    for model in models:
        rows = [x for x in raw_rows if x["model"] == model]
        n = len(rows) or 1
        llm_times = [x["llm_seconds"] for x in rows if x["llm_seconds"] is not None]
        leaderboard.append({
            "model": model,
            "build_rate": round(sum(1 for x in rows if x["built"]) / n, 3),
            "spec_score": round(sum(x["spec_score"] for x in rows) / n, 3),
            "full_pass_rate": round(sum(1 for x in rows if x["full_pass"]) / n, 3),
            "avg_llm_s": round(statistics.mean(llm_times), 1) if llm_times else None,
            "runs": n,
        })
    leaderboard.sort(key=lambda x: (x["full_pass_rate"], x["spec_score"], x["build_rate"]), reverse=True)

    (out_root / "raw.json").write_text(
        json.dumps({"tasks": [t["id"] for t in tasks], "rows": raw_rows,
                    "leaderboard": leaderboard}, ensure_ascii=False, indent=2),
        encoding="utf-8")

    # ── лидерборд в markdown ──
    md = [f"# CAD-LLM бенчмарк — {stamp}", "",
          f"Задач: {len(tasks)} · прогонов на задачу: {args.runs} · режим: "
          f"{'MOCK (смоук)' if args.smoke else 'real'}", "",
          "| # | Модель | full_pass | spec_score | build_rate | avg_llm_s |",
          "|---|--------|-----------|------------|------------|-----------|"]
    for i, e in enumerate(leaderboard, 1):
        md.append(f"| {i} | `{e['model']}` | {e['full_pass_rate']:.0%} | "
                  f"{e['spec_score']:.2f} | {e['build_rate']:.0%} | "
                  f"{e['avg_llm_s'] if e['avg_llm_s'] is not None else '—'} |")
    md += ["", "**full_pass** — деталь годная по всем критериям (размеры+отверстия+валидность).",
           "**spec_score** — средняя доля пройденных проверок. **build_rate** — собрался валидный STEP.",
           "", "Сырые данные и STEP-файлы: `" + str(out_root.relative_to(HERE.parent)) + "/`."]
    (out_root / "leaderboard.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print("\n" + "\n".join(md[4:]))
    print(f"\n→ {out_root}/leaderboard.md")


if __name__ == "__main__":
    main()
