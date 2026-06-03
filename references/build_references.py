"""Сборка golden-эталонов: для каждой ready-задачи — детерминированное решение
на CadQuery (написано ВРУЧНУЮ, без LLM), экспорт в references/<id>.step.

Каждый эталон ОБЯЗАН пройти checks своей задачи (`scoring.score(...).in_tolerance`).
Это (а) даёт артефакт «промпт + reference STEP + check-скрипт», (б) валидирует,
что критерии приёмки сами по себе достижимы и корректно заданы. Если эталон не
проходит — кривые checks, а не модель.

Запуск:
    python benchmarks/references/build_references.py        # собрать + самопроверка
Выход 0 = все эталоны проходят свои checks.

Детали взяты из примеров-описаний в статьях блога (см. поле "source" в tasks.json).
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
BENCH = HERE.parent
sys.path.insert(0, str(BENCH))

import cadquery as cq      # noqa: E402
import measure             # noqa: E402
import scoring             # noqa: E402


# ── Эталонные решения (ключ = id задачи) ─────────────────────────────────────

def _cube():
    return cq.Workplane("XY").box(20, 20, 20)


def _plate_p01():
    # Пластина 100×60×8, 4 сквозных Ø6.6 по углам, отступ 12 от краёв.
    return (cq.Workplane("XY").box(100, 60, 8)
            .faces(">Z").workplane()
            .rect(100 - 2 * 12, 60 - 2 * 12, forConstruction=True)
            .vertices().hole(6.6))


def _cylinder():
    return cq.Workplane("XY").circle(15).extrude(50)        # Ø30 × 50


def _bushing():
    return cq.Workplane("XY").circle(8).circle(4.1).extrude(20)  # OD16 ID8.2 L20


def _hexnut():
    # AF17 → диаметр описанной окружности = 17 / cos(30°).
    d = 17.0 / math.cos(math.radians(30))
    return (cq.Workplane("XY").polygon(6, d).extrude(8)
            .faces(">Z").workplane().hole(10))


def _flange_bolt4():
    r = cq.Workplane("XY").circle(40).extrude(10)           # Ø80 × 10
    r = r.faces(">Z").workplane().hole(30)                  # центр Ø30
    r = r.faces(">Z").workplane().polarArray(30, 0, 360, 4).hole(9)  # 4×Ø9 на Ø60
    return r


def _flange_a():
    # Переходной фланец Ø130 t12, центр Ø50, 6×Ø11 на Ø100, бурт Ø70×4.
    r = cq.Workplane("XY").circle(65).extrude(12)
    r = r.faces(">Z").workplane().hole(50)
    r = r.faces(">Z").workplane().polarArray(50, 0, 360, 6).hole(11)
    boss = cq.Workplane("XY").workplane(offset=12).circle(35).circle(25).extrude(4)
    return r.union(boss)


def _gasket():
    # Кольцевая прокладка OD180 ID80 t2, 8×Ø14 на Ø150.
    r = cq.Workplane("XY").circle(90).circle(40).extrude(2)
    r = r.faces(">Z").workplane().polarArray(75, 0, 360, 8).hole(14)
    return r


def _bushing_flanged():
    # Опорная втулка OD20 L25, ID12 сквозное, бурт Ø26×4 с торца.
    body = cq.Workplane("XY").circle(10).extrude(25)
    boss = cq.Workplane("XY").circle(13).extrude(4)
    r = body.union(boss)
    return r.faces(">Z").workplane().hole(12)


BUILDERS = {
    "smoke-cube": _cube,
    "P-01": _plate_p01,
    "R-cyl": _cylinder,
    "R-bushing": _bushing,
    "R-hexnut": _hexnut,
    "F-bolt4": _flange_bolt4,
    "A-flange": _flange_a,
    "A-gasket": _gasket,
    "A-bushing-flanged": _bushing_flanged,
}


def main() -> None:
    tasks = {t["id"]: t for t in json.loads((BENCH / "tasks.json").read_text(encoding="utf-8"))}
    HERE.mkdir(parents=True, exist_ok=True)
    all_ok = True
    print(f"Сборка {len(BUILDERS)} golden-эталонов + самопроверка по checks:\n")
    for tid, build in BUILDERS.items():
        task = tasks.get(tid)
        if not task:
            print(f"SKIP {tid}: нет в tasks.json")
            continue
        step = HERE / f"{tid}.step"
        try:
            cq.exporters.export(build(), str(step))
        except Exception as e:  # noqa: BLE001
            print(f"FAIL {tid}: сборка упала — {type(e).__name__}: {e}")
            all_ok = False
            continue
        m = measure.measure_step(step)
        sc = scoring.score(m.to_dict(), task.get("checks", []))
        bad = [f"{c['name']}={c['got']}" for c in sc["checks"] if not c["ok"]]
        status = "PASS" if sc["in_tolerance"] else "FAIL"
        if not sc["in_tolerance"]:
            all_ok = False
        print(f"{status} {tid:18} in_tol={sc['in_tolerance']} "
              f"score={sc['spec_score']}" + (f"  ПРОВАЛ: {bad}" if bad else ""))

    print("\n" + ("✅ ВСЕ ЭТАЛОНЫ ПРОХОДЯТ СВОИ CHECKS" if all_ok
                  else "❌ ЕСТЬ НЕПРОШЕДШИЕ — чинить checks или решение"))
    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()
