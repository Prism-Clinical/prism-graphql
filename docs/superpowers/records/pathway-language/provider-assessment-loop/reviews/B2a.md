# B2a — Independent review

**Target commit:** `17aecd5` (`docs: record owner approval of revised B2a decisions`). It sits on the proposal `6efe072` and its revision `a1b697e`; the executor's base was `15be957`. Nothing newer is reviewed.
**Date:** 2026-12-03. **Verdict:** `changes-requested`.

**Independence:** the same assistant session drafted the B2a artifact. To avoid reviewing its own reasoning, the substantive read was done by a fresh-context reviewer. It was given the pack, REVIEW.md and the target commit, but not the author's conclusions. The recording reviewer then reproduced every finding below before recording it. Nothing was fixed in this pass.

## Owner decisions

B2a-P1 to P6, as revised in `a1b697e`, are owner-approved. This is recorded in §8 of the artifact by an owner-authored commit (`17aecd5`), and the owner confirmed it in the request for this review. This review neither grants nor extends those decisions. None of the findings below asks for a different decision; both blocking findings are wording or completeness defects within the approved contract.

## Inspected

- `artifacts/B2a.md` at `6efe072`, `a1b697e` and `17aecd5`, and the `TRACKER.md` edits. The three commits touch only these two files.
- `prompts/B2a.md`, `SPEC.md`, `REVIEW.md`, `artifacts/A3.md`, `A4.md` and `B1.md`, with their reviews.
- `need-identity-proposal.md`, first-program contract §8, and Stage A §7 and §9.1.
- `src/need.ts`, `src/identity.ts`, `src/handoff.ts`, `src/execute/raw.ts` (`captureInput`) and `src/s1/payload.ts` (`canonicalJson`).

## Checks run

All runtime checks ran on Node v20.20.0 against the built dist. The engine is unchanged since `15be957`.

1. **Quoted values reproduce:**
   - `experimentalQueryNeed` on `missing` gives exactly the G and H Need keys the artifact quotes, with contract digests `c1c3715f…` and `194fdf84…`.
   - The §1 descriptor projection gives G `7dcc3fde…309d07` and H `407d1a0c…1f3ee1`.
   - Adding one trailing space to the prompt gives `93f437c9…` (G) and `d24747b3…` (H).
2. **Engine claims are true:**
   - With the `established` snapshot, no records gives `[Missing]` and Affirmed + Denied gives `[Conflicting]`, with identical key bytes, for G and H.
   - `q.nope` and `f.demo` throw `QueryNeedConfigurationError`.
   - An unknown encounter defers with `["encounter"]`.
   - The `handoff.ts` WeakMap pattern exists.
3. **Examples walked against the 15 steps:**
   - All 21 examples give one deterministic outcome.
   - Every stated outcome matches what the steps produce, except example 19 (F1) and the wording of example 16 (O1).
   - Example 4's mismatched components are exactly `[query, contractDigest, descriptorDigest]`.
   - Replay (step 4) precedes snapshot currency (step 11), as stated.
4. **No wrong acceptance:**
   - Wrong request: steps 3 and 6.
   - Wrong scope: step 6 and step 12.
   - Wrong contract or question: steps 7–10.
   - Wrong authority: step 13. The envelope has no actor or role member, and `actorId` is part of the payload digest.
   - No path from any of these reaches `accepted`.
5. **Mechanics:**
   - `git diff --check 15be957 17aecd5` is clean.
   - `programs/check.py`: OK, 2 programs, 16 examples, 10 corpus files unchanged.
   - All 3 JSON blocks parse, and all links resolve, including the §7 and §9.1 anchors.

## Against the B2a prompt

1. **Request correlation, package-qualified identity, scope, response identity, answer and trusted context:** all specified (§§1–2 and §5).
2. **Provider-asserted fields separated from trusted actor context:** yes. The envelope cannot carry any self-authorizing member, and the synthetic trust assumptions are stated.
3. **Outcomes:** malformed, rejected, stale, duplicate and collision are distinct (§3–§6). Validation owns replay identity; B2b owns its effects.
4. **Order, unknown bindings and assessment-text changes:** order (§3), unknown bindings (step 12, example 14) and PA-014q (§4) are specified. Identity rules are reused, and no amendment to them is made.

**Acceptance bullets:**

- Both examples fit one envelope: met.
- "Every field has an owner and consumer": **not met** for the snapshot binding (F1).
- Wrong request, scope, authority or contract cannot be accepted: met (check 4).
- No implicit wall clock: met.
- PA mapping, decisions used and checks not run are recorded.

