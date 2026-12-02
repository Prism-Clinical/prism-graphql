# PLAN — Planning-package review

**Target commit:** `3631619f2b9ad1251eafd45ba62018a31ec850e4` (`docs(pathway-language): add provider assessment loop work pack`), branch `docs/pathway-language-direction`. Nothing newer is reviewed.
**Date:** 2026-12-02. **Verdict:** `changes-requested`.

This reviews the work pack as a plan. No slice was executed, and no implementation code or slice state changed.

## Inspected

- In the pack: `README.md`, `SPEC.md`, `TRACKER.md`, `EXECUTE.md`, `REVIEW.md`, `ARTIFACT-TEMPLATE.md`, `artifacts/README.md`, `reviews/README.md`, and all 19 files in `prompts/`.
- Contracts:
  - Stage A §4 headings, §7, §9.1, §14 (rows B-04, B-15, B-26, B-28) and §15.1 (C-01);
  - Level 3 stories F04 and F05.1.a–F05.2.b;
  - `corpus/README.md` and the corpus file list;
  - the GERD trial README and `try/gerd/source-preview.ppl.json`.
- Current implementation behavior at this commit, via the `try:ppl` runner (`libs/pathway-language`).

## Checks run

1. **Every relative link** in the 27 pack files resolves (a script over all `](…)` targets): 0 missing.
2. **Dependencies:** each prompt's `Requires` equals its tracker row for all 19 slices. The chain is strictly serial (A0 → … → C4), and the B3a/B3b skip rule matches in SPEC §4 and the tracker.
3. **Consistency with recorded decisions:**
   - I6 is complete experimentally and I7 incomplete; the slice of `experimentalQueryNeed` is explicitly requested and rejects preview packages.
   - The 1a6d207 decisions hold: an ordered list of unknown bindings, Known → no Need, and the requested query material to its own request.
   - The raw-execution configuration-error guarantee from `0e3d564`, which B8 must preserve, still holds.
   - The pack contradicts none of these.
4. **Engine probes** for the before/after story, all on the schematic program, Node v20.20.0:
   - `established` with `coverage: []` and snapshot `snap-2` gives `f.demo Unknown(InsufficientEvidence)`. The candidate is `s1/r1@1`, a current Affirmed record.
   - `refuted` changed the same way gives `Unknown(InsufficientEvidence)`.
   - `established` with the record's `key.source` set to `provider-response`, a source the query does not author, gives `Unknown(Missing)` with no candidates.

I ran no runtime suites; this was a Markdown-only review, as SPEC §7 directs.

## Findings

### Should fix before the affected slice (not before A0)

**P1-1. Under current semantics, no provider response can make a Finding definitive. The plan never names the two decisions that would change that.**
- **Where:** SPEC §1 milestone and §8; A2 work 1 ("the expected Finding"); B2b work 3–4. The §3 decision list says only "next-input identity and coverage handling".
- **Input:** check 4 above.
- **Actual:**
  - Coverage statements are bound to a snapshot (`appliesTo.snapshot`). The plan forbids relabeling the old statement and says a provider response cannot create coverage. So the next snapshot has no coverage, and both an Affirmed and a Denied answer come out as `Unknown(InsufficientEvidence)`.
  - A response record keyed to any source outside the query's authored `sources` is ignored, giving `Missing`.
- **Expected:** these are the gating decisions of the milestone, and they need to be visible before stories state True or False outcomes. SPEC §5 does require every definitive result to name its coverage assumptions, but nothing records that the current engine yields Unknown when no new coverage basis exists.
- **Fix:**
  - **A0** records both probes as baseline facts.
  - **A3** registers two decisions, each with alternatives and an owner:
    - **(a) Coverage basis for the new snapshot.** Alternatives: a trusted synthetic adapter's statement bound to the new snapshot and labelled a harness assumption; coverage scoped to a response source; or accepting Unknown as the expected after-result.
    - **(b) Source of the response record.** Alternatives: a source authored in the query contract, or reusing an existing source, which needs justification.
  - **A2** writes each expected after-result as depending on those decisions.

**P1-2. Example G's clinical program cannot carry the loop as written.**
- **Where:** SPEC §3 ("Use GERD plus a second…"); A1 work 1–2; B1 work 3.
- **Actual:**
  - In `try/gerd/source-preview.ppl.json`, the alarm's evidence query is the whole-contract hole `H-EVIDENCE`, and applicability is the hole `H-SCOPE`.
  - `experimentalQueryNeed` rejects preview packages, and the plan itself says a response cannot fill a hole. So no request can be generated or answered against the clinical GERD program.
  - The only executable G today is the synthetic companion, which uses demo semantics.
