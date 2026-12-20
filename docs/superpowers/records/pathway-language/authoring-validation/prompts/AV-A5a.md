# AV-A5a — Integration boundary and safeguards

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-A5a
- **Kind:** specification
- **Requires:** AV-A0
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** D-AV-04, D-AV-05
- **Cases owned:** AVC-P05

## Objective

Choose and specify the smallest integration boundary between the existing admin UI and the PPL library for the testing page, with the safeguards in SPEC § 7. Present the execution boundary (D-AV-04) and access posture (D-AV-05) to the owner.

## Prerequisites

AV-A0 accepted.

## Required reading

`artifacts/AV-A0.md` §§ 7–8; [SPEC.md](../SPEC.md) § 7; `docs/AUTHORIZATION_DEBT.md`; `gateway/index.js`; `apps/pathway-service/src/index.ts` and `schema.graphql`; admin UI `src/app/pathways/actions.ts`, `next.config.ts`, `src/lib/apollo-client.ts`; `CLAUDE.md` § Live Deployment.

## Authorized inputs

Both repositories read-only.

## Authorized outputs

`artifacts/AV-A5a.md`, the D-AV-04 and D-AV-05 rows and log entries in `DECISIONS.md` (never `approved`), tracker row.

## Exclusions

No code in either repository. No change to the gateway, pathway-service, the live host or pm2. No authentication implementation. Do not "fix" AD-1 with a header check (that document forbids it).

## Applicable decisions

OD-8, OD-10; R-UI-1, R-UI-3, R-PROD-5. Settles (proposes) D-AV-04 and D-AV-05.

## Required work

1. Options, at least: (a) stateless flag-gated GraphQL operations in pathway-service; (b) admin-dashboard server action importing a packaged library; (c) a separate small service; (d) offline CLI plus a static report viewer page. Record browser execution as excluded, with the evidence (Node-only library).
2. For each option: library packaging across repositories; version pinning so UI, CLI and CI give identical results; exposure given AD-1 and introspection; resource limits; database and network isolation; effect on live pm2 processes; deployment steps; reviewer burden.
3. Access posture options for D-AV-05 (local only; deployed behind network restriction; wait for real authentication), with what each permits for the trial.
4. Safeguards specification: file types and sizes, time and memory limits, synthetic-only declaration, no PHI, flag default off, no persistence unless D-AV-06 approves it.
5. Recommendation with reasons. Record D-AV-04 and D-AV-05 as `proposed`.

## Expected behavior

The owner can approve or reject each decision from the artifact alone, knowing what becomes reachable from where.

## Positive controls

Every factual claim about the current system cites path:line at the claim base.

## Negative controls

For the recommended option, list three ways it could expose execution unintentionally and how each safeguard prevents it.

## Fault injection

Not applicable: specification slice.

## Regression

None.

## Acceptance cases

AVC-P05.

## Verification

`check-pack.py`; `git diff --check`.

## Required evidence

Option table, posture table, safeguards, recommendation, decision proposals.

## Stop conditions

Submit `in-review` with the decisions proposed. Owner approval gates C2a/C2b, not this review.

## Handoff

Commit `docs: AV-A5a integration boundary`; row `in-review`; stop.