## Against REVIEW.md

1. **Scope:** contract only; B2b's decisions stay out of scope. Met.
2. **Grounding:** values are recomputed, not taken from the engine as an oracle; check 1 reproduces them.
3. **Binding:** the Need key, descriptor, snapshot and actor are bound to the same request.
4. **Replay, conflict, coverage and unknown bindings:** handled as agreed. Conflict and coverage are left to B2b.
5. **Patient truth:** no response sets a Finding, and malformed input never becomes False or Unknown.
6. No code is involved, so the partial-check item does not apply.
7. **Decisions:** owner-approved; none is self-approved.
8. **Error behavior:** inconsistent for one class of harness defect (F2). Negative cases are otherwise broad.
9. **Honesty:** no clinical or milestone claim.

## Findings

### Blocking

- **F1. The validator has no input for the snapshot-content binding.**
  - **Location:** §3, the "Validator inputs" paragraph and step 1; the §2 field-ownership table; §6; example 19.
  - **Requirement:** §6 (approved P6) requires different content under a bound snapshot ID to be a configuration error, and step 1 checks it.
  - **Gap:** the listed inputs (package, current `QueryNeedInput`, request set, ledger, actor context, submission) include no record of the content previously bound to the ID. The request record carries only `originSnapshot`.
  - **Input:** example 19. With the stated inputs, a valid example-1 envelope passes every step and is `accepted`, because the Need key is unchanged (check 2). The stated outcome is a configuration error.
  - **Violates:** the prompt criterion "every field has an owner and consumer", and example 19 cannot be derived from the contract.
  - **Fix:** name a snapshot-binding input. Owner: trusted harness, with its representation defined by B2b. Consumer: validator step 1. Add it to the validator inputs and the ownership table. This needs no new decision: P6 already approves the requirement.
- **F2. Step 1 cannot detect every configuration error.**
  - **Location:** §3, the configuration row, step 1 and "first failing step decides", together with step 8 and verification 3.
  - **Gap:** some current-input defects surface only on the query-bound identity path, which runs at step 12, after steps 2–11 can already have returned.
  - **Input:** G package, `missing` scenario, `contextEncounter: {known: "N\ud800"}`. `experimentalQueryNeed` throws `QueryNeedConfigurationError: contextEncounter.known: lone surrogate`; this reproduces the known S3-versus-identity gap in need-identity §7.4. The same harness defect then gives three outcomes depending on the submission:
    - a malformed envelope → `malformed`;
    - a subject-P2 binding → `rejected{BindingMismatch}`;
    - a valid envelope → thrown configuration error.
  - **Violates:** the stated order, and REVIEW.md item 8 (error behavior). No path reaches `accepted`, so evidence safety is not affected.
  - **Fix:** state that step 1 covers only query-independent configuration: package kind, input capture, request set, ledger, actor context and snapshot binding. A configuration error found only by the query-bound path throws at step 12; or give an equivalent explicit rule. This is wording within the approved P3, not a new decision.

### Optional

- **O1. Example 16 wording.** If snap-2 is the current input, step 11 gives `StaleSnapshot`. Say that validation runs at snap-1 and that snap-2 is only B2b's next input.
- **O2. `payloadDigest` is a bare SHA-256.** The contract and descriptor digests are structured `{scheme, sha256}` values, so they are domain-separated (need-identity §2.4). A later envelope version's payload digest would be indistinguishable in the ledger. Consider the same structured form.
- **O3. Example 17 needs dependent edits to be constructible.**
  - Removing only `q.demo` from G fails to compile: `UNDEFINED_REFERENCE` at `/nodes/0/expr/evidenceValue/ref` (reproduced). That makes it a configuration error, not `QueryNotInProgram`.
  - A valid case needs the dependents changed too, or the query renamed with its references.
  - B4/C1 fixtures should say which edit they use.
- **O4. Structure rules could be explicit.**
  - Say which ID-like strings must be non-empty. As written, an empty `subject` is a `BindingMismatch`, not `malformed`.
  - Say that `binding` and `query` have exactly their members.
  - Say how non-JSON host values are treated if the submission arrives as a JS value.
- **O5. H request and response IDs.** They are only implied (`req-h-1`), though example 4 uses them.
- **O6. Carried over:** the A1 UTI `sourceStatus` line range is still open.

## Decisions carried forward

- **Approved:**
  - D-A1-1;
  - B1-P1, P2 and P3;
  - B2a-P1 to P6 as revised (D-A3-3 trust part, D-A3-4a encoding, D-A3-4c, D-A3-4e, and the validation parts of D-A3-5 and D-A3-6).