- **Expected:** A1 states which program each example's loop runs on, for both G and H. The choices are:
  - the synthetic companion;
  - a provisional engineering contract in place of `H-EVIDENCE`, labelled as an assumption and not substituted into the clinical program;
  - stopping at preview, with markers retained.

  A1 should also say how that choice still tests reuse.
- **Fix:** add this as an explicit step in A1 work, and as an acceptance line in A1/A2.

### Should fix (coverage and consistency with current contracts)

**P2-3. The required reading omits the contract sections that define the response itself.**
- **Where:** SPEC §2; A0 work 1, which reads Stage A §§4, 7, 11–12.
- **Missing sections:**
  - **Stage A §9.1:** Observation, Attestation and Correction are distinct input actions, and provider precedence exists only through the §4.4 selection contract.
  - **§14, row B-15:** "authorized precedence over chart evidence; refused expired/wrong-scope requests; retained conflict trace".
  - **§15.1, C-01:** wrong-type and expired responses; the same key on unchanged reevaluation; refusal, unavailability and exhaustion; review invalidation after reevaluation.
- **Effect:**
  - No slice decides which §9.1 action a response is. F05.1.a calls it an attestation that produces an observation.
  - The plan's "no blanket provider precedence" is narrower than B-15's authorized precedence, but it is not recorded as a narrowing.
  - Several C-01 variants are not in the SPEC §5 families. They could be dropped silently, even though A0 forbids that.
- **Fix:**
  - Add §9, §14 (rows B-04, B-15, B-26, B-28) and §15.1 to SPEC §2 and to A0 work 1.
  - A3 adds a wrong-type answer, and an expired response that stays explicitly unsupported because there is no clock.
  - B2b classifies the response under §9.1.

**P2-4. Refusal wording could contradict Stage A §7.**
- **Where:** A3 work 2: "Otherwise specify explicit rejection/defer behavior."
- **Actual:** Stage A §7 records refusal as an explicit event that stays explicit (see F05.2.b). Classifying a refusal as a rejected or malformed response would contradict that.
- **Fix:** if refusal or unable-to-assess is unsupported now, it should be stated as unsupported in this workstream and deferred to F05.2.b. It should never be validation rejection, False or Missing.

**P2-5. The paper-walkthrough gate is ambiguous.**
- **Where:** B1 work 4; B2b acceptance ("Both B1 and this mapping receive a paper walkthrough before dependent semantic implementation"); SPEC §4, line 80.
- **Actual:** the tracker has a human state only for C3. A reviewer cannot tell whether B3a may become ready without an actual human walkthrough.
- **Fix:** say whether this is a human gate (then use `awaiting-human-review` on B2b) or a reviewer-performed walkthrough. In either case, name what evidence satisfies it.

### Optional (clarity)

- **P3-6. Replay is defined in two slices.** B2a work 3 and B2b work 2 both "define" exact-repeat and changed-payload replay. Suggested split: B2a owns the validation outcome for a response identity; B2b owns the effect on evidence.
- **P3-7. Some tracker states have no exit.** Add the following transitions:
  - `awaiting-decision` → `in-progress` once the owner records the decision;
  - `awaiting-human-review` → `in-review` once observations are recorded.

  The tracker also has no row or note for the plan review itself.
- **P3-8. An unlinked name.** SPEC §2's "Stage A corpus capability matrix" is Stage A §14 (Capability-to-scenario matrix). Link it by that name; A0 and C4 rely on it.

## Confirmed without findings

- **Scope:** the out-of-scope list in SPEC §3 and the boundary table in §6 keep validation, conversion, the next-input operation and evaluation separate. No slice lets a response set a Finding or fill a hole.
- **Gates:**
  - No slice promotes I7, F04/F05, Stage A or clinical status.
  - C3 cannot be accepted without real observations.
  - The rule that a clean code review is not clinical approval is stated consistently.
- **Prompts:** every prompt has a Given → produce statement, acceptance criteria, exclusions and a stop point, and none absorbs a successor's work. The binding in B4 ("cannot accept an arbitrary success-shaped object") matches the existing handoff pattern of private bindings.

## Open decisions (owner)

None is required to start A0. A3 must register, at minimum:

