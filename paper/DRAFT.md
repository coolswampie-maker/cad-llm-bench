<!--
EN-first draft (Section 2 of the spec). Section 1 (full benchmark specification)
lives in ../SPEC.md. NUMBERS ARE PLACEHOLDERS [RESULT: ...] — fill only from a
real run (benchmarks/runner.py). Do not invent figures. Related Work follows the
fixed four-wave structure; do not add sources without explicit instruction.
-->

# Manufacturing-Conformant CAD Generation: A Standard-Grounded, Tolerance-Aware Benchmark for LLMs

**Target venues:** arXiv (cs.AI/cs.SE) preprint → GraphiCon 2026 / AIST 2026 (Springer LNCS/CCIS) → *SAPR i grafika* (RU adaptation).
**Audience:** mechanical design engineers + digitalization decision-makers.

---

## Abstract

Large language models can already emit parametric CAD code, yet every public
benchmark scores *geometric plausibility* — Chamfer distance, IoU, execution
rate — rather than *manufacturing conformance*. We present the first CAD-LLM
benchmark that verifies dimensional accuracy against **national standard tables
(GOST/OST)** under explicit **±mm tolerance pass/fail** criteria, tests **batch
generation from standard size series**, and evaluates **open-source models from
an on-premise deployment perspective** motivated by information-security
constraints. The benchmark comprises **40 tasks across five categories** (text
→ prismatic parts; revolve parts and standard threads; flanges and bolt
patterns; size-table series; drawing → 3D), each defined as a concrete prompt,
a reference STEP, and a geometry-based check script. Evaluation is fully
objective: generated STEP is measured against the B-Rep of a known reference
(no LLM judge). We evaluate [RESULT: N] proprietary and [RESULT: M]
open-source models at temperature 0.2, five runs per task. Proprietary models
reach [RESULT: in-tolerance %] in-tolerance on categories 1–3; the best
open-source model reaches [RESULT: %], placing the on-premise decision in
**branch [RESULT: А/Б/В]**. Code, tasks, and reference STEP files are released
under MIT with a Zenodo DOI.

---

## 1. Introduction

CAD generation by LLMs is usually evaluated for whether the produced shape
*looks* right. For manufacturing this is the wrong question. A flange whose
bolt circle is off by 1.5 mm renders identically to a correct one and scores a
near-perfect IoU, yet it will not bolt to its mating part. The gap between
*geometric plausibility* and *manufacturing conformance* is the subject of this
paper.

> **Positioning thesis.** *The entire body of CAD-LLM research evaluates
> geometric plausibility, not manufacturing conformance. No existing benchmark
> verifies dimensional accuracy against national standard tables, applies
> explicit tolerance pass/fail criteria, tests batch generation from standard
> size series, or evaluates open-source models from the perspective of
> on-premise industrial deployment under information security constraints.*

This gap also carries a business consequence. In regulated industries,
information-security policy frequently forbids sending design data to a cloud
LLM, forcing **on-premise open-source models a generation behind** the frontier.
Whether such models are good enough — and if not, whether a cloud model is —
determines an entire deployment strategy. A benchmark that measures conformance
rather than plausibility is the instrument that resolves this decision.

**Contributions.**
1. **Standard-grounded, tolerance-aware evaluation.** The first CAD-LLM
   benchmark that checks dimensions against GOST/OST tables with explicit
   critical (±0.1 mm) / non-critical (±0.5 mm) pass/fail thresholds and body
   validity as a hard fail.
2. **Objective geometry-based harness, open-sourced.** Generated STEP is
   measured at the B-Rep level (bounding box, solid count, validity, hole count,
   outer diameter, across-flats) and compared to a reference STEP — no
   LLM-as-judge. Released under MIT with reference solutions.
3. **A five-category, 40-task taxonomy** spanning text, engineering drawings,
   and standard size-tables — including batch generation and legacy/noisy
   drawings, scenarios absent from prior work.
4. **The first on-premise/OSS vs proprietary comparison** framed by
   information-security constraints, with a pre-registered **decision map** that
   translates measured in-tolerance rates into deployment branches.

---

## 2. Related Work

The field has progressed in four waves. (Sources are fixed; *Table 1*
summarizes them and *Table 2* maps the gap this work closes.)

