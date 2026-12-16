# Kn — <title>

Status requested: in-review / awaiting-decision (never "accepted").
Base commit: <full SHA at claim>. Prediction commit(s): <SHA, if the slice predicts>. Date: <YYYY-MM-DD>.
Branch: <branch>. Main advanced since previous accepted slice: <no / yes, with changed paths>.

## 1. Given → produced

Concrete inputs (prerequisite artifacts, pinned sources, programs) and outputs (files under `artifacts/Kn/`). State what is out of this slice.

## 2. Authority

Owner direction, decisions (DECISIONS.md IDs), accepted contracts (file + section) and earlier accepted artifacts used. List any new proposal separately with its `D-Kn-m` ID, options, recommendation and what it blocks. No approval by silence.

## 3. Result

The slice's substantive output. For findings use the table in §5.

## 4. Case accounting

| Case | Primary / supporting | Expected evidence | Evidence produced | Status |
|---|---|---|---|---|

Status ∈ `exercised` / `gap` (type and evidence, SPEC §9.1) / `deferred` (destination) / `condition not met` (conditional rows only, with evidence). A mandatory case is never "not applicable". Every case whose primary owner is this slice appears.

### Coverage gaps

| Case | Type (source / language / runner / prerequisite) | Evidence | Arose in | Destination |
|---|---|---|---|---|

## 5. Findings

| ID | Classification (SPEC §8.4) | Cases | Expected | Observed | Source / contract | Impact | Disposition | Owner/clinical decision needed |
|---|---|---|---|---|---|---|---|---|

Report trial execution completeness and capability success as separate verdicts where the slice executes anything; capability success counts exercised cases only.

## 6. Verification

Commands, Node versions, exact results (historical and candidate baseline parts separately), each fault or control with its kind (behavior mutation / verification control / positive control), expected and observed reason and the other reason counts, and checks not run (with reason). No clinical validation is inferred from engineering checks.

## 7. Remaining work and handoff

Gaps of this slice only, deferred items with destinations, pending decisions, and the next handoff (independent review under REVIEW.md).