- **Open, owner, for B2b:**
  - D-A3-1 (coverage);
  - D-A3-2 (response source);
  - D-A3-3 (action type);
  - the evidence and snapshot effects of D-A3-5 and D-A3-6;
  - the representation of the snapshot-content binding.

  I did not approve any of them.

## Tracker

- B2a is `changes-requested`. Repair F1 and F2 under EXECUTE.md repair mode, then return the slice to `in-review`. The optional findings may be folded into the same repair.
- B2b stays `queued`.

Next handoff: repair B2a. I did not repair it and did not execute B2b.

## Re-review — 2026-12-03

**Target commit:** `03275a3` (`docs: repair B2a snapshot input and validation-order contract`), repair base `7b96f7e`. Nothing newer is reviewed. **Verdict:** `accepted`.

The original review above is preserved unchanged. The repair was owner-authored and changes only `artifacts/B2a.md` and `TRACKER.md`. It changes no owner decision, and B2a-P1 to P6 remain approved as revised in `a1b697e`.

### Findings verified

- **F1 — resolved.**
  - Harness-owned snapshot-content bindings are now in the §3 validator inputs and in the §2 ownership table. Owner: the trusted harness, recorded before validation. Consumer: step 1.
  - §6 says that an `originSnapshot` string alone cannot satisfy the check, and that B2b must define the binding's representation before B4 implements step 1.
  - Example 19's configuration-error outcome now follows from a named input and step 1.
  - The representation itself is correctly left to B2b; it is not a B2a gap.
- **F2 — resolved.**
  - Step 1 is now limited to query-independent checks: package, input capture, request set, ledger, actor context and snapshot bindings.
  - The order rule now reads "first returning or throwing step decides". Query-dependent configuration errors throw when they are reached, including at step 12, and are never converted to `malformed`, `rejected` or patient uncertainty.
  - The configuration-error row says the call aborts at the detecting step with no acceptance and no evidence change.
  - The added three-outcome contrast matches the engine. With `contextEncounter: {known: "N\ud800"}` on the `missing` scenario:
    - `captureInput` passes;
    - `experimentalQueryNeed` throws `QueryNeedConfigurationError: contextEncounter.known: lone surrogate`;
    - `src/need.ts` captures the input first and then calls `needIdentity`.

    The repair artifact says this was not run as a runtime probe; this re-review ran it.
  - The remaining text ("first failing step decides" in *Why this order*; ledger checks "in step 1") is consistent with the new rule.

### Example clarifications verified

- **O1:** example 16 now validates against snap-1, and snap-2 is only B2b's next input. This no longer conflicts with step 11.
- **O3:** example 17 now requires a successfully recompiled program with its dependents updated. That matches the earlier reproduction, in which removing only `q.demo` gives `UNDEFINED_REFERENCE`.
- **O5:** H now uses `req-h-1` and `resp-h-1`, with its own trusted request record at snap-1, so example 4 is fully specified.

### Checks run

- Node v20.20.0: the F2 probe above.
- All 3 JSON blocks in the artifact parse, and all local links in the artifact and tracker resolve.
- `git diff --check 7b96f7e 03275a3` is clean.
- `programs/check.py`: OK, 2 programs, 16 examples, 10 corpus files unchanged.
- The values checked in the original review are unchanged by the repair. No validator exists, so no PA case was executed; B4 executes them.

### Findings

No blocking findings. Optional findings still open, as requested:

- O2: `payloadDigest` structured form;
- O4: explicit structure rules;
- O6: the A1 UTI line range.

B4 should settle O2 and O4 within the approved P3/P5 contract, or raise them if a semantic change is needed.

### Decisions carried forward

- **Approved:**
  - D-A1-1;
  - B1-P1, P2 and P3;
  - B2a-P1 to P6 as revised.
- **Open, owner, for B2b:**
  - D-A3-1 (coverage);
  - D-A3-2 (response source);
  - D-A3-3 (action type);
  - the evidence and snapshot effects of D-A3-5 and D-A3-6;
  - the representation and comparison of the snapshot-content binding.

  I did not approve any of them.

### Tracker

- B2a is `accepted`.
- B2b is promoted to `ready`. Its only prerequisite is B2a. B2b's own work is to propose its owner decisions and use `awaiting-decision`; this follows the A1, A3 and B1 precedent, so no decision has to be settled before it starts.
- B3a stays gated on B2b's review, including the SPEC §4 walkthrough, and on the recorded decisions.

Next handoff: execute B2b under `EXECUTE.md`. I did not execute it.
