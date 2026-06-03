"""CAD-LLM бенчмарк: прогон моделей × задач × N, объективная оценка геометрии,
лидерборд + карта решений (ветки А/Б/В).

Запуск:
    # смоук-тест харнесса без ключа (LLM_MODE=mock — строит куб 20мм):
    python benchmarks/runner.py --smoke

    # реальный прогон (нужен ключ OpenRouter):
    OPENROUTER_API_KEY=sk-... python benchmarks/runner.py \
        --models anthropic/claude-sonnet-4-6 qwen/qwen-2.5-coder-32b-instruct --runs 5

    # все модели из models.py, только готовые задачи:
    OPENROUTER_API_KEY=sk-... python benchmarks/runner.py --runs 5

Протокол по SPEC.md: temperature 0.2, seed 42, 5 прогонов на задачу, 1 ретрай.
Задачи со status != "ready" (нужны ГОСТ-значения или чертежи) по умолчанию
пропускаются — включить через --include-unready.
"""

from __future__ import annotations

import argparse
import json
import os
import statistics
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import pipeline       # noqa: E402
import scoring        # noqa: E402
import models as M    # noqa: E402

# Группы категорий для карты решений (SPEC.md).
CAT123 = {"prismatic", "revolve", "flange"}
CAT5 = {"drawing"}

# Пороги решения (SPEC.md, зафиксированы до прогона).
THRESH_PROP_123, THRESH_PROP_5, THRESH_OSS_123 = 0.70, 0.50, 0.60


def load_tasks(include_unready: bool, only: list[str] | None) -> list[dict]:
    tasks = json.loads((HERE / "tasks.json").read_text(encoding="utf-8"))
    if only:
        return [t for t in tasks if t["id"] in set(only)]
    if not include_unready:
        tasks = [t for t in tasks if t.get("status", "ready") == "ready"]
    return tasks


def _safe(s: str) -> str:
    return s.replace("/", "_").replace(":", "_")


def _rate(rows: list[dict], key: str) -> float:
    return round(sum(1 for x in rows if x[key]) / (len(rows) or 1), 3)


def _med(vals: list) -> float | None:
    vals = [v for v in vals if v is not None]
    return round(statistics.median(vals), 1) if vals else None


def aggregate(rows: list[dict], model_id: str) -> dict:
    mr = [x for x in rows if x["model"] == model_id]
    meta = M.BY_ID.get(model_id, {})
    costs = [x["cost"] for x in mr if x.get("cost") is not None]
    return {
        "model": model_id,
        "label": meta.get("label", model_id),
        "size_b": meta.get("size_b"),
        "vram_gb": meta.get("vram_gb"),
        "on_prem": meta.get("on_prem"),
        "build_pct": _rate(mr, "built"),
        "in_tol_pct": _rate(mr, "in_tolerance"),
        "valid_pct": _rate(mr, "body_valid"),
        "iter_med": _med([x["iterations"] for x in mr]),
        "latency_med": _med([x["llm_seconds"] for x in mr]),
        "cost_per_part": round(statistics.mean(costs), 4) if costs else None,
        "in_tol_cat123": _rate([x for x in mr if x["category"] in CAT123], "in_tolerance"),
        "in_tol_cat5": _rate([x for x in mr if x["category"] in CAT5], "in_tolerance"),
        "runs": len(mr),
    }


def decision_branch(board: list[dict]) -> dict:
    prop = [b for b in board if M.BY_ID.get(b["model"], {}).get("cls") == "proprietary"]
    oss = [b for b in board if M.BY_ID.get(b["model"], {}).get("cls") == "oss"]
    best_prop_123 = max((b["in_tol_cat123"] for b in prop), default=0.0)
    best_prop_5 = max((b["in_tol_cat5"] for b in prop), default=0.0)
    best_oss_123 = max((b["in_tol_cat123"] for b in oss), default=0.0)
    prop_ok = best_prop_123 >= THRESH_PROP_123 and best_prop_5 >= THRESH_PROP_5
    oss_ok = best_oss_123 >= THRESH_OSS_123
    if not prop_ok:
        branch, text = "В", "даже проприетарные ниже порога → ждать следующего поколения"
    elif oss_ok:
        branch, text = "А", "оба класса пригодны → выбор по экономике (cloud vs on-prem TCO)"
    else:
        branch, text = "Б", "cloud ok, OSS недостаточен → fine-tune специализированной OSS"
    return {"branch": branch, "text": text, "prop_ok": prop_ok, "oss_ok": oss_ok,
            "best_prop_cat123": best_prop_123, "best_prop_cat5": best_prop_5,
            "best_oss_cat123": best_oss_123}


