# K1b.7a independent review · 2026-12-21

Reviewed 91596970ab7c6b790c1a33a2787959d88af4c186 against fb01ccc9aa98ce0f2b194d1e7e618b967a32ff3e. K1b.6 is accepted. I inspected the K1b tracker, README, prompt, execution and review rules, locked r3 protocol, pinned hypertensive disorders source, cumulative HDP records and [submission](../../artifacts/K1b/K1b.7a.md) including its ledger and §16 verifier. R numbers below refer to HDP. The five blockers are local to this part. No owner or method decision requested.

## Findings

### F1 · Blocking · Line 15, R003 drops a required action

Protocol §§2, 4 and 5.1. Follow the severe-features definition through to “requiring intensive monitoring”. R003 retains the definition. Its note dismisses the action and no other record supplies it. Even when the described high-risk disease is present, there is no corresponding monitoring requirement. The cue table explicitly includes “requiring”. The absence of a schedule does not cancel the requirement.

Keep the definition and separately capture the action with its source scope. Preserve any genuine ambiguity in attachment under r3. Supply no invented schedule. Recheck relationships and grouping. Test removal of the action while leaving the words in the definition.

### F2 · Blocking · Inner lists silently become alternatives

Protocol §§5.2, 6.4 and 9. Compare each reading with the source at the level of the innermost list. Choosing a category versus its examples does not resolve how the examples combine.

- R077, line 352. On the outer any-item reading, select the listed disorders and set only c6 true. Every such expression accepts it via c6 or c7. The unconnected parenthetical also needs a together reading that fails this case.
- R038, line 186. The listed causes always use the negation of c4 or c5 or c6. With just one cause present the missing together reading differs. Preserve the outer negation.
- R029, line 147. The five manifestations always use OR. The connective between cerebral and visual categories does not join the five examples.
- R051, lines 275–277. The SLE and APS subitems always use c11 or c12. “Any ONE” at 248 joins numbered factors and does not supply a connective inside this factor.

Preserve the outer choices and the applicable combinations of inner readings under one structural ambiguity per record. Check analogous lists. Where a connective genuinely governs a sublist cite it. Add distinguishing cases and faults that collapse only the inner choice.

### F3 · Blocking · Lines 365–366 and 371, unsupported promotion to requirements

Protocol §§2 and 4. Trace R084–R086 from the reported association, prediction or suggestion to a specific patient action or a requirement that uses the defined result. I found neither a consuming rule in the part nor a ledger explanation of such a use. Line 381 addresses screening itself. Mentioning a test elsewhere does not establish use of these specific results. Selecting a modality cannot by itself qualify a statement under §2.

For each, identify the concrete source consumer and represent any warranted link, or account for the text as nonrequirement material. Apply the same eligibility test to R031 and R088–R089. Keep independently stated instructions. Check the inventory against a control that promotes background solely because it contains a marker or threshold.

### F4 · Blocking · Missing absolute truth cases

K1b EXECUTE §9.4 item 5. Compare the §16 expression inventory with the anchor names actually exercised by TRUTH. E15 (R003, nested clinical or laboratory choice combined with high risk) and E93 (R025, negated severe-feature condition) have zero Boolean cases. E280 (R052) has numeric checks but no truth case for its count condition. E356 (R079) exercises the count with judgment false only.

Add hand-derived outcomes for the uncovered trees and contrasts isolating the guards, including a positive E356 case. Keep authored count conditions atomic. Check coverage by expression and reading, with a control dropping the last case for one required tree. Report Boolean coverage separately from numeric checks. The 93 truth cases do not establish one per required tree.

### F5 · Blocking · Changed thresholds, units and guards pass verification

K1b EXECUTE §9.4 items 5–6, artifact §16 numeric, unit and condition checks. Extract §16 as v.py. On separate copies change only the named condition's text, keeping its excerpt, statement and expression unchanged. Run python3 -I v.py docs/superpowers/records/pathway-language/composition --records COPY.json. Each of these produced zero failures and exit 0.

| Record | Condition | Change |
|---|---|---|
| R026 | c2 | ≥90 to ≥91 |
| R026 | c7 | 2+ to 3+ |
| R029 | c2 | mmHg to kPa |
| R035 | c2 | 50,000 to 60,000 |
| R026 | c8 | unavailable to available |
| R029 | c13 | unresponsive to responsive |
| R029 | c4 | at rest to walking |

Changing R079 c1 from ≥3 to >3 did fail with NUMBER and exit 3. The issue is selective coverage. Checking 89 alone cannot distinguish ≥90 from ≥91. Boolean tests can also keep passing when the meaning of a condition has reversed.

Pin the actual condition semantics independently to the source, including each comparator, boundary, unit, time anchor and material qualifier. Exercise equality and adjacent values where defined. Leave unasserted endpoint conventions open. Require the individual mutations to fail at the relevant checks, with an unchanged positive control and evidence the checks detect weakening.

