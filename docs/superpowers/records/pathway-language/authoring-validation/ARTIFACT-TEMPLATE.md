# AV-<ID> — <title>

Executor: <agent session or person; must differ from the reviewer>
Status: in-review / awaiting-decision / awaiting-human-review
Branch: <branch>
Base commit: <40-character SHA the claim recorded>
Expectations commit: <SHA, when the slice has predictions; otherwise "none">

## Given → produced

Inputs, outputs and scope, matching the prompt's *Authorized inputs* and *Authorized outputs*.

## Authority and decisions

Requirements (`R-*`), owner direction (`OD-*`) and approved decisions (`D-AV-*`) relied on. List new proposals separately, with their decision ID, status `proposed`, and the slices they gate. Approval by silence does not exist.

## Result

What was produced and where (paths). For specifications: contrasting positive and negative examples. For implementation: which accepted contract was implemented and the public entry points.

## Claims by evidence class

| Claim | Evidence class (SPEC § 5) | Label ([code]/[contract]/[owner]/[proposed]/[unknown]) | Evidence |
|---|---|---|---|

## Acceptance accounting

| Case / requirement | Expected | Evidence (test, command, section) | Status: pass / partial / not done (reason) |
|---|---|---|---|

## Controls and faults

| Control or fault | Expected observation | Observed | Reverted and re-passed? |
|---|---|---|---|

## Verification

Exact commands, tool versions (`node --version`, `python3 --version`), and results with counts. Checks not run, and why.

## Remaining work and handoff

Gaps in this slice only, open decisions, and the next action as named by `check-pack.py --next`. Human observations remain unavailable until actually received.