def main() -> None:
    ap = argparse.ArgumentParser(description="CAD-LLM benchmark runner")
    ap.add_argument("--models", nargs="*", default=None)
    ap.add_argument("--runs", type=int, default=5)
    ap.add_argument("--timeout", type=float, default=60.0)
    ap.add_argument("--temperature", type=float, default=0.2)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--tasks", nargs="*", default=None, help="конкретные id задач")
    ap.add_argument("--include-unready", action="store_true",
                    help="включить задачи со status != ready (нужны ГОСТ-значения/чертежи)")
    ap.add_argument("--smoke", action="store_true",
                    help="LLM_MODE=mock, псевдомодель — проверка работоспособности харнесса")
    args = ap.parse_args()

    if args.smoke:
        os.environ["LLM_MODE"] = "mock"
        model_ids = ["mock/mock-cube"]
    else:
        model_ids = args.models or M.DEFAULT

    tasks = load_tasks(args.include_unready, args.tasks)
    stamp = time.strftime("%Y%m%d-%H%M%S")
    out_root = HERE / "results" / stamp
    out_root.mkdir(parents=True, exist_ok=True)

    print(f"Модели: {len(model_ids)} | задач: {len(tasks)} | прогонов: {args.runs} | "
          f"режим: {'MOCK' if args.smoke else 'real'}\n")

    rows: list[dict] = []
    for model_id in model_ids:
        for task in tasks:
            for r in range(args.runs):
                wd = out_root / _safe(model_id) / task["id"] / f"run{r}"
                res = pipeline.run_one(model_id, task["prompt"], wd,
                                       temperature=args.temperature, seed=args.seed,
                                       timeout_s=args.timeout)
                sc = scoring.score(res.get("measurement"), task.get("checks", []))
                cost = M.cost_per_run(model_id, res["prompt_tokens"], res["completion_tokens"])
                # «wrong_geometry» — собралось валидно, но не в допуске.
                fk = res["failure_kind"]
                if fk is None and not sc["in_tolerance"]:
                    fk = "wrong_geometry"
                rows.append({
                    "model": model_id, "task": task["id"], "category": task["category"],
                    "run": r, "built": res["built"], "body_valid": sc["body_valid"],
                    "in_tolerance": sc["in_tolerance"], "spec_score": sc["spec_score"],
                    "iterations": res["iterations"], "llm_seconds": res["llm_seconds"],
                    "prompt_tokens": res["prompt_tokens"], "completion_tokens": res["completion_tokens"],
                    "cost": cost, "failure_kind": fk, "error": res.get("error"),
                    "checks": sc["checks"],
                })
                tail = res.get("error") or res.get("clarification") or ""
                print(f"  {'OK ' if sc['in_tolerance'] else '—  '}{model_id:34} {task['id']:10} "
                      f"run{r} valid={'Y' if sc['body_valid'] else 'n'} "
                      f"in_tol={'Y' if sc['in_tolerance'] else 'n'} it={res['iterations']} {tail}")

    board = [aggregate(rows, mid) for mid in model_ids]
    board.sort(key=lambda b: (b["in_tol_pct"], b["valid_pct"], b["build_pct"]), reverse=True)
    decision = decision_branch(board)

    # failure taxonomy
    tax: dict[str, int] = {}
    for x in rows:
        if x["failure_kind"]:
            tax[x["failure_kind"]] = tax.get(x["failure_kind"], 0) + 1

    (out_root / "raw.json").write_text(json.dumps(
        {"tasks": [t["id"] for t in tasks], "rows": rows, "leaderboard": board,
         "decision": decision, "failure_taxonomy": tax,
         "protocol": {"runs": args.runs, "temperature": args.temperature, "seed": args.seed}},
        ensure_ascii=False, indent=2), encoding="utf-8")

    # ── markdown ──
    def pct(x):
        return f"{x:.0%}" if x is not None else "—"
    md = [f"# CAD-LLM бенчмарк — {stamp}", "",
          f"Задач: {len(tasks)} · прогонов: {args.runs} · temp {args.temperature} · "
          f"seed {args.seed} · режим: {'MOCK (смоук)' if args.smoke else 'real'}", "",
          "| Model | Size | VRAM | Build% | In-Tol% | Valid% | Iter | Latency s | Cost/part $ | On-Prem |",
          "|-------|------|------|--------|---------|--------|------|-----------|-------------|---------|"]
    for b in board:
        op = {True: "✅", False: "❌", "borderline": "⚠️"}.get(b["on_prem"], "—")
        md.append(f"| {b['label']} | {b['size_b'] or '—'} | "
                  f"{(str(b['vram_gb'])+'GB') if b['vram_gb'] else 'cloud'} | "
                  f"{pct(b['build_pct'])} | {pct(b['in_tol_pct'])} | {pct(b['valid_pct'])} | "
                  f"{b['iter_med'] or '—'} | {b['latency_med'] or '—'} | "
                  f"{b['cost_per_part'] if b['cost_per_part'] is not None else 'self-host'} | {op} |")
    md += ["", "## Карта решений",
           f"- best proprietary in-tol (кат.1–3): **{pct(decision['best_prop_cat123'])}** "
           f"(порог {THRESH_PROP_123:.0%}); кат.5: **{pct(decision['best_prop_cat5'])}** (порог {THRESH_PROP_5:.0%})",
           f"- best OSS in-tol (кат.1–3): **{pct(decision['best_oss_cat123'])}** (порог {THRESH_OSS_123:.0%})",
           f"- → **Ветка {decision['branch']}**: {decision['text']}", ""]
    if tax:
        md += ["## Разбор провалов", "",
               "| Причина | Прогонов |", "|---|---|"]
        for k, v in sorted(tax.items(), key=lambda kv: -kv[1]):
            md.append(f"| {k} | {v} |")
    md += ["", "**In-Tol%** — деталь валидна И все критические размеры в допуске. "
           "**Build%** — собрался валидный STEP. **Valid%** — тело корректно (OCC).",
           f"Сырьё и STEP: `{out_root.relative_to(HERE.parent)}/`."]
    (out_root / "leaderboard.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print("\n" + "\n".join(md[4:]))
    print(f"\n→ {out_root}/leaderboard.md")


if __name__ == "__main__":
    main()
