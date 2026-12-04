# B2a — Response binding and trust contract

Read [the specification](../SPEC.md), [execution protocol](../EXECUTE.md) and [tracker](../TRACKER.md) first. This file is the slice-specific executable prompt; the shared protocol is part of it.

**Kind:** contract. **Requires:** B1

## Problem statement

Given an authored assessment and its existing identity rules, produce one response-envelope and validation contract.

## Work

1. Specify request correlation, package-qualified query/contract identity, patient/scope, response identity, answer and trusted context inputs.
2. Separate provider-asserted fields from actor identity and permissions asserted by a trusted boundary. State the synthetic harness trust assumptions; no self-authorizing provider flag.
3. Define malformed versus valid-but-rejected outcomes, stale contract/request behavior and exact-repeat versus changed-payload replay validation outcomes. This slice owns response identity validation; B2b consumes these outcomes and owns evidence effects, without redefining replay identity.
4. Define validation order, unknown-binding behavior and handling of assessment text changes that could change meaning. Reuse identity rules; flag any necessary semantic amendment explicitly.

## Acceptance

- Both examples fit the same envelope. Every field has an owner and consumer.
- Wrong request, scope, authority or contract cannot become accepted evidence.
- Temporal freshness requirements are either specified with explicit time inputs or clearly unsupported; no implicit wall clock.
- Record exact acceptance IDs exercised (once assigned in A3; earlier slices cite source requirements), decisions used and checks not run. No unreviewed semantic changes.

## Output and stop

Write `artifacts/B2a.md` with the result, references, acceptance mapping, verification evidence and open decisions. Add code/example files only where this prompt authorizes them. Update the tracker to `in-review` after the artifact is ready.

**Excluded:** No authentication service, persistence, code or full workflow lifecycle.

Stop after this slice. Do not execute its successor or mark your own work accepted. Use the shared review protocol for the next handoff.