### O1 · Optional · Artifact §10

Distinguish shared printed limits at 50,000 and 100,000 from proven overlapping class membership. Retain the qualifications at line 76 and the “consider” wording at 317 when describing possible tensions.

## Reproduction and sample

~~~
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --part-sample K1b.7a 91596970ab7c6b790c1a33a2787959d88af4c186
sample seed 91596970ab7c6b790c1a33a2787959d88af4c186 from hypertensive-disorders-pregnancy-care-pathway.json lines 1-382 (93 records)
records: HDP-R014, HDP-R024, HDP-R052, HDP-R057, HDP-R061, HDP-R068, HDP-R071, HDP-R075, HDP-R090, HDP-R091
analyzed segments (source-to-record): [[92, 114], [180, 187], [341, 359]]
excluded segments: [[5, 11], [20, 28]]
~~~

### Sample and boundaries

| Record | Source check |
|---|---|
| R014 | Pass, 46 retains the negated severe exception. |
| R024 | Pass, 83 reclassification with interpreted anchors disclosed. |
| R052 | Pass on extraction, 280 count is necessary and insufficient by itself. See F4. |
| R057 | Pass, 300–303 preserves both list readings and stillbirth or abruption. |
| R061 | Pass, 317 judgment and single-factor exception. |
| R068 | Pass, 335 uncoated option links to R067. |
| R071 | Pass, 343 documentation step. |
| R075 | Pass, 346 two destinations for one action without an extra gate. |
| R090 | Pass, 378 current use versus restriction ambiguity preserved. |
| R091 | Pass, 381 research exception and purpose in G16. |

- 92–114. R025 definition, R026 joint criteria with dipstick prerequisite and R027 separate line 113 accounted for. F4–F5 affect verification.
- 180–187. R037 definition and R038 criteria present, F2 affects the latter.
- 341–359. R070–076 cover six steps including R073/074 alternatives. R077/078 contraindications include F2. R079–082 retain consideration at ≥3, decline documentation, substitution and timing restriction.
- Read every excluded segment. Sample 5–11 includes background outcome narrative at 10, and 20–28 is terminology coding. No lost instruction identified in exclusions, including statistics at 164–169 and 188–192, 219–222 before R041 and evidence at 322–330.
- Boundaries 12–18 (R001–006) and 360–382 (R083–093) need F1 and F3 respectively.

### Targeted review and checks

- Reviewed all 17 structural cases R002, 004, 017, 020, 021, 023, 026, 027, 029, 034, 037, 038, 040, 051, 057, 077 and 078. F2 above. R023 and R026 preserve four and eight readings respectively. Checked the ten interpreted records R018 and R052–060, two interpreted conditions each on R013, R024 and R061, procedure records R007–013 and R016, and repetition at R014/015/030/076. No further blocker identified. No omission or definite conflict recorded. Lines 46 and 126–127 have different scopes. Lines 162 and 173 raise a class definition tension.
- Inspected the 29 open relation candidates, with 7/8/10/4 gated to b/c/d/e and spot checks of later source references. No incoming obligations, stored cross-part edges, forward citations or earlier-part updates. Later endpoints still require justification.
- Three-file scope passed. Claim 6b88d30b and unchanged expectations 0231b06b18ac0df025959b88bdc20e536d92534a precede the records in Git. Checked the eight explained deviations. Git history alone cannot prove push timing.
- Method lock, ten corpus hashes, seven earlier records files and 180/180 checker self-tests passed. Batch check, self-test and scope passed. Dispatcher requested review. Partial validation through 382 reported zero unexpected errors. The only raw diagnostic was “E-COVER hypertensive-disorders-pregnancy-care-pathway.json.coverage: coverage ends at 382, file has 1678 lines”. Full validation remains pending.
- Region digest b72d36987100710548a1582ef8241e1eb9e67e36dec0c542657d1528c21da2ae matches. Counts agree at 93 distinct records, 241 conditions, 16 groups, 89 relations and 29 ambiguities.
- Clean tree, Python 3.10.5 under -I and -I -O with --faults produced identical output. Baseline clean, 120 readings/expressions, 93 Boolean cases, 106 numeric checks, 58 unit/time checks, 13 action timings and 60 statement checks. All 69 submitted faults caught including same-count substitutions (59 semantic, five mechanical, five ledger), 30 weakening controls caught. Missing or malformed input exited 2 and a failing baseline exited 3. F5 gives additional independent probes.
- Pack and self-test, protected files (450), diff check from base and repository whitespace (663 files) passed. No lifecycle, full HDP controls due at 7e, package suite or clinical validation run. This is a source fidelity review and does not resolve clinical ambiguities.

Repair this part under the locked method, retain original expectations and explain deltas, refresh the digest and return for independent re-review. K1b.7b stays queued.

**Verdict — changes-requested**
