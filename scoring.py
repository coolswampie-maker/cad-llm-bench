"""Объективная оценка результата по эталонной спеке задачи.

Каждая проверка — по геометрии готового STEP (через measurement.measure_step),
без LLM-судьи и «на глаз». Балл задачи = доля пройденных проверок;
full_pass = пройдены ВСЕ проверки (деталь годная по всем критериям).

Формат спеки задачи (task["expected"]):
    {
      "is_valid": true,                       # замкнутое корректное тело
      "n_solids": 1,                          # одно тело (не развалилась)
      "n_holes": 6,                           # число сквозных отверстий
      "outer_diameter": {"nominal": 80, "tol": 0.5},
      "across_flats": {"nominal": 17, "tol": 0.3},
      "bbox_mm": {                            # габариты по осям, мм
        "x": {"nominal": 100, "tol": 0.5},
        "y": {"nominal": 60,  "tol": 0.5},
        "z": {"nominal": 8,   "tol": 0.3}
      }
    }
Любой ключ необязателен — проверяется только то, что задано.
"""

from __future__ import annotations


def _approx(measured, nominal: float, tol: float) -> bool:
    return measured is not None and abs(measured - nominal) <= tol


def score_task(meas: dict | None, spec: dict) -> dict:
    """Вернуть {checks, passed, total, score, full_pass}."""
    checks: list[dict] = []

    def add(name: str, ok: bool, detail: str = "") -> None:
        checks.append({"check": name, "ok": bool(ok), "detail": detail})

    if not meas or meas.get("error"):
        add("built", False, (meas or {}).get("error", "нет замера"))
        return {"checks": checks, "passed": 0, "total": 1, "score": 0.0, "full_pass": False}

    if "is_valid" in spec:
        add("is_valid", meas.get("is_valid") == spec["is_valid"], f"got={meas.get('is_valid')}")
    if "n_solids" in spec:
        add("n_solids", meas.get("n_solids") == spec["n_solids"], f"got={meas.get('n_solids')}")
    if "n_holes" in spec:
        add("n_holes", meas.get("n_holes") == spec["n_holes"], f"got={meas.get('n_holes')}")
    if "outer_diameter" in spec:
        od = spec["outer_diameter"]
        add("outer_diameter", _approx(meas.get("outer_diameter"), od["nominal"], od["tol"]),
            f"got={meas.get('outer_diameter')} exp={od['nominal']}±{od['tol']}")
    if "across_flats" in spec:
        af = spec["across_flats"]
        add("across_flats", _approx(meas.get("across_flats"), af["nominal"], af["tol"]),
            f"got={meas.get('across_flats')} exp={af['nominal']}±{af['tol']}")
    if "bbox_mm" in spec:
        bb = meas.get("bbox_mm")
        for i, axis in enumerate("xyz"):
            if axis in spec["bbox_mm"]:
                exp = spec["bbox_mm"][axis]
                val = bb[i] if bb else None
                add(f"bbox_{axis}", _approx(val, exp["nominal"], exp["tol"]),
                    f"got={val} exp={exp['nominal']}±{exp['tol']}")

    passed = sum(1 for c in checks if c["ok"])
    total = len(checks) or 1
    return {
        "checks": checks,
        "passed": passed,
        "total": total,
        "score": round(passed / total, 3),
        "full_pass": passed == total,
    }