**Wave 1 — Command-Sequence Generation (2021–2024).** *DeepCAD* (Wu et al.,
2021) is a transformer decoder over sketch+extrude operations and established
the dataset most later work trains on. *Text2CAD* (Khan et al., NeurIPS 2024)
introduced the first large-scale text-to-CAD dataset, mapping text to command
sequences decoded into 3D. The whole wave is dominated by sketch+extrude;
threads, toroidal cut-outs, and complex chamfers are absent from every published
corpus, and the metrics (Chamfer distance, IoU) are agnostic to manufacturing
tolerance [BenchCAD, 2026].

**Wave 2 — Code-based with Fine-Tuning (2024–2025).** *Text-to-CadQuery* (Xie &
Ju, 2025) released 170K CadQuery annotations; fine-tuning scales with model size
(69.3% top-1 exact match, −48.6% Chamfer distance). The authors state plainly:
*"we focus solely on evaluating shape similarity"* — numeric parameters are not
checked by design. *LLM4CAD* (Li et al., 2024) takes multimodal input
(text+image+graph); text-only surprisingly beats multimodal combinations,
because VLMs lose dimensional information when encoding engineering drawings.
*CAD-Coder* (Hui et al., 2024 / Doris et al., 2026) adds chain-of-thought plus a
geometric-reward RL (GRPO) on LLaVA 1.5, cutting invalid scripts by ~30%. The
wave trains and evaluates only on Western datasets (DeepCAD, Fusion360, ABC);
there is no grounding to normative tables.

**Wave 2b — Scaled RL and Evolutionary Synthesis (2025–2026).** *cadrille*
(Kolodiazhnyi et al., ICLR 2026) is a unified multimodal architecture (point
clouds + images + text) with SFT on CAD-Recode plus online RL, reducing the
image invalid-rate 3.6 → 0.5 (7×). *CADEvolve* (Elistratov et al., 2026) is an
evolutionary pipeline where GPT-5-mini iteratively proposes, executes, and
selects CadQuery programs, yielding ~1.3M scripts. Collectively the line reaches
DeepCAD IoU ~92% via multimodal SFT + online RL on 1–2.7M scripts [BenchCAD].
Two structural gaps remain, in the BenchCAD authors' own words:
*"evaluation lacks family-level taxonomy and standard-table grounding,
conflating visual perception, parametric abstraction, and code synthesis into a
single end-to-end IoU score."*

**Wave 3 — Systematic Benchmarking (May–June 2026).** *Text2CAD-Bench* (Wang et
al., 18.05.2026): 600 tasks, four levels, 7 frontier + 3 domain-specific models;
metrics are geometric validity, Chamfer distance, execution rate — tolerances
are not measured. *BenchCAD* (May 2026): 17,900 verified CadQuery programs, 106
part families; the authors themselves record the open gap (quoted above).
*CADBench* (Doris et al., 11.05.2026): 18,000 examples, five modalities, 11
systems; current systems recover coarse geometry but systematically miss
industrial parameters. *MUSE* (June 2026) reframes text-to-CAD as an
engineering-grounded task with assembly graphs and designer-validated parameter
ranges — the closest in spirit, yet without national standards, a tolerance
pass/fail criterion, or an OSS on-premise track.

**Wave 4 — Engineering-Drawing Understanding (2024–2026).** *From 2D CAD
Drawings to 3D Parametric Models* (Dec. 2024): VLMs lose dimensional information
at typical rendering resolutions. *Context-Aware 2D–3D Mapping* (Khan et al.,
A*STAR, 2026): deterministic GD&T-to-feature mapping with LLM escalation on
ambiguities — the first auditable decisions for industrial workflows, but no
model comparison and no GOST. *AECV-Bench* (2026): VLMs read printed text but
fail on domain symbols and dense annotations of production documents.

### Table 1 — Four waves of CAD-LLM research

| Wave | Period | Representative work | Core limitation |
|---|---|---|---|
| 1 Command-sequence | 2021–2024 | DeepCAD; Text2CAD | sketch+extrude only; tolerance-agnostic metrics |
| 2 Code + fine-tune | 2024–2025 | Text-to-CadQuery; LLM4CAD; CAD-Coder | Western datasets; "shape similarity only" |
| 2b Scaled RL / evolutionary | 2025–2026 | cadrille; CADEvolve | high IoU but no standard-table grounding |
| 3 Systematic benchmarks | 2026 | Text2CAD-Bench; BenchCAD; CADBench; MUSE | no tolerance pass/fail; no national standards |
| 4 Drawing understanding | 2024–2026 | 2D→3D; Context-Aware Mapping; AECV-Bench | no model comparison; no GOST; VLMs drop dimensions |

