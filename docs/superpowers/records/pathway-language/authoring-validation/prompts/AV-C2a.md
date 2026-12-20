# AV-C2a — Testing execution boundary (backend)

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-C2a
- **Kind:** implementation
- **Requires:** AV-A5b, AV-B10
- **External gates:** none
- **Decisions gating this slice:** D-AV-04 (start)
- **Decisions settled here:** none
- **Cases owned:** AVC-X08, AVC-X09

## Objective

Implement the approved execution boundary (D-AV-04) in prism-graphql: stateless, flag-gated operations for validate/compile, execute and compare that wrap the library, with the A5a safeguards.

## Prerequisites

AV-A5b and AV-B10 accepted (native test-execution convergence, which implies B3, B7 and B9); D-AV-04 approved. The UI cannot bypass native integration.

## Required reading

`artifacts/AV-A5a.md`, `artifacts/AV-A5b.md`; D-AV-04 approval text; the location named by D-AV-04 (e.g. `apps/pathway-service/`); `docs/AUTHORIZATION_DEBT.md`.

## Authorized inputs

Accepted library entry points; approved boundary.

## Authorized outputs

Only the files D-AV-04's approved design names (for example a new resolver module and schema additions in `apps/pathway-service/`, plus its tests), `artifacts/AV-C2a.md`, tracker row. Branch `feat/ppl-av-c2a`.

## Exclusions

No database writes or migrations. No outbound network calls. No authentication implementation and no header-based "auth". No change to existing operations. No build or restart of live pm2 processes; no deployment. Flag defaults to off.

## Applicable decisions

D-AV-04 (start gate); D-AV-05, D-AV-06 as approved or proposed; R-UI-3, R-PROD-5.

## Required work

1. Operations mirroring the library: validate/compile (with source-located diagnostics), execute (no expectations input), submit (AV-B9: commitment check, binding, then execute and compare; refuses execution without commitments).
2. Limits: input sizes, execution time, memory; rejection before execution (AVC-X08).
3. Isolation: no DB/network (AVC-X09); flag off → operations absent or refusing.
4. Version reporting: library version and git SHA in every response.

## Expected behavior

Operation results are byte-identical to the CLI results for the same inputs.

## Positive controls

CLI-versus-operation parity on two B7 fixtures.

## Negative controls

Oversize input, timeout, flag off, expectations passed to execute.

## Fault injection

Stub DB and network clients to throw and show the tests catch a variant that calls them; raise the size limit to infinity and show AVC-X08 fails. Revert.

## Regression

The service's existing test suite and `npm test --prefix libs/pathway-language`; record counts. Existing operations unchanged.

## Acceptance cases

AVC-X08, AVC-X09.

## Verification

Service tests; parity test; `check-pack.py`; `git diff --check`.

## Required evidence

Operation schema; parity results; limit tests; fault results.

## Stop conditions

Stop with `awaiting-decision` if the approved design cannot meet a safeguard.

## Handoff

Commit `feat: AV-C2a PPL testing boundary (flag-gated)`; row `in-review`; stop.
