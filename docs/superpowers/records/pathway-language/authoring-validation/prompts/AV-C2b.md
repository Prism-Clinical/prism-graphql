# AV-C2b — Testing page shell in the admin UI

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-C2b
- **Kind:** implementation
- **Requires:** AV-C2a
- **External gates:** EXT-ADMIN (start)
- **Decisions gating this slice:** D-AV-05 (start)
- **Decisions settled here:** none
- **Cases owned:** AVC-X07

## Objective

Add one route to `prism-admin-dashboard` for the testing page, reachable only under the approved access posture (D-AV-05) and feature flag, with the four-step layout and no functionality beyond navigation and calling the C2a health/version operation.

## Prerequisites

AV-C2a accepted; D-AV-05 approved; EXT-ADMIN satisfied (owner authorizes changes to the admin repository).

## Required reading

`artifacts/AV-A5b.md`; admin UI `src/app/layout.tsx`, `src/app/providers.tsx`, `next.config.ts`, `src/lib/apollo-client.ts`.

## Authorized inputs

The admin repository at `origin/master`; C2a operations.

## Authorized outputs

In `prism-admin-dashboard`, on branch `feat/ppl-av-c2b` from `origin/master`: a new route directory (as A5b names it), its components, a self-check in the repository's existing style (`*.check.ts` with `node:assert`) or a minimal test setup if A5b approved one. In prism-graphql: `artifacts/AV-C2b.md`, tracker row.

## Exclusions

No change to existing admin routes, the pathway editor or the encounter simulator. No authentication system. No deployment.

## Applicable decisions

D-AV-05 (start gate); OD-10; R-UI-1, R-UI-3.

## Required work

1. Route and four-step shell.
2. Flag check: route not rendered and operations not called when off (AVC-X07).
3. Synthetic-only notice on the page.
4. Shows the C2a version response.

## Expected behavior

With the flag off, nothing new is reachable; with it on, an empty four-step page appears.

## Positive controls

Flag on: page renders; version shown.

## Negative controls

Flag off: route returns not-found or equivalent.

## Fault injection

Invert the flag check; show the check fails. Revert.

## Regression

`npm run build --prefix <admin worktree>` and `npm run lint --prefix <admin worktree>` (record if lint has no configuration, as A0 found). The existing `run-refresher.check.ts` still passes.

## Acceptance cases

AVC-X07.

## Verification

Build, lint, self-check; both repositories' SHAs recorded; `check-pack.py`; `git diff --check` in both.

## Required evidence

Screenshots or rendered HTML of both flag states; build output; fault result.

## Stop conditions

Stop and report if EXT-ADMIN is unsatisfied. Do not create a replacement frontend.

## Handoff

Commit in both repositories; row `in-review`; stop.