1. The coverage basis for the snapshot after a response (P1-1a).
2. The source of the response record (P1-1b).
3. The §9.1 action type of a response (P2-3).
4. Refusal and unable-to-assess: supported, or deferred (P2-4).
5. Whether the paper walkthrough is a human gate (P2-5).

The executable program for G and H (P1-2) is an A1 selection decision. Any provisional contract chosen there needs owner acceptance as an engineering assumption, not clinical approval.

## Handoff

Repair the planning package: amend SPEC §2 and §5, A0, A1, A2, A3, B2a, B2b and TRACKER according to P1-1 to P3-8. Then re-review the plan in a dated section appended below. A0 remains `ready` in the tracker; P2-3 changes its reading list, so run A0 after the amendment, or with that list applied. I did not execute anything.

---

## Re-review — 2026-12-02

**Target commit:** `8ece0af90e1602c37e77c3feda4126514a00536e` (`docs(pathway-language): address assessment loop plan review`). This is the diff from `1c1528c`, plus `artifacts/PLAN-repair.md`. Nothing newer is reviewed. **Verdict:** `accepted`. A0 is promoted to `ready`.

### Checks run

- I read the full word diff of the 13 changed pack files against each original finding.
- **Links:** every relative link in the 29 pack files resolves. Anchors were checked against target headings or `<a id>`s, including the new `#14-capability-to-scenario-matrix`. The only hit was a false positive in this review's own prose.
- **Dependencies:** each prompt's `Requires` equals its tracker row (18 compared; A0 has none). The chain is unchanged and acyclic.
- **States:** all 19 slices are `queued`, so no slice is claimed or run, and EXECUTE, REVIEW, README and TRACKER agree on the gate for A0.
- `git diff --check 1c1528c 8ece0af` is clean.
- I ran no runtime suites or engine probes: no runtime code changed, and A0 owns reproducing the probes.

### Original findings

| Finding | Resolution at `8ece0af` | Status |
|---|---|---|
| P1-1 | SPEC §5 names both blockers and frames the alternatives as options, not approved policy. A0 work 3 reproduces the three probes. A2 work 1 makes True/False after-results depend on the decisions. A3 work 4 registers separate coverage and source decisions, and does not presume source-scoped coverage satisfies every query cell. | resolved |
| P1-2 | The SPEC §2 text, A1 work 3 and an A1 acceptance line require a named runnable artifact, or an explicit preview-only boundary that is recorded as a milestone gap. The clinical source stays unchanged, and a provisional contract needs owner acceptance. | resolved |
| P2-3 | SPEC §2 and A0 add §9.1, the §14 rows and §15.1. A3 work 5–6 and B2b work 1 account for the C-01 variants and the §9.1 action type. B-15 precedence is explicitly deferred. | resolved, with one destination correction below |
| P2-4 | SPEC §5 and A3 work 2 make refusal and unable-to-assess explicit events, kept distinct and deferred to F05.2.b. They are never False, Missing or a malformed answer. | resolved |
| P2-5 | The walkthrough is an independent engineering review recorded in `reviews/B2b.md` (SPEC §4, B1 work 4, B2b acceptance). B3a is gated on that acceptance plus recorded owner decisions, and C3 remains the only human gate. | resolved |
| P3-6 | B2a owns the validation outcomes for replay; B2b owns their effect on evidence and does not redefine them. | resolved |
| P3-7 | The tracker adds `ready → queued`, `awaiting-decision → in-progress` and `awaiting-human-review → in-review`, plus the gate on the plan review. | resolved |
| P3-8 | Linked by heading, and the anchor resolves. | resolved |

### New finding (non-blocking; correct during A3)

**P3-9. Wrong deferred destination for review invalidation.**
- **Where:** `prompts/A3.md` work 5 sends "persisted review invalidation" to F05.2.a.
- **Problem:** F05.2.a ("Record response and evaluate revision n+1") persists revision n+1 and does not own review. Review invalidation is F06, in particular F06.2.b "Invalidate review on material change", with F06.2.a binding a review to one result revision.
- **Expected:** A3 records this deferral as F06.2.b (and F06.2.a). This doesn't affect A0, which only inventories. I noted the correction in the A3 tracker row rather than editing the prompt, so the reviewer doesn't amend and accept the same text.

### Decisions

None is required for A0. The owner decisions already listed (coverage basis, response source, §9.1 action type, and any provisional program for G/H) remain open and are registered from A1 and A3 onward. No new semantics were accepted by this review.

### Handoff

A0 is `ready`. Next: execute A0 under `EXECUTE.md`, then independent review. I didn't execute it.