### Table 2 — Gap analysis

| Criterion | T2CAD-Bench | BenchCAD | CADBench | MUSE | Cadrille | **Ours** |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| National standards grounding (GOST/OST) | ❌ | ❌ | ❌ | ❌ | ❌ | **✅** |
| Manufacturing tolerance metric (±mm) | ❌ | ❌ | ❌ | partial | ❌ | **✅** |
| Batch generation from standard size tables | ❌ | ❌ | ❌ | ❌ | ❌ | **✅** |
| On-prem / OSS comparison (security motivation) | ❌ | ❌ | ❌ | ❌ | ❌ | **✅** |
| Legacy / noisy engineering drawings | ❌ | ❌ | ❌ | ❌ | ❌ | **✅** |
| Thread geometry per national standard | ❌ | partial | ❌ | ❌ | ❌ | **✅** |
| Failure taxonomy by engineering cause | ❌ | partial | ❌ | ❌ | ❌ | **✅** |

---

## 3. Benchmark Design

### 3.1 Task taxonomy
Five categories × eight tasks (full table in `SPEC.md`): (1) prismatic parts
from text; (2) revolve parts and standard threads; (3) flanges, bolt patterns,
circular arrays; (4) size-table series (batch); (5) drawing → 3D. Eight
edge-case tasks (error handling, conflicting dimensions, collision detection)
are reported separately and excluded from the main ranking.

Each task is a concrete artifact: **(prompt, reference STEP, check script)**.
Reference STEP files are produced by hand-written deterministic CadQuery
solutions and committed; each reference is required to pass its own checks,
which validates that the acceptance criteria are themselves satisfiable and
correctly specified.

### 3.2 Metrics
- **STEP build rate** (primary): produced a parseable, valid solid.
- **In-tolerance rate** (primary): body valid **and** all critical dimensions
  within ±0.1 mm (non-critical ±0.5 mm).
- **Body validity** (OCC BRepCheck) — hard fail.
- **ESKD conformance** (secondary, non-blocking).
- **Assembly collision-free** (primary for assembly tasks).
- **Iterations to a valid result** (≤1 automatic retry).
- **Latency** to first valid STEP.
- **Cost per in-tolerance part** ($, tokens).
- **OSS only:** VRAM, feasibility on a single ≤80 GB GPU.

### 3.3 Protocol (pre-registered)
Single prompt template (CadQuery-expert system prompt + task user prompt);
temperature 0.2; **seed 42** where the API permits; **five runs** per task
(median + p10/p90); **one** automatic retry on a Python syntax error, second
failure = fail; pass/fail thresholds fixed before the run and public; model
versions pinned by run date. Scoring is blind and geometry-based; **all**
failures are published; no cherry-picking. Failure taxonomy: wrong dimension /
broken geometry / code error / drawing misread / refusal.

### 3.4 Decision map (pre-registered thresholds)
"Proprietary ok": ≥70 % in-tolerance on cat. 1–3 and ≥50 % on cat. 5.
"OSS ok": ≥60 % in-tolerance on cat. 1–3.
- **Branch А:** both pass → choose by economics (cloud vs on-prem TCO).
- **Branch Б:** cloud ok, OSS below threshold → fine-tune a specialized OSS model.
- **Branch В:** even proprietary below threshold → wait for the next generation.

---

## 4. Results

> All figures below are placeholders to be filled from a real run
> (`benchmarks/runner.py`, `results/<ts>/leaderboard.md`). Do not invent.

### Table 3 — Leaderboard
| Model | Size | VRAM | STEP Build % | In-Tolerance % | Body Valid % | Iter (med) | Latency (s) | Cost/part ($) | On-Prem |
|---|---|---|---|---|---|---|---|---|---|
| Claude Opus 4 | — | cloud | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | ❌ |
| Claude Sonnet 4 | — | cloud | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | ❌ |
| GPT-4o | — | cloud | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | ❌ |
| o3 | — | cloud | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | ❌ |
| Gemini 2.5 Pro | — | cloud | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | ❌ |
| Qwen3-32B | 32B | ~70 GB | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | self-hosted | ✅ |
| Qwen2.5-Coder-32B | 32B | ~70 GB | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | self-hosted | ✅ |
| DeepSeek-Coder-V2-Lite | 16B | ~35 GB | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | self-hosted | ✅ |
| Codestral-22B | 22B | ~48 GB | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | self-hosted | ✅ |
| Llama-3.3-70B | 70B | ~140 GB | [RESULT] | [RESULT] | [RESULT] | [RESULT] | [RESULT] | self-hosted | ⚠️ |

