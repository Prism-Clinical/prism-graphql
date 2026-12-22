# Composition tracker

Sole operational status list for the Composition workstream. It does not change I7, Stage A, F04/F05/F06, clinical-review or C3 status. Baseline: `main` at `6a7be52`. Owner direction: [OD-K-1](DECISIONS.md#od-k-1--composition-workstream-authorization-approved-2026-12-15). Branch: `feat/ppl-composition-workstream`.

## Slices

| ID | Slice / prompt | Requires | State | Evidence / review |
|---|---|---|---|---|
| PLAN | [Planning package](README.md) | — | accepted | [Independent re-review](reviews/PLAN.md) at `a19f279`, F1–F4 resolved |
| K0 | [Close R9 decisions and establish the baseline](prompts/K0.md) | PLAN | accepted | [Review](reviews/K0.md) changes-requested at `5a8ab41` (F1–F3); repaired ([artifact § Repair](artifacts/K0.md#repair-of-review-f1f3-2026-12-16)); re-review at `f3ce500` requested F1a and F1b, F2 and F3 resolved; F1a/F1b repaired ([artifact § Repair](artifacts/K0.md#repair-of-re-review-f1a-and-f1b-2026-12-16)), accepted at `6c08ae6`; [K0 artifact](artifacts/K0.md); base `93c7778`; D-R7-1..4 finalized (experimental, OD-K-1) status-only; baseline + protected-input guard; OG-K0 not raised |
| K1a | [Structural-analysis protocol and pilot](prompts/K1a.md) | K0 | accepted | [Identifier amendment accepted](reviews/K1a.md) at `9da91fe9`, 2026-12-22. Identifier capacity amendment (D-K1b-4 items 1–5) submitted 2026-12-22 ([artifact §12](artifacts/K1a.md); PROTOCOL r3 §17; expectations `6b244864`; candidate `67ed003d`); claimed 2026-12-22 at `4681191e`; [Identifier capacity reopening](reviews/K1a.md) under D-K1b-4, 2026-12-22. [r3 accepted](reviews/K1a.md) at `164c31b`. r3 repair round 2 ([artifact §11](artifacts/K1a.md)): group consistency order-independent, malformed index inputs excluded, semantic oracle checks actual logic, compat fails closed; self-test 180/180, faults 12/12; claimed 2026-12-17 at `0d69f26`; [r3 review](reviews/K1a.md) F1–F4 at `433b4cc`. Method repair r3 ([artifact §10](artifacts/K1a.md)): PROTOCOL r3, `k1-records/3` (`/2` still validated by r2 rules), checker self-test 119/119, faults 10/10; claimed 2026-12-17 at `33036ef`; [Method invalidation](reviews/K1a.md) from K1b.3 at `e8504fb`. Previous [K1a artifact](artifacts/K1a.md) (repair §8); base `19e7610`; [Review](reviews/K1a.md) F1–F4 at `66b6a5d` repaired: protocol r2, `k1-records/2`, `check-records.py` (self-test 89/89), GBS pilot (95 records, checker pass); re-review at `360e432` requests F1 wording correction in R089; re-review `16585d1` R089 wording repaired (§9: 5 statements neutralized, structure unchanged); accepted at `f7970f0` |
| K1b | [Structural records for every care-plan source](prompts/K1b.md) | K1a | in-progress | Subdivided into batches K1b.1–K1b.8 under [D-K1b-1](DECISIONS.md#4-raised-decisions); batch status in [K1b/TRACKER.md](K1b/TRACKER.md) ([subdivision review](reviews/K1b/PLAN.md): accepted at `0653693`); this row follows K1b.8 ([rule](K1b/README.md#5-parent-and-child-status)) and is not an active claim |
| K1c | [Capability matrix and frequency analysis](prompts/K1c.md) | K1b | queued | — |
| K2 | [Select two structurally distinct examples](prompts/K2.md) | K1c | queued | raises OG-K2 (acceptance gate) |
| K3 | [Source mapping and independent predictions](prompts/K3.md) | K2 | queued | — |
| K4 | [Author composed programs](prompts/K4.md) | K3 | queued | — |
| K5 | [Mixed-scope composition evaluation](prompts/K5.md) | K4 | queued | — |
| K6 | [Change isolation and generality](prompts/K6.md) | K5 | queued | — |
| K7 | [Provider assessment in a composed program](prompts/K7.md) | K5 | queued | — |
| K8 | [Consolidate and classify findings](prompts/K8.md) | K6, K7 | queued | — |
| K9 | [Prioritize subsequent implementation](prompts/K9.md) | K8 | queued | raises OG-K9 (post-acceptance) |

**K1b batches.** While K1b is subdivided, its row is derived from batch K1b.8 and is not an active claim; the next K1b step, claim or review is found in [K1b/TRACKER.md](K1b/TRACKER.md) ([README §5–6](K1b/README.md#5-parent-and-child-status)).

"Requires" lists slices that must be `accepted` or `skipped` (K5, K6 and K7 are conditional and may be skipped by independent review). For K0, `PLAN` means the planning review in `reviews/PLAN.md` is `accepted`. Owner gates are typed in [DECISIONS.md](DECISIONS.md) §3 ([SPEC §4.1](SPEC.md#41-gate-timing)): only a prompt's **Start gates** block its promotion; gates a slice **Raises** block its acceptance (`acceptance`), named dependent work (`partial`) or nothing in K0–K9 (`post-acceptance`).

## States

`queued` · `ready` · `in-progress` · `in-review` · `changes-requested` · `awaiting-decision` · `awaiting-human-review` · `accepted` · `skipped`.

## Allowed transitions

| From → to | Who | Condition |
|---|---|---|
| queued → ready | reviewer (on promotion) or executor (EXECUTE §1) | planning review accepted; every prerequisite `accepted`/`skipped`; every **Start gate** of the slice decided |
| ready → queued | anyone, with a dated entry | a prerequisite is invalidated or a new prerequisite/gate is recorded; reason preserved |
| ready → in-progress | executor | claim committed and pushed with base SHA |
| in-progress → ready | executor or owner | abandoned claim released; earlier claim text preserved |
| in-progress → in-review | executor | artifact and required checks complete; or, for K5/K6/K7, a "skip requested" artifact with evidence and gaps |
| in-progress → awaiting-decision | executor | preparation complete and an `acceptance`-type `D-Kn-m` row is pending (pending `partial`/`post-acceptance` rows do not change the slice state) |
| in-review → awaiting-decision | reviewer | an `acceptance` gate of the slice is pending (named) |
| awaiting-decision → in-progress | executor | owner decision recorded and linked |
| awaiting-decision → in-review | executor | decision recorded and no further executor work is needed; review continues |
| in-review → accepted | independent reviewer | REVIEW §5; every `acceptance` gate the slice raised decided |
| in-review → changes-requested | independent reviewer | blocking findings |
| changes-requested → in-progress | executor | repair mode (EXECUTE §9) |
| in-review → skipped | independent reviewer | K5/K6/K7 "skip requested"; skip criteria and gap records verified |
| in-review → awaiting-human-review | reviewer | only if acceptance unexpectedly depends on absent human observations |
| awaiting-human-review → in-review | executor | actual observations recorded |
| accepted → changes-requested | independent reviewer | a later review records evidence that the accepted work is wrong; dependents return to `queued`; earlier acceptance preserved |

No elapsed-time or silence-based transition. The executor never sets `accepted` or `skipped`. An agent never records an owner decision without the owner's actual words.

## Log

2026-12-15. Planning package created on `feat/ppl-composition-workstream` from `main` at `6a7be52c51899d0399cdef2a0675f2d4e94e76ee` under owner direction OD-K-1. Baseline verified on Node 24.24.0 and 22.24.0: npm ci, typecheck, build, 1939/1939 tests in 45 suites, test inventory, 181 fixtures / 156 contract cases and self-test, canonical cross-check, programs, R1, whitespace, CI helpers, audit, `git diff --check`, R7 scripts (committed outputs restored), R9 trial (162 calls, 6 explained, 0 unexplained, 0 stale), derive, digest, R9 faults 33/33 with positive controls. PLAN in-review; K0–K9 queued. No slice executed; D-R7-1..4 reconciliation not performed (K0). C3 unchanged.

2026-12-15. [PLAN review](reviews/PLAN.md) at `9f2a95f` requested changes to owner gate timing, baseline isolation, partial coverage and fault controls. K0–K9 remain queued.

2026-12-16. **PLAN repair claimed** under EXECUTE §9 on `feat/ppl-composition-workstream` at review commit `a007c99` (clean tree). Repairing review F1 (gate timing), F2 (baseline isolation), F3 (partial coverage), F4 (fault controls) and both optional improvements. K0–K9 remain queued.

2026-12-16. **PLAN repaired; back in review** ([PLAN repair](artifacts/PLAN-repair.md)). F1: typed owner gates (`start`/`acceptance`/`partial`/`post-acceptance`, SPEC §4.1); only Start gates block promotion; gate scenarios S1–S10 executable in `check-pack.py --self-test`. F2: two-part baseline (historical checks only in an isolated clean worktree at `6a7be52`; candidate checks on the working tree; historical guards never re-pinned); reproduced the R9 protected-input failure from a README status edit and demonstrated the repaired design with `artifacts/PLAN-repair/f2-baseline-demo.sh` on Node 24.24.0 and 22.24.0 (all expectations met). F3: explicit coverage gaps (SPEC §9.1), skip-request handoff (§9.2), K5/K6/K7 partial-execution rules, K7 full/refusal-only modes, K-027 pre-selection coverage check, K-104 gaps carried to K8/K9; no mandatory case weakened. F4: behavior mutations vs verification controls vs positive controls with per-artifact applicability (SPEC §8.2). Optional: self-test independent of planning state (post-promotion fixture); REVIEW §1 index; EXECUTE §2 active claims. `check-pack.py --planning` 0 errors; `--self-test` 31/31. OD-K-1, D-R7-1..5(a), review record and C3 unchanged. K0–K9 queued.

2026-12-15. [PLAN re-review](reviews/PLAN.md) accepted at `a19f279`. K0 is ready and unclaimed. K1a through K9 remain queued. No slice executed.

2026-12-16. **K0 claimed**: in-progress on `feat/ppl-composition-workstream` at base `93c777871536913efea833c595a65e920bbd7eff` (planning acceptance; clean tree; `main` unchanged at `6a7be52`). K1a–K9 remain queued.

2026-12-16. **K0 in review** ([artifact](artifacts/K0.md)). D-R7-1..4 reconciled clause by clause against R7 §3.0, the evidence-query contract, need-identity proposal, first-program contract and R9 evidence: no conflict, so no D-K0-1 and OG-K0 not raised. Recorded as finalized (experimental), OD-K-1, 2026-12-15, status only: 7 status-text corrections (two contract annotations, README R8b/D-R7/episode-only lines), one appended PAL TRACKER entry, DECISIONS §2 rows. D-R7-5(a) unchanged. R9 F4–F12 carried with destinations; status-drift inventory with owner findings K0-F1 (stale artifact headers), K0-F2 (corpus D-M1-1 line), K0-F3, K0-F4. `K0/baseline.sh`: historical part (worktree at `6a7be52`: R9 162 calls / 6 explained / 0 stale, faults 33/33, derive, digest, R7 with known drift restored) and candidate part (1939/1939 tests, 45 suites; 181 fixtures / 156 cases; all checks) pass on Node 24.24.0 (×2, identical summaries) and 22.24.0; build control → `build` exit 2, unrestored control → `harness` exit 3. `K0/protected.json` (450 files, equal to `6a7be52`) with `check-protected.js` (self-test 6/6). K1a queued until K0 is accepted.

2026-12-16. [K0 review](reviews/K0.md) at `5a8ab41` requested changes to baseline output containment, failed cleanliness checks and R8b merge evidence. K1a stays queued.

2026-12-16. **K0 repair claimed**: in-progress at review commit `1d2c3e45` (clean tree), under EXECUTE §9. Repairing review F1 (output-path containment), F2 (failed Git status read as clean), F3 (R8b merge attribution) and the optional Node-directory check. K1a remains queued.

2026-12-16. **K0 repaired; back in review** ([artifact § Repair](artifacts/K0.md#repair-of-review-f1f3-2026-12-16)). F1: `baseline.sh` resolves `<out-dir>` physically and refuses locations in the repository, links and non-empty directories before writing anything. F2: every `git status` (three sites), the historical diff, both evidence copies and the two-file restoration must succeed, or the run stops with `harness`, exit 3. F3: R8b citation corrected to `0de7d24`. Optional: the Node directory is validated. New `K0/controls.sh`: 23/23 on Node 24.24.0 and 22.24.0, including both review counterexamples; reverting F1, F2 or NODE gives 5/12, 1/8 and 1/7. Baseline `RESULT: pass` on Node 24 (×2, identical) and 22. Decisions, status texts, manifest and review record unchanged. K1a queued.

2026-12-16. **K0 changes-requested** at `f3ce500` ([re-review](reviews/K0.md)). F1a case alias and F1b failed listing allow writes into the checkout. F2 and F3 resolved. K1a remains queued.

2026-12-16. **K0 repair claimed** (second round): in-progress at re-review commit `40afac9` (clean tree), under EXECUTE §9. Repairing re-review F1a (case-alias containment) and F1b (failed output-directory listing), plus the optional `git diff --stat` and `setsid` items. K1a remains queued.

2026-12-16. **K0 repaired again; back in review** ([artifact § Repair of re-review F1a and F1b](artifacts/K0.md#repair-of-re-review-f1a-and-f1b-2026-12-16)). F1a: `<out-dir>` containment now compares filesystem identity (`st_dev`, `st_ino`) of every existing ancestor of the resolved path with the repository root, fails closed on any `stat` error other than a not-yet-created component, and no longer compares path strings. F1b: an existing `<out-dir>` is empty only after `ls -A` succeeds; `summary.txt` is created with `noclobber`. Optional: historical `git diff --stat` checked; `controls.sh` checks for `setsid`. Host is case-sensitive ext4: case aliases are emulated (python3 shim), not exercised on a real case-insensitive filesystem. `controls.sh` 41/41 on Node 24.24.0 and 22.24.0; fault variants (string containment, identity failure as safe, unchecked listing, failed listing as empty, `f3ce500`, unchecked diff --stat) fail 7, 3, 5, 5, 12 and 1 controls. Baseline `RESULT: pass` on Node 24 (×2, identical) and 22. Decisions, status texts, manifest and both review sections unchanged. K1a queued.

2026-12-16. **K0 accepted** at `6c08ae6` ([second re-review](reviews/K0.md)). F1a and F1b verified on a case-insensitive Mac. F2 and F3 remain resolved. Two optional test portability notes. K1a ready with no additional start gates. No slice started.

2026-12-16. **K1a claimed**: in-progress on `feat/ppl-composition-workstream` at base `19e76106a78f254d65c29ae24320df9961b39637` (K0 acceptance; clean tree; `main` unchanged at `6a7be52`). K1b–K9 remain queued.

2026-12-16. **K1a in review** ([artifact](artifacts/K1a.md)). K-010: all 10 manifest hashes verified; 8 care-plan sources, 2 design discussions (`K1/corpus-classification.json`, checker-verified evidence); 6 corpus discrepancies recorded, nothing modified. K-011: `K1/PROTOCOL.md` r1 (16 patterns with definitions, inclusion/exclusion, examples and counterexamples; 13 derived mechanically from recorded structure; five provenance classes, of which K1 assigns three), `K1/records.schema.md`, `K1/check-records.py` (stdlib; 26 error codes; self-test 43/43; nine injected checker faults each fail their named control). Pilot `GBS-Pregnancy-Care-Plan.docx.txt`: 96 records (94 explicit, 2 omissions), 181 conditions (11 interpretation), 4 ambiguities, no literal conflict; checker pass. check-pack 0 errors, self-test pass; check-protected 450/0; `git diff --check` clean. No owner decision raised. K1b remains queued.

2026-12-16. **K1a changes-requested** at `66b6a5d` ([review](reviews/K1a.md)). K-010 passes. K-011 needs repairs to ambiguity handling, branch inheritance, cue evidence and checker validation. K1b stays queued.

2026-12-16. **K1a repair claimed**: in-progress at review commit `88171da9` (clean tree), under EXECUTE §9. Repairing review F1 (unresolved logic recorded as settled), F2 (split loses the parent branch), F3 (citation-only conditions), F4 (checker type validation and structured diagnostics) and the optional GBS-R092 scope clarification. K1b remains queued.

2026-12-16. **K1a repair in review** ([artifact §8](artifacts/K1a.md)). All review findings reproduced at `66b6a5d` before fixing.
- **F1:** PROTOCOL r2 keeps open structure open. Record-level logic only for stated connectives, counts or fixed rules; lists without a connective, and/either and open qualifier scopes get per-reading logic; patterns are derived per reading, with `readingDependentPatterns` kept out of definitive counts; time anchors are explicit, interpreted or open.
- **F2:** six deterministic splitting rules; declared groups with shared conditions checked on every member and reading; R071 keeps the "Otherwise" branch, and R070's trailing qualifier is an open scope.
- **F3:** cue evidence moved to `modalitySource`; conditions citing the cue rejected (`E-CUECOND`); R088/R089 cue-only conditions removed.
- **F4:** checker validates types before use; all five counterexamples now give `E-TYPE` at the exact path with RESULT and no traceback.
- **Optional:** R092 removed, line 252 excluded as `guideline-history`.
- **Pilot:** reassessed in full: 95 records (93 distinct), 197 conditions (9 only in some readings), 14 ambiguities (10 structural), 7 `modalitySource`; certain `multiple-indications` 10 → 7 (+3 reading-dependent).
- **Checks:** self-test 89/89; 26 injected checker faults each caught by their named control; corpus hashes 10/10; check-pack and self-test, check-protected, `git diff --check` and whitespace clean.
- No owner decision raised. K1b remains queued.

2026-12-16. **K1a changes-requested** at `360e432` ([re-review](reviews/K1a.md)). Preserve both readings in the R089 statement. F2–F4 and R092 resolved. K1b queued.

2026-12-16. **K1a second repair claimed**: in-progress at re-review commit `16585d16` (clean tree), under EXECUTE §9. Scope: the remaining F1 wording defect in GBS-R089's statement, plus a consistency check of the 14 ambiguity statements. F2–F4 and R092 are resolved and not reopened. K1b remains queued.

2026-12-16. **K1a second repair in review** ([artifact §9](artifacts/K1a.md)).
- **R089:** the statement now uses the verbatim excerpt; the "or" no longer crosses the semicolon.
- **The 14 ambiguity statements:** each checked against its readings. R014, R015, R070 and R079 corrected to source-order wording; the other 9 pass.
- **Isolation:** a structured diff against `360e432` changes only these 5 `statement` fields. Checker summaries are identical and all counts unchanged.
- **Checks:** 10 hashes; pilot pass; self-test 89/89; check-pack and self-test pass; check-protected 450/0; whitespace clean.
- K1b remains queued.

2026-12-16. **K1a accepted** at `f7970f0` ([second re-review](reviews/K1a.md)). F1 resolved, five statements changed, structured records and counts preserved. K1b ready and unclaimed.

2026-12-16. **K1b subdivided** under owner authorization [D-K1b-1](DECISIONS.md#4-raised-decisions) (planning and subdivision only) at base `7be2e3c` (K0 and K1a accepted; K1b ready and unclaimed; K1c–K9 queued). Parent K1b set `in-progress` (derived from K1b.8, not an active claim). The [batch pack](K1b/README.md) defines batches K1b.1–K1b.7 (one care-plan source each, smallest first) and K1b.8 (consolidation, whose review is the parent review). The GBS pilot is consolidated, not re-extracted; both design discussions are excluded. Subdivision planning [in review](K1b/TRACKER.md); K1b.1–K1b.8 queued. K1b acceptance criteria, K-012–K-014 ownership and the K1c gate are unchanged. No source extracted.

2026-12-17. **K1a changes-requested** following [K1b.3 blocker confirmation](reviews/K1b/K1b.3.md). [Repair scope](reviews/K1a.md) covers absent requirements and necessary conditions. K1b stays derived in-progress. No dependent ready slice. Method lock unchanged.

2026-12-17. **K1a method repair claimed**: in-progress on `feat/ppl-composition-workstream` at base `33036ef9b8771c312f460bf65428c0691eedf90c` (latest review commit; clean tree; K1b.3 changes-requested after [blocker confirmation](reviews/K1b/K1b.3.md); `check-batches.py --next` "repair K1a (top-level, priority)"; no other active claim; K1b parent in-progress is derived, not a claim), under EXECUTE §9. Scope: K-011 only. The repair covers invalidation item 1 (a requirement absent under one reading) and item 2 (necessary versus sufficient conditions, including negated ones). K-010, the corpus, the method lock and K1b/TRACKER.md are unchanged. K1b.3 stays blocked; K1b.4 stays queued.

2026-12-17. **K1a method repair in review** ([artifact §10](artifacts/K1a.md)). Both K1b.3 blocker limitations are repaired as PROTOCOL r3 and record format `k1-records/3`. F1: a structural reading may be `absent: true` or `unconditional: true` (only for qualifier-scope/reference; never all absent; no relations to or from such records; all their patterns reading-dependent). F2: role is independent of polarity, negated prerequisite allowed, E-POLARITY and the necessity-cue E-CUE rule added. Checks: self-test 119/119 (89 existing kept); 10/10 faults; semantic controls pass; GBS/THY/GDM/UTI byte-identical to the base checker. The `/3` dry run fails only UTI R135/R136 (E-CUE). The UTI recovery demo passes on a temporary copy. Method-lock pins and K1b/TRACKER unchanged. check-pack 0 errors (in-review). Finding: while K1a was in-progress, check-pack counted the derived K1b parent as a second active claim. K1b.3 remains blocked.

2026-12-17. **K1a changes-requested** at `433b4cc`. [Independent r3 review](reviews/K1a.md) requests group consistency, malformed kind handling, connective checks and reliable /3 compatibility verification. K1b.3 remains blocked. Method lock unchanged.

2026-12-17. **K1a r3 repair round 2 claimed**: in-progress on `feat/ppl-composition-workstream` at base `0d69f2693023b7f572fa9d615a5ed47682557f51` (r3 review commit; clean tree; K1b.3 changes-requested and blocked; `check-batches.py --next` "repair K1a (top-level, priority)"; no other active claim; K1b parent in-progress is derived, not a claim), under EXECUTE §9. Scope: r3 review F1 (order-independent group consistency), F2 (malformed ambiguity kind crash), F3 (semantic verification of connectives and grouping), F4 (fail-closed compatibility). r3 representations preserved; method lock, K1b/TRACKER and records untouched.

2026-12-17. **K1a r3 repair round 2 in review** ([artifact §11](artifacts/K1a.md)). Repairs:
- F1: group consistency collects the whole matching set and uses an order-independent canonical reference.
- F2: only validated ambiguity inputs enter the group index; a malformed kind gives E-TYPE/E-ENUM/E-FIELD, never a traceback.
- F3: new independent oracle (`K1a/logic_oracle.py`). Semantic controls and the UTI recovery check the actual expression, grouping, existence, roles and modality; 8-row UTI matrix.
- F4: compat.py fails closed, with 17 controls and a tested archive procedure.

Checks:
- check-records self-test 180/180 (119 kept, 61 new); faults 12/12 (including F1/F2 reversions); oracle faults 5/5.
- semantic controls: 19 mutations detected.
- uti-recovery: 5 mutations detected.
- compat 10/10 mandatory, controls 17/17; the 433b4cc compat.py misses 16/17 controls.
- Four record files pass; `/2` output is byte-identical to 33036ef9.
- Corpus 10 OK; check-batches, check-pack and check-protected clean.

PROTOCOL, schema, records, method lock and K1b/TRACKER unchanged. K1b.3 remains blocked.

2026-12-18. **K1a accepted** at `164c31b`. [Re-review](reviews/K1a.md) closes F1–F4. Method lock updated. GBS and K1b.1–2 unaffected. Resume K1b.3 repair.

2026-12-22. **K1a reopened**, accepted → changes-requested at `091ea545`. [Independent review](reviews/K1a.md) confirms the fixed record and group widths conflict with approved [D-K1b-4](DECISIONS.md#4-raised-decisions) Option C. Repair items 1–5 first. K1b remains gated with no active batch. PLAN remains accepted, K1b.7a provisionally accepted and K1b.7b changes-requested. Items 6–7 belong to a separate PLAN amendment before extraction resumes. The method lock stays pinned until independent K1a re-acceptance.

2026-12-22. **K1a identifier capacity repair claimed**: in-progress on `feat/ppl-composition-workstream` at base `4681191e32e9ee913f88f9f212aae7c18f9cede8` (reviewer reopening; clean tree; `check-batches.py --next` "repair K1a (top-level, priority)"; no other active claim; K1b parent in-progress is derived, not a claim; K1b.7a accepted (provisional), K1b.7b changes-requested), under EXECUTE §9 and [D-K1b-4](DECISIONS.md#4-raised-decisions) items 1–5 only. Scope: canonical widened record IDs (`R` + positive decimal, ≥3 digits) and group IDs (`G` + ≥2 digits) in PROTOCOL, schema and `check-records.py`; accepted IDs, records, history and the method lock unchanged; block reallocation and change IDs (items 6–7) left to a later PLAN repair.

2026-12-22. **K1a identifier capacity amendment submitted**: in-progress → in-review ([artifact §12](artifacts/K1a.md)). Claim `c09bae4c`; expectations `6b244864` (unchanged); candidate `67ed003d`. Record IDs `<P>-R` + canonical ≥3 ASCII digits and group IDs `<P>-G` + ≥2, no upper bound, one grammar for `k1-records/2` and `/3`; numeric order by (width, digits) without `int()`; labels r3 / `k1-records/3` kept (PROTOCOL §17). Checker self-test 198/198 (180 unchanged), id-controls 140/140, id-compat 8/8 (bytes, outputs and inventories identical; widened copies equivalent), id-faults 22/22, each normal and `-O`, and in a clean checkout. K1b.7a digest `db3a7cae…` unchanged; no accepted batch affected. Method lock unchanged (proposed hashes in artifact §12.8, for the re-accepting reviewer). The K1b layer keeps the old widths until the separate PLAN repair (D-K1b-4 items 6–7, artifact §12.9). K1b.7a accepted (provisional), K1b.7b changes-requested, PLAN accepted; no batch started.

2026-12-22. **K1a identifier amendment accepted** at `9da91fe9`, in-review → accepted. [Independent re-review](reviews/K1a.md) confirms D-K1b-4 items 1–5. Updated the protocol, schema and checker hashes in the method lock. No batch invalidated. PLAN amendment under items 6–7 precedes any extraction.
