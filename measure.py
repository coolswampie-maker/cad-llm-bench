"""Standalone B-Rep measurement of a built part (STEP → metrics).

Публичный измеритель для бенчмарка — зависит ТОЛЬКО от cadquery/OCP, без
backend/продукта. Меряет реальную геометрию готового STEP (а не «на глаз» и не
LLM-судьёй). Это и есть «STEP measurement script» для воспроизводимости.

Метрики:
    bbox_mm        — габариты (x, y, z)
    n_solids       — число твёрдых тел (>1 ⇒ деталь развалилась)
    is_valid       — корректное тело (BRepCheck)
    n_holes        — число цилиндрических отверстий (материал снаружи цилиндра)
    outer_diameter — Ø наибольшей внешней цилиндрической грани
    across_flats   — размер «под ключ» (между гранями шестигранника)

Происхождение: вынесено из backend/measurement.py продукта НейроИнженер,
публикуется под MIT вместе с бенчмарком.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field, asdict
from pathlib import Path
from typing import Any

_PROBE_EPS = 0.25  # «загляд внутрь» цилиндра при классификации отверстия (мм)


@dataclass
class Measurement:
    bbox_mm: tuple[float, float, float] | None = None
    n_solids: int | None = None
    is_valid: bool | None = None
    n_holes: int | None = None
    n_cyl_faces: int | None = None
    outer_diameter: float | None = None
    across_flats: float | None = None
    warnings: list[str] = field(default_factory=list)
    error: str | None = None

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def _import_shape(step_path: Path):
    import cadquery as cq
    return cq.importers.importStep(str(step_path)).val()


def measure_step(step_path: Path) -> Measurement:
    """Замерить STEP. Никогда не бросает — ошибки кладёт в `error`."""
    m = Measurement()
    try:
        shape = _import_shape(Path(step_path))
    except Exception as e:  # noqa: BLE001
        m.error = f"import failed: {type(e).__name__}: {e}"
        return m

    try:
        bb = shape.BoundingBox()
        m.bbox_mm = (round(bb.xlen, 3), round(bb.ylen, 3), round(bb.zlen, 3))
    except Exception as e:  # noqa: BLE001
        m.warnings.append(f"bbox failed: {type(e).__name__}")
    try:
        m.n_solids = len(shape.Solids())
    except Exception as e:  # noqa: BLE001
        m.warnings.append(f"solids failed: {type(e).__name__}")
    try:
        m.is_valid = bool(shape.isValid())
    except Exception as e:  # noqa: BLE001
        m.warnings.append(f"validity failed: {type(e).__name__}")
    try:
        m.outer_diameter = _outer_diameter(shape)
    except Exception as e:  # noqa: BLE001
        m.warnings.append(f"outer_diameter failed: {type(e).__name__}")
    try:
        m.across_flats = _across_flats(shape)
    except Exception as e:  # noqa: BLE001
        m.warnings.append(f"across_flats failed: {type(e).__name__}")
    try:
        m.n_holes, m.n_cyl_faces = _count_holes(shape)
    except Exception as e:  # noqa: BLE001
        m.warnings.append(f"hole count failed: {type(e).__name__}")
    return m


def _count_holes(shape) -> tuple[int, int]:
    from OCP.TopExp import TopExp_Explorer
    from OCP.TopAbs import TopAbs_FACE, TopAbs_OUT
    from OCP.TopoDS import TopoDS
    from OCP.BRepAdaptor import BRepAdaptor_Surface
    from OCP.GeomAbs import GeomAbs_Cylinder
    from OCP.BRepClass3d import BRepClass3d_SolidClassifier
    from OCP.gp import gp_Pnt

    solid = shape.wrapped
    classifier = BRepClass3d_SolidClassifier(solid)
    n_cyl = n_holes = 0
    seen: list[tuple] = []
    exp = TopExp_Explorer(solid, TopAbs_FACE)
    while exp.More():
        face = TopoDS.Face_s(exp.Current())
        exp.Next()
        surf = BRepAdaptor_Surface(face)
        if surf.GetType() != GeomAbs_Cylinder:
            continue
        n_cyl += 1
        cyl = surf.Cylinder()
        loc = cyl.Axis().Location()
        dr = cyl.Axis().Direction()
        radius = cyl.Radius()
        um = (surf.FirstUParameter() + surf.LastUParameter()) / 2.0
        vm = (surf.FirstVParameter() + surf.LastVParameter()) / 2.0
        p_wall = gp_Pnt()
        surf.D0(um, vm, p_wall)
        w = (p_wall.X() - loc.X(), p_wall.Y() - loc.Y(), p_wall.Z() - loc.Z())
        dot = w[0]*dr.X() + w[1]*dr.Y() + w[2]*dr.Z()
        radial = (w[0]-dot*dr.X(), w[1]-dot*dr.Y(), w[2]-dot*dr.Z())
        rlen = math.sqrt(sum(c*c for c in radial))
        if rlen < 1e-6:
            continue
        rn = tuple(c/rlen for c in radial)
        eps = min(_PROBE_EPS, radius*0.5)
        p_in = gp_Pnt(p_wall.X()-rn[0]*eps, p_wall.Y()-rn[1]*eps, p_wall.Z()-rn[2]*eps)
        classifier.Perform(p_in, 1e-6)
        if classifier.State() == TopAbs_OUT:
            # Дедуп по оси отверстия, инвариантно к её ориентации: основание
            # перпендикуляра из начала координат на ось (foot) уникально для
            # прямой и не зависит от того, какую точку на оси вернул OCC.
            # (Старый ключ из loc.X/Y схлопывал параллельные отверстия вдоль X/Y.)
            p = (loc.X(), loc.Y(), loc.Z())
            d = (dr.X(), dr.Y(), dr.Z())
            t = p[0]*d[0] + p[1]*d[1] + p[2]*d[2]
            foot = (p[0]-t*d[0], p[1]-t*d[1], p[2]-t*d[2])
            key = (round(foot[0], 1), round(foot[1], 1), round(foot[2], 1),
                   round(abs(d[0]), 2), round(abs(d[1]), 2), round(abs(d[2]), 2),
                   round(radius, 1))
            if key not in seen:
                seen.append(key)
                n_holes += 1
    return n_holes, n_cyl


def _outer_diameter(shape) -> float | None:
    from OCP.TopExp import TopExp_Explorer
    from OCP.TopAbs import TopAbs_FACE, TopAbs_OUT
    from OCP.TopoDS import TopoDS
    from OCP.BRepAdaptor import BRepAdaptor_Surface
    from OCP.GeomAbs import GeomAbs_Cylinder
    from OCP.BRepClass3d import BRepClass3d_SolidClassifier
    from OCP.gp import gp_Pnt

    solid = shape.wrapped
    classifier = BRepClass3d_SolidClassifier(solid)
    best: float | None = None
    exp = TopExp_Explorer(solid, TopAbs_FACE)
    while exp.More():
        face = TopoDS.Face_s(exp.Current())
        exp.Next()
        surf = BRepAdaptor_Surface(face)
        if surf.GetType() != GeomAbs_Cylinder:
            continue
        cyl = surf.Cylinder()
        loc = cyl.Axis().Location()
        ad = cyl.Axis().Direction()
        r = cyl.Radius()
        um = (surf.FirstUParameter() + surf.LastUParameter()) / 2.0
        vm = (surf.FirstVParameter() + surf.LastVParameter()) / 2.0
        p_wall = gp_Pnt()
        surf.D0(um, vm, p_wall)
        w = (p_wall.X()-loc.X(), p_wall.Y()-loc.Y(), p_wall.Z()-loc.Z())
        dot = w[0]*ad.X() + w[1]*ad.Y() + w[2]*ad.Z()
        radial = (w[0]-dot*ad.X(), w[1]-dot*ad.Y(), w[2]-dot*ad.Z())
        rlen = math.sqrt(sum(c*c for c in radial))
        if rlen < 1e-6:
            continue
        rn = tuple(c/rlen for c in radial)
        eps = min(_PROBE_EPS, r*0.5)
        p_in = gp_Pnt(p_wall.X()-rn[0]*eps, p_wall.Y()-rn[1]*eps, p_wall.Z()-rn[2]*eps)
        classifier.Perform(p_in, 1e-6)
        if classifier.State() != TopAbs_OUT:
            d = round(2.0*r, 3)
            if best is None or d > best:
                best = d
    return best


def _across_flats(shape) -> float | None:
    from OCP.TopExp import TopExp_Explorer
    from OCP.TopAbs import TopAbs_FACE
    from OCP.TopoDS import TopoDS
    from OCP.BRepAdaptor import BRepAdaptor_Surface
    from OCP.GeomAbs import GeomAbs_Plane

    c = shape.Center()
    cx, cy, cz = c.x, c.y, c.z
    solid = shape.wrapped
    apothems: dict[float, int] = {}
    exp = TopExp_Explorer(solid, TopAbs_FACE)
    while exp.More():
        face = TopoDS.Face_s(exp.Current())
        exp.Next()
        surf = BRepAdaptor_Surface(face)
        if surf.GetType() != GeomAbs_Plane:
            continue
        pl = surf.Plane()
        n = pl.Axis().Direction()
        if abs(n.Z()) > 0.05:
            continue
        loc = pl.Location()
        ap = abs((cx-loc.X())*n.X() + (cy-loc.Y())*n.Y() + (cz-loc.Z())*n.Z())
        if ap < 0.5:
            continue
        key = round(ap, 1)
        apothems[key] = apothems.get(key, 0) + 1
    if not apothems:
        return None
    best_key, best_count = max(apothems.items(), key=lambda kv: kv[1])
    if best_count < 3:
        return None
    return round(2.0*best_key, 3)


if __name__ == "__main__":
    import sys
    for arg in sys.argv[1:]:
        print(f"{arg}: {measure_step(Path(arg)).to_dict()}")