### 4.1 Results by category
[RESULT: per-category in-tolerance table — cat. 1 prismatic, 2 revolve/thread,
3 flange, 4 series, 5 drawing]. Notable: category-4 (batch) degradation with row
position (context drift) [RESULT]; thread geometry (cat. 2 hard) [RESULT].

### Table 4 — Failure taxonomy
| Cause | Proprietary (count) | OSS (count) |
|---|---|---|
| wrong dimension | [RESULT] | [RESULT] |
| broken geometry / invalid body | [RESULT] | [RESULT] |
| code error (after retry) | [RESULT] | [RESULT] |
| drawing misread (cat. 5) | [RESULT] | [RESULT] |
| refusal | [RESULT] | [RESULT] |

### 4.2 Decision
Best proprietary in-tolerance (cat. 1–3) = [RESULT] (threshold 70 %); cat. 5 =
[RESULT] (threshold 50 %). Best OSS (cat. 1–3) = [RESULT] (threshold 60 %).
→ **Branch [RESULT: А/Б/В]**.

---

## 5. Discussion

**On-premise implications.** [RESULT-conditioned]. If branch А, the choice
reduces to total cost of ownership: cloud per-part cost vs. amortized GPU cost
of a ≤80 GB on-prem deployment. If branch Б, a specialized OSS model fine-tuned
on CadQuery + GOST is the path, and the gap [RESULT] quantifies the value of our
product's prompting/recipe layer (the difference between bare one-shot and the
full product loop is itself a measurable contribution — see limitations).

**Limitations.**
- The code target is CadQuery; models weaker at this specific library are
  penalized independently of spatial reasoning. We hold the library and the
  prompt fixed across models, isolating the model variable, but absolute numbers
  are CadQuery-relative.
- A single geometric kernel (OpenCascade) produces all geometry; kernel-specific
  tessellation/validity behavior is held constant but not ablated.
- GOST grounding covers a subset of standards (flanges, fasteners, bushings,
  pipe supports); generalization to the full normative corpus is future work.
- Category 5 requires a VLM drawing input; results there reflect both perception
  and code synthesis (we report the split where possible).
- Five runs per task bound variance; we report p10/p90, not full distributions.
- Hole counting and across-flats are heuristic B-Rep measurements; pathological
  geometries can mislead them (we publish raw measurements for audit).

---

## 6. Conclusion

We introduced the first manufacturing-conformant, standard-grounded,
tolerance-aware benchmark for LLM CAD generation, with an open geometry-based
harness, reference solutions, and a pre-registered decision map for on-premise
deployment. Results place the proprietary-vs-OSS decision in branch
[RESULT: А/Б/В]. By measuring millimeters against national standards rather than
visual similarity, the benchmark turns "does the AI draw plausible 3D" into
"does the AI produce a part that fits" — the only question that matters on the
shop floor.

---

## FAQ (for GEO / answer-engine extraction)

**What does this benchmark measure that others do not?** Dimensional accuracy
against national standard (GOST/OST) tables with explicit ±mm tolerance
pass/fail, batch generation from size tables, and an open-source vs proprietary
comparison for on-premise deployment — none of which existing CAD-LLM benchmarks
test.

**How is "correct" defined?** A generated STEP is correct when the body is a
valid single solid and every critical dimension is within ±0.1 mm of the
reference (non-critical ±0.5 mm), measured on the B-Rep — not by visual
similarity or an LLM judge.

**Why open-source models?** Information-security policy in regulated industry
often forbids cloud LLMs, forcing on-premise open-source models a generation
behind. Whether they are good enough decides the deployment strategy.

**Is it reproducible?** Yes: prompts, reference STEP files, the measurement
script, and the runner are released under MIT with a Zenodo DOI; the protocol
(temperature, seed, runs, thresholds) is pre-registered.

---

## Data and Code Availability

The benchmark — tasks, golden reference STEP files, geometry measurement script,
and runner — is released under MIT at
<https://github.com/coolswampie-maker/cad-llm-bench> and archived on Zenodo:
**DOI [10.5281/zenodo.20527237](https://doi.org/10.5281/zenodo.20527237)**.

*Section 1 (full specification, task tables, metrics, protocol) — see
[`SPEC.md`](../SPEC.md). Reference solutions — see `benchmarks/references/`.
Run instructions — see [`RUNBOOK.md`](../RUNBOOK.md).*
