# AV-A3 independent review

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: b03f4cb49b8050b6ad27b323d593b357724f4138
Claim base: 4524c7cc2901bcb0ba9fcadd4e28c031847e5278

2026-12-21. The claim-base diff includes the parallel submissions through c82091b0. I traced the other artifacts to the A1 and A5a commits and verified both sets are unchanged at this tip. A3's evidence helpers are reviewed as example checks only. They are not accepted implementation of import, comparison or scoring.

## F1 — blocking — Structured expectations fit inside cases

AVC-P03, prompt Required work 5, AV-A3.md:71,253–264, schemas.json:448–494. In worked/cases.json change cases[0].input.records[0].assertion from "Affirmed" to {"expected":{"value":"True"}}. Both check-formats.py parse and independent JSON Schema 2020-12 validation accept this. The nested object is part of the input sent to execution. N3 checks a sibling property but does not cover the unconstrained value. This shows a separation failure, not evidence the evaluator uses the object as an answer.

Close the structural escape across case inputs, including coverage, failures, retractions and assessment snapshots. Preserve deliberate malformed clinical values such as the existing invalid assertion control. Specify which malformed shapes are admitted and how unknown members are refused. Show negative examples at multiple depths, including inside a list, and a positive malformed-value control. No free-text content detection is required.

## F2 — blocking — Incomplete ordering evidence can earn verified status

AVC-C31, SPEC §6.10, AV-A3.md §6.3 and check-formats.py:316–374. Keep just entries 1–3 of worked/history.json. This unchanged prefix passes structural and chain validation. Pass the baseline indexed by its SHA to check_history with the real Git root. With the supplied author disclosure and facilitator record, independence returns verified even though q0 is None. git_ok starts true, so there is no comparison to a program commit. A lock can be valid at stage 1 without proving independent eligibility for a run.

A second control on the complete history passes the same facilitator-record.json in both evidence positions. Both records parse and independence returns verified with no author disclosure. Membership in a list of matching fingerprints does not establish the required roles.

Keep the stage-1 lock possible. Require affirmative evidence of ordering against the relevant program before awarding verified, bind the correct baseline and evidence roles, and distinguish no facilitator present from missing evidence for one who participated. Missing or contradictory proof must never earn original accuracy. Add both controls, preserve the clean chronology and the explicit early-authorship rejection. State which evidence still requires manual review. Do not turn these helpers into the production pipeline.

## O1 — optional — Revision between lock and authorship

The proposed treatment preserves the original denominator. Keep these changes ineligible and explicitly flag the pre-Q0 interval for policy clarification. The current definition of B starts at Q0. The example does not authorize a change to SPEC.

## Evidence

Clean target, Python 3.10.5, Node 24.4.1. check-pack.py default and explicit claim base, git diff --check, ppl-whitespace.sh and offline package install/build passed. check-formats.py check 85/85, check --stage-1 39/39 and cross 71/71 with jsonschema 4.26.0 in a temporary directory. probe-outcomes.cjs worked-1, worked-2, outcomes and fingerprints passed. The recorded lock d0dd3ded precedes 1472a96a and fe01d36e. AVC-C01's worked commitment is program-free. These are synthetic demonstrations only. D-AV-03 remains proposed. AV-A4 stays queued.

Verdict: changes-requested
