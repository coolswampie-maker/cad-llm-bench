"""Объективная оценка результата по списку проверок задачи.

Каждая проверка сверяет измеренную величину (measurement.measure_step) с
эталоном. Допуск по спеке: критические размеры ±0.1 мм, некритические ±0.5 мм —
конкретные значения задаёт сама проверка (`tol`), а флаг `critical` решает,
влияет ли провал на «in_tolerance».

Формат проверки в задаче (task["checks"][i]):
    {"name": "outer_diameter", "measure": "outer_diameter",
     "nominal": 165.0, "tol": 0.1, "critical": true}
    {"name": "n_holes", "measure": "n_holes", "equals": 4, "critical": true}

Поддерживаемые `measure`: is_valid, n_solids, n_holes, outer_diameter,
across_flats, bbox_x, bbox_y, bbox_z.

Итог по задаче:
    body_valid    — тело корректно и одно (hard fail, если нет)
    in_tolerance  — тело валидно И все КРИТИЧЕСКИЕ проверки пройдены
    spec_score    — доля всех пройденных проверок
"""

from __future__ import annotations


def _measured(meas: dict, measure: str):
    if measure in ("is_valid", "n_solids", "n_holes", "outer_diameter", "across_flats"):
        return meas.get(measure)
    if measure in ("bbox_x", "bbox_y", "bbox_z"):
        bb = meas.get("bbox_mm")
        return bb[{"bbox_x": 0, "bbox_y": 1, "bbox_z": 2}[measure]] if bb else None
    if measure in ("bbox_min", "bbox_mid", "bbox_max"):
        # Ориентационно-инвариантные габариты: отсортированные размеры bbox.
        # Нужны для деталей, чью ориентацию модель выбирает свободно (кронштейны).
        bb = meas.get("bbox_mm")
        if not bb:
            return None
        s = sorted(bb)
        return {"bbox_min": s[0], "bbox_mid": s[1], "bbox_max": s[2]}[measure]
    return None


def _check(meas: dict, c: dict) -> dict:
    val = _measured(meas, c["measure"])
    if "equals" in c:
        ok = (val == c["equals"])
    elif "nominal" in c:
        ok = val is not None and abs(val - c["nominal"]) <= c.get("tol", 0.1)
    else:
        ok = val is not None
    return {"name": c["name"], "ok": bool(ok), "critical": c.get("critical", True),
            "measure": c["measure"], "got": val}


def score(meas: dict | None, checks: list[dict]) -> dict:
    """Вернуть {checks, body_valid, in_tolerance, spec_score, passed, total}."""
    total = len(checks) or 1
    if not meas or meas.get("error"):
        return {"checks": [], "body_valid": False, "in_tolerance": False,
                "spec_score": 0.0, "passed": 0, "total": total}

    body_valid = bool(meas.get("is_valid")) and meas.get("n_solids") == 1
    results = [_check(meas, c) for c in checks]
    crit = [r for r in results if r["critical"]]
    in_tol = body_valid and (all(r["ok"] for r in crit) if crit else True)
    passed = sum(1 for r in results if r["ok"])
    return {
        "checks": results,
        "body_valid": body_valid,
        "in_tolerance": in_tol,
        "spec_score": round(passed / total, 3),
        "passed": passed,
        "total": len(results),
    }
