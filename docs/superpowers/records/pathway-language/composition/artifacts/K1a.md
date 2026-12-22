# K1a — Structural-analysis protocol and pilot

Status requested: in-review (never "accepted").
Base commit: `19e76106a78f254d65c29ae24320df9961b39637` (K0 accepted). Claim commit: `88f4b42`. Prediction commit(s): none (K1a predicts nothing). Date: 2026-12-16.
Branch: `feat/ppl-composition-workstream`. Main advanced since previous accepted slice: no (`origin/main` = `6a7be52c51899d0399cdef2a0675f2d4e94e76ee`, as at K0).

**Repair (2026-12-16):** review [K1a](../reviews/K1a.md) (`88171da`) requested changes F1–F4. Repair claim `40384b0`; see [§8](#8-repair-2026-12-16-review-f1f4-and-scope-clarification). Sections 1–7 below are the original submission at `66b6a5d`, preserved as evidence. Where they state counts, method or checker results, §8 supersedes them.

## 1. Given → produced

**Given:** the pinned corpus ([manifest](../../corpus/manifest.json), 10 files); [SPEC](../SPEC.md) §6 provenance classes; [prompts/K1a.md](../prompts/K1a.md); CASES K-010, K-011; the accepted [K0 artifact](K0.md) and [review](../reviews/K0.md).

**Produced (all new; nothing existing was modified except the tracker row/log and one line in the artifacts README):**

| File | Purpose |
|---|---|
| [K1/PROTOCOL.md](K1/PROTOCOL.md) | analysis protocol r1: unit of analysis, coverage, modality, splitting and inheritance, conditions, 16 patterns, relations, ambiguity, omissions, provenance, citations, counting guidance, pilot refinements |
| [K1/records.schema.md](K1/records.schema.md) | record format `k1-records/1` and the checker's invariants and error codes |
| [K1/check-records.py](K1/check-records.py) | stdlib checker: records, `--corpus-hashes`, `--self-test` |
| [K1/corpus-classification.json](K1/corpus-classification.json) | K-010 classification with verified hashes and cited evidence (read by the checker) |
| [K1/records/GBS-Pregnancy-Care-Plan.json](K1/records/GBS-Pregnancy-Care-Plan.json) | pilot records for one care-plan source |

**Out of this slice:** records for any other source (K1b), the missing-information catalogue (K1b), the capability matrix and frequency analysis (K1c), any assessment of PPL support, any program, any clinical interpretation.

## 2. Authority

OD-K-1 item 3 ([DECISIONS](../DECISIONS.md)). SPEC §6 (provenance classes; design discussions cannot ground clinical requirements), §8.2 (checker controls: one negative control per claimed invariant plus a passing positive run), §8.5 / EXECUTE §5 (documentation slice: planning checks and `git diff --check`; no package baseline). No new proposal, no `D-K1a-m` raised: every methodological choice below is within the slice's authority and listed for review in §7.

## 3. Result

### 3.1 K-010 — corpus classification

All 10 manifest hashes were recomputed from the files and match (`check-records.py --corpus-hashes`, §6). The classification is machine-checked: each entry's hash equals the manifest and the file, and each cited excerpt is present at its lines.

| File | SHA-256 (verified) | Class | Source-grounded reason (cited lines verified by the checker) |
|---|---|---|---|
| GBS-Pregnancy-Care-Plan.docx.txt | `b97d8adc…e93a` | care-plan source | titled "Complete Clinical Care Plan" (1–2); patient-level instruction at 13 |
| gestational-diabetes-care-plan.txt | `def603cd…93bd` | care-plan source | "CARE PLAN DOCUMENT" (2), care-pathway title (6); conditional instruction at 207 |
| hypertensive-disorders-pregnancy-care-pathway.txt | `43c31b56…807e` | care-plan source | "COMPREHENSIVE CARE PATHWAY" (1); instruction at 244 |
| pregnancy-prior-uterine-surgery-care-pathway.txt | `bccd0c26…2b40` | care-plan source | "EVIDENCE-BASED CARE PATHWAY" (2–3); instruction at 815 |
| hyperthyroidism-pregnancy-structured.txt | `ea4a6cea…5737` | care-plan source | "CARE PLAN DOCUMENT" (2), care-pathway title (6); conditional instruction at 258 |
| Chronic_Hypertension_Pregnancy_Care_Pathway.txt | `15382949…77e4` | care-plan source | "CLINICAL CARE PATHWAY … Decision Support" (1–2); instruction at 318 |
| GERD-Pregnancy-Care-Pathway.txt | `937859b9…7032` | care-plan source | "CLINICAL CARE PATHWAY" (1); instruction at 95 |
| UTI_Pregnancy_Care_Pathway.txt | `f8b6ed55…3188` | care-plan source | "Care Pathway (U.S. Guidelines)" (1); instruction at 34 |
| temporal-logic-in-prism-node-pathway.txt | `5fb2b9b9…e92c` | **design discussion** | "Design Discussion Document" (2); "Draft for review — captures design reasoning" (6); system design, no care instructions |
| time-acuity-reading-of-data.txt | `420161d2…6908` | **design discussion** | "PROBLEM DEFINITION … A working catalogue of clinical scenarios" (1–3); illustrative scenarios for system design |

Result: 8 care-plan sources, 2 design discussions, as SPEC §6 expects. The checker refuses records whose source is classified `design discussion` (`E-SOURCE`; control "design discussion as source"), so the design discussions can motivate the method but cannot ground a record.

**Discrepancies (recorded, nothing modified):**

1. `GBS-Pregnancy-Care-Plan.docx.txt` is a document export: UTF-8 byte-order mark, CRLF line endings (264 CR), 129 tab characters from flattened tables, no final newline. The line and normalization rules (PROTOCOL §12) were written so citations are stable across these.
2. `Chronic_Hypertension_Pregnancy_Care_Pathway.txt` and `time-acuity-reading-of-data.txt` also have no final newline (the last line still counts as a line).
3. `temporal-logic-in-prism-node-pathway.txt` lines 49 and 79 contain speech markup (`<lexeme><grapheme>…</grapheme><alias>…</alias></lexeme>`) inside prose.
4. `time-acuity-reading-of-data.txt` Example Five (lines 118–136) discusses GBS culture validity; it is a design discussion and was not used to ground any GBS record.
5. The GBS reference list is numbered 15–21 (lines 259–265); references 1–14 are absent. No record depends on the references (excluded segment).
6. The corpus README still says D-M1-1 is open (already K0 finding K0-F2; not touched here).

### 3.2 K-011 — protocol, schema and checker

[PROTOCOL.md](K1/PROTOCOL.md) defines, without diagnosis-specific rules:

- **Unit of analysis**: one action (or definition) under one condition combination with one modality = one record; action parameters stay inside the record (§2).
- **Coverage**: every line of a source is in an `analyzed` or `excluded` segment with a fixed reason vocabulary, so nothing is skipped silently and excluded material remains countable (§3).
- **Modality**: ten values with a cue table; the cue must be present in the cited text (§4). Bare instructions stay `instructed`, never upgraded to `required`; bare "no X" is `not-required`, never `prohibited`.
- **Splitting and inheritance**: compound sentences, lists inside conditions, headings vs lead-ins vs regimen labels, inherited conditions (headings and lead-ins only), tables, lead-ins and summaries (§5).
- **Conditions**: role (`indication`, `prerequisite`, `exclusion`, `earlier-action`, `judgment`) with decision tests; scope (`point-of-care`, `current-episode`, `before-current-episode`, `unspecified`) only as stated; temporal flag; boolean logic (§6).
- **Patterns**: all 15 named patterns plus `other`, each with definition, inclusion, exclusion, positive example, counterexample and distinguishing guidance (§7). Thirteen patterns are **derived mechanically** from the recorded structure, and the checker requires them exactly; `repeated-assessment` and `other` are analyst-assigned. Overlaps are resolved by deciding the structure, not by choosing among patterns.
- **The required distinctions**:
  - alternative indication vs alternative action (7.1/7.13);
  - prerequisite vs indication (necessary-but-not-sufficient test, §6.1);
  - exclusion vs missing evidence (unknown state is its own indication; "no X" is `not X`, §6.1);
  - temporal restriction vs repeated assessment (7.8/7.11);
  - provider judgment vs incomplete authoring rule (stated delegation vs undefined criterion, 7.9/7.15);
  - shared evidence vs dependency between decisions (observation vs decision result, 7.6/7.7);
  - source omission vs implementation limitation (7.15, §11).
- **Relations, groups, repeated statements**: `restates` (excluded from distinct counts), `refines`, and the other relation types; groups for split records; duplicate citations allowed only within a group (§8).
- **Ambiguity** decided by the words, never by clinical plausibility; reading-dependent incompatibility is an ambiguity, not a conflict (§9, 7.14).
- **Omissions** recorded only on three textual triggers, describing the gap and never its content (§10, 7.15).
- **Provenance**: the five SPEC §6 classes with decision rules, examples and counterexamples (§11). K1 records use only `explicit`, `interpretation` and `unstated-clinical`; `authoring-assumption` and `implementation-limitation` arise only when authoring (K3/K4) or mapping to the language (K1c/K3), and the checker refuses them in K1 records (`E-PROFILE`) so current language capability cannot leak into extraction.
- **Citations and normalization** (§12), **counting guidance for K1c** (§12) and a self-review list (§13).

[records.schema.md](K1/records.schema.md) gives every field and the checker's 26 error codes, and lists what is **not** verified mechanically.

### 3.3 Pilot selection (decided before extraction)

**Selected:** `GBS-Pregnancy-Care-Plan.docx.txt`. The choice and its reasons were fixed and reported before any record was written. They are committed together with the records; there is no separate earlier commit (see §5, D1).

Reasons:

1. **Not used by earlier PAL work.** The provider-assessment loop built its programs and trials on the GERD and UTI sources. PAL [C4](../../provider-assessment-loop/artifacts/C4.md) screened GBS lines 12–14 and deferred it ("Defer clock/window interpretation"). No PAL program, `try/` scenario or trial uses GBS.
2. **Structural variety in a short source (265 lines).** It contains:
   - multiple indications from different time frames;
   - an unknown-status branch;
   - a result-validity window and prophylaxis-adequacy rules;
   - alternative and preferred regimens;
   - allergy-stratified branches and contraindications;
   - a three-way institutional choice;
   - requirements about a second person (the newborn);
   - a summary pathway that restates earlier text with changes;
   - code and evidence-grade tables to exclude.
3. **A hard citation test.** BOM, CRLF, tab-flattened tables and no final newline, so the citation rules were tested on the corpus's worst-formatted file.

The overlap with a design discussion (§3.1 item 4) was noted; it did not influence the records.

### 3.4 Pilot records

The pilot covers the whole source, with no cherry-picking: 105 lines in 4 analyzed segments and 160 lines in 6 excluded segments. The excluded segments are:
- title and blank padding (title-metadata);
- overview, and colonization statistics (background);
- the WHO/UK/US comparison (comparative-context);
- code tables (terminology-reference);
- evidence grades (evidence-grading);
- references (reference-list).

| Measure | Count |
|---|---|
| Records | **96** (93 not restating) |
| Record provenance | explicit 94 · unstated-clinical 2 · interpretation 0 |
| Conditions | 181: explicit 170 · interpretation 11 |
| Modality | instructed 33 · permitted 17 · definitional 9 · required 9 · prohibited 9 · recommended 8 · not-required 6 · descriptive 2 · unspecified 2 · discouraged 1 |
| Condition roles | indication 137 · exclusion 22 · earlier-action 12 · prerequisite 7 · judgment 3 |
| Condition scopes | unspecified 92 · point-of-care 67 · current-episode 17 · before-current-episode 5 |
| Groups (split constructs) | 20 |
| Relations | refines 29 · depends-on 13 · follows 13 · alternative-to 6 · exception-to 4 · restates 3 · about 2 · shares-evidence-with 1 |

**Patterns (records carrying each pattern):**

| Pattern | Records |
|---|---|
| temporal-conditions | 60 |
| conjunctions-alternatives | 49 |
| other | 22 |
| conditional-follow-up | 13 |
| exclusions-contraindications | 13 |
| alternative-recommendations | 10 |
| completion-of-earlier-actions | 10 |
| dependent-decisions | 10 |
| multiple-indications | 10 |
| repeated-assessment | 7 |
| mixed-evidence-scope | 6 |
| required-prerequisites | 6 |
| provider-judgment | 3 |
| missing-source-information | 2 |
| shared-evidence | 2 |
| conflicting-recommendations | **0** |

**`other` labels:** other-subject 14, institutional-policy 6, procedure-specification 5, action-precedence 2, evidence-precedence 1, computed-risk-model 1. These are pilot-level observations, not frequencies; K1c computes frequencies across sources.

**Interpretations (11 conditions, each labelled).** Each of these rests on layout or proximity, not on the words:
- GBS-R022 c1 and GBS-R024 c1: clindamycin and vancomycin read as regimens for high-risk allergy, because they are printed under that paragraph.
- GBS-R026 c1: the allergy-testing population is read from a rationale clause.
- GBS-R047, GBS-R048 and GBS-R049 c1: "appropriate prenatal antibiotics" are read as applying to the table rows marked for treatment.
- GBS-R068 and GBS-R069 c2/c3, and GBS-R070 c2: "either" and "otherwise" are read as referring to the two items of step 1.

**Omissions (2), each describing the gap only:**
- GBS-R076: the action when chorioamnionitis develops in a GBS-negative patient is not stated (trigger a).
- GBS-R086: "at-risk infants" is not defined (trigger b).

**Ambiguities (4).** None is resolved; where one reading would create a tension with another record, the tension is described in the ambiguity, not recorded as a conflict.
- **GBS-R031:** "immediately" may govern both verbs or only the first.
- **GBS-R051:** the heading says "at Labor Onset", the sentence says "at delivery".
- **GBS-R079:** "or consider NAAT" has three readings. One of them would be in tension with line 21.
- **GBS-R090:** "beta-lactam and clindamycin contraindications" may mean both or either. There is also a reading-dependent tension with line 40 (vancomycin for unknown susceptibility).

**How compound statements were split (examples):**
- Line 14: the screening exemption and the IAP indication become GBS-R003 and GBS-R004, linked by `depends-on` ("because they automatically receive IAP").
- Line 22: one sentence becomes three records (permission, positive follow-up, evidence precedence).
- Line 35: the contraindication and the requirement for susceptibility-guided therapy are split.
- Line 53: five records in two groups (culture unless already valid; empiric prophylaxis; stop if labor stops; positive and negative follow-ups).
- Lines 58–73 (flattened table):
  - the IAP and repeat-screening columns are collapsed to one record each, because their values are identical in every row;
  - the prenatal-treatment column becomes one record per row.
- Line 74: three alternative agents.
- Lines 76–81: the list item with its own cue ("consider via shared decision-making") is split from the lead-in's instruction.
- Line 251: "reserve" and "adjust" are split.

**Relationships:**
- **Summary pathway** (lines 116–134): `restates` only where nothing changes (GBS-R073 validity). Elsewhere it uses `refines`, because the summary changes modality or adds a time point. Three records restate.
- **Contraindications** (248–253): `exception-to` the regimens they restrict.
- **Neonatal observation rules:** `depends-on` the adequacy definition (GBS-R027).
- **EOS calculator:** `shares-evidence-with` adequacy, because line 128 states that dose timing is reused.

**Hard to classify:**
- table cells "No" (not-required vs prohibited);
- "reduces need for laboratory evaluation" (recorded as `descriptive`, not converted into a permission);
- whether the newborn is a pattern or a field (recorded as `other: other-subject`);
- institutional choice vs provider judgment (`other: institutional-policy`);
- "unless valid within 5 weeks" (completion of an earlier action, not an exclusion);
- "negative results do not override risk factors" (`other: evidence-precedence`).

**Protocol refinements caused by the pilot** are listed in PROTOCOL §14 (13 items). All were folded into r1. The pilot records were then regenerated from scratch under the final r1 rules and rechecked. During that pass the checker found:
- two `restates` links with a different modality (protocol violation, fixed);
- two omission records that shared a citation without a group;
- three source-order errors;
- four records where the derived pattern `mixed-evidence-scope` was missing or where a scope had been chosen wrongly.

### 3.5 Requirement-to-evidence table

| Requirement (prompt / case) | Evidence | Status |
|---|---|---|
| K-010 all 10 hashes verified | `--corpus-hashes`: 10 OK (§6) | met |
| K-010 classification with source-grounded reasons | §3.1; `corpus-classification.json` (checked, cited lines verified) | met |
| K-010 design discussions distinguishable, cannot ground requirements | class `design discussion`; checker `E-SOURCE` control (self-test and pilot copy) | met |
| K-010 discrepancies recorded, corpus unmodified | §3.1 items 1–6; corpus and manifest not in the diff | met |
| K-011 every pattern defined (definition, inclusion, exclusion, positive, counterexample, distinction) | PROTOCOL §7.1–7.16 | met |
| K-011 the seven required distinctions | PROTOCOL §6.1, 7.1/7.13, 7.6/7.7, 7.8/7.11, 7.9/7.15, §11 | met |
| K-011 unit, splitting, relationship preservation, headings/lists/tables/inheritance, repetition, overlaps, ambiguity, `other` | PROTOCOL §2, §5, §7.17, §8, §9, §7.16 | met |
| K-011 five provenance classes with rules, examples, counterexamples | PROTOCOL §11 | met |
| K-011 citation format (file, SHA-256, 1-based inclusive lines, verbatim excerpt) | PROTOCOL §12; schema §5; every pilot citation checked | met |
| K-011 schema + stdlib checker with every claimed invariant | schema §7 (26 codes); checker | met |
| K-011 `--self-test` with positive control and ≥1 negative control per invariant | 43/43 (40 negative, 3 positive); every code exercised | met |
| K-011 required controls: wrong hash, out-of-range lines, excerpt absent, unknown pattern, missing provenance | self-test and pilot copies (§6) | met |
| K-011 pilot on one care-plan source | `records/GBS-Pregnancy-Care-Plan.json`, checker pass | met |
| No interpretation presented as explicit | 11 interpretation conditions labelled; the checker cannot prove this (§6 semantic control) | met by review only |
| No executable program; no inferred clinical rule | no program or language file in the diff; omissions describe gaps only | met |

## 4. Case accounting

| Case | Primary / supporting | Expected evidence | Evidence produced | Status |
|---|---|---|---|---|
| K-010 | primary | classification table with verified hashes | §3.1; `corpus-classification.json`; `--corpus-hashes` 10/10 | exercised |
| K-011 | primary | protocol doc + checker + pilot records for one source | PROTOCOL r1, schema, checker (self-test 43/43), GBS records (96, checker pass) | exercised |
| K-006 | supporting (K1a–K9) | protected inputs unchanged | `check-protected.js`: 450 files, 0 problems (§6) | exercised |
| K-007 | supporting (each review) | diff-scope check | §6: diff touches only `composition/` (TRACKER, artifacts README line, K1a files) | exercised |

### Coverage gaps

None.

## 5. Findings

No finding of an SPEC §8.4 class arises: K1a executes no program. Two omissions are recorded as pilot records, not as findings; K1b catalogues omissions per source. Deviations and slice-level observations:

| ID | Kind | Observed | Disposition |
|---|---|---|---|
| D1 | deviation (process) | The pilot rationale was decided and reported before extraction but committed together with the records, not in an earlier commit. | Recorded; the rationale (§3.3) does not depend on the extraction. |
| O1 | checker gap found and fixed before submission | Fault injection showed the document-to-manifest hash comparison had no isolated control: every existing hash control was also caught by another path, so disabling it still gave 42/42. | Added control "consistent wrong hash in document and records". The fault now fails exactly that control (§6). |

## 6. Verification

Python 3.12.3 (stdlib only). No Node or package checks: documentation slice (EXECUTE §5, SPEC §8.5).

| Check | Command (from repository root) | Result |
|---|---|---|
| Corpus hashes (10) + classification | `python3 -I …/composition/artifacts/K1/check-records.py --corpus-hashes` | 10 OK; `RESULT: pass (0 problems)` |
| Pilot records | `python3 -I …/K1/check-records.py …/K1/records/GBS-Pregnancy-Care-Plan.json` | `RESULT: pass (0 problems)`; 96 records |
| Checker self-test | `python3 -I …/K1/check-records.py --self-test` | 43/43 (every error code has a control reporting exactly the intended code) |
| Pilot-copy mutations (disposable copies in scratch) | wrong hash · lines [13, 266] · excerpt moved to line 12 · unknown pattern · provenance removed · design discussion as source | each exit 1 with exactly `E-HASH`, `E-RANGE`, `E-EXCERPT`, `E-ENUM-PATTERN`, `E-FIELD`, `E-SOURCE`; unmodified copy exit 0 |
| Semantic limit (positive) | an `interpretation` condition relabelled `explicit` in a copy | accepted (exit 0), as expected: provenance correctness is semantic review, not a mechanical guarantee |
| Checker fault injection (copies; `--self-test` must fail the named control) | excerpt always found · excerpt not anchored to first/last line · document hash not compared · design discussion allowed · derivation disabled · K1 profile unchecked · no upper line bound · coverage contiguity unchecked · duplicate citations unchecked | fails respectively: 2 excerpt controls · "range wider than excerpt" · "consistent wrong hash…" · "design discussion as source" · 4 derivation controls · "implementation-limitation in K1" · "out-of-range lines" · "coverage gap" · "same citation without group"; no tracebacks; checker byte-identical afterwards (`sha256sum -c`) |
| Protected inputs | `node …/K0/check-protected.js` | 450 files, 0 problems |
| Planning checks | `python3 …/composition/check-pack.py` and `--self-test` | 0 errors; self-test "all controls passed" |
| Whitespace | `git diff --check` | clean |

The pilot-copy mutation and fault-injection scripts were run from the session scratch directory and are not committed; the table records their inputs and results.

**Not verified:**
- independent reproducibility of the extraction;
- inter-analyst agreement;
- semantic correctness of roles, scopes, provenance and exclusions.

Each of these needs an independent reviewer applying the protocol to the source. No clinical validation is implied.

## 7. Remaining work, limitations and handoff

**Methodological limitations:**

1. Line-granular coverage cannot prove that every requirement sentence inside an analyzed line was recorded; that is review work.
2. Classifications that two analysts could make differently under r1:
   - indication vs prerequisite for conditions such as "if available";
   - whether a time word fixes a scope;
   - whether a statement is `descriptive` or merely informational;
   - omission trigger (b) for coined vs clinical-observation terms;
   - modality for cue words not in the table.

   The cue table and the role tests reduce this, but agreement has not been measured.
3. `shared-evidence` is a conservative lower bound by design (explicit reuse only).
4. Strict scope assignment leaves 92 of 181 conditions `unspecified`. This under-counts `mixed-evidence-scope` relative to a clinical reading.
5. `restates` vs `refines` depends on modality equality. Summaries with different wording therefore count as distinct (linked) records.
6. The pilot found no literal conflict, so `conflicting-recommendations` is defined but untested on real text.
7. The protocol was refined during the pilot (PROTOCOL §14). K1b may surface further gaps; under prompts/K1b.md those return to a K1a repair.

**Decisions for the reviewer (methodological, within K1a's authority; no owner decision requested):**
- **(a)** The K1 provenance profile: only three of the five classes are assignable in K1, enforced by `E-PROFILE`.
- **(b)** Thirteen patterns are mechanically derived from the recorded structure.
- **(c)** The strict scope rule.
- **(d)** Evidence grades and terminology tables are excluded segments, not requirements.
- **(e)** The newborn as `other: other-subject` rather than a schema field.
- **(f)** The `descriptive` modality.

**Next handoff:** independent review of K1a under [REVIEW.md](../REVIEW.md). K1b stays queued until K1a is accepted. No further sources were analyzed.

## 8. Repair (2026-12-16): review F1–F4 and scope clarification

Repair mode (EXECUTE §9). Review commit `88171da9` (verdict changes-requested at `66b6a5d`); repair claimed at `40384b0`. The review, §§1–7 and every r1 file remain in Git history at `66b6a5d`; nothing in `reviews/` was changed. Scope: method, schema, checker and the GBS pilot only. No corpus, language, program, fixture, contract or other source changed, and no clinical meaning was decided.

### 8.1 Reproduction against `66b6a5d`

All findings reproduced before any change. Fresh pilot copy per probe, original checker and pilot from `git show 66b6a5d:…`.

| Finding | Reproduction | Observed |
|---|---|---|
| F1 | GBS-R090 (source 251) | `ambiguity` both/either recorded, yet `logic: "c1 and c2"`, both prerequisites `explicit` |
| F1 | GBS-R061 (source 89–90) | the "include" list recorded as nine-way `or`, statement adds "any"; `multiple-indications` counted |
| F1 | GBS-R035 c4 (source 53) | text "readmission more than 5 weeks after the culture": "after the culture" is not in the source, marked `explicit` |
| F2 | GBS-R070/R071 (source 117–120) | R071 logic `c1 and c2` (36 weeks, allergic). A positive history item leaves R070 closed but every R071 condition true |
| F3 | GBS-R088 c2, GBS-R089 c1 (source 248–250) | condition "contraindications heading", role indication, only carries the cue; R088 gains `conjunctions-alternatives` from it |
| F4 | `other: null`; `section.line: true` + heading = line 1 | exit 0, `RESULT: pass` |
| F4 | `patterns: [[]]`; `conditions: 1`; relation `target: []` | exit 1 via `TypeError` traceback, no diagnostic, no RESULT line |
| optional | GBS-R092 (source 252) | "Erythromycin: Removed from guidelines …" recorded as `descriptive` with no condition |

Baseline at `66b6a5d`:
- **Pilot:** 96 records (93 distinct), 181 conditions (170 explicit, 11 interpretation), 4 ambiguities, 2 omissions; checker pass.
- **Self-test:** 43/43.

### 8.2 Expected direction, decided before changes

| Correction | Records potentially affected | Expected direction |
|---|---|---|
| F1 settled-vs-open structure | every record whose logic combines list items without a stated connective, or whose connective is and/either (audit of all 96) | `multiple-indications` and `conjunctions-alternatives` may move from certain to reading-dependent; the number of ambiguities rises |
| F1 anchors | every temporal condition whose text names a reference event | condition texts lose added events; anchor ambiguities may rise; no pattern change (both readings temporal) |
| F2 shared conditions | all 20 groups (53 records), all non-grouped multi-clause sentences, every record under a condition-bearing heading | conditions and `exclusions`/`conjunctions` counts may rise; `restates` may become `refines` |
| F3 cue evidence | every record whose cue occurs only in a condition excerpt (7) and every condition excerpt containing its record's cue | cue-only conditions disappear (conditions and `conjunctions-alternatives` fall); no other pattern changes |
| optional R092 | R092 | one record fewer; coverage gains an excluded line |

No target count was set.

### 8.3 Revised method (PROTOCOL r2, `k1-records/2`)

The [protocol](K1/PROTOCOL.md) §15 lists the r2 changes. In short:

- **F1.** Record-level `logic` now means *structure settled by the text*: stated connectives or sufficiency words, counts of separate cases, or fixed protocol rules (§6.4).
  - **Structural ambiguity.** Lists without a connective, and/either wording and open qualifier scopes are recorded as a structural ambiguity in `ambiguities`, with one logic expression per reading and no record-level logic (§9).
  - **Patterns.** Patterns are derived per reading. Those in every reading stay in `patterns`; the rest go to `readingDependentPatterns`, which K1c must report separately and never add to definitive counts (§7.17, §12).
  - **Shared structure.** Conditions common to all readings carry what is true under every reading.
  - **Time anchors.** An anchor is explicit, interpreted (exactly one candidate event, `interpretation`) or open (a `temporal-anchor` ambiguity; condition text equals its excerpt).
  - **Uncertainty vs omission.** Uncertainty about meaning (ambiguity) is separated from missing information (omission).
  - **Smallest representation chosen.** No new record type. The existing ambiguity entry gains `kind` and reading objects that may carry `logic`, plus one pattern list.
  - **For K1b/K1c.** Analysts record readings instead of choosing one, and frequencies gain a second, "possible" column.
- **F2.** §5.1 gives six deterministic splitting rules:
  1. instruction-wide guards on every split record;
  2. branches and nested conditionals;
  3. one-conjunct qualifiers;
  4. open scopes as `qualifier-scope` ambiguities;
  5. declared groups with `shared` conditions, checked on every member and in every reading;
  6. no sharing across sentences.

  §5.3 adds the heading-level rule (no level markers → each heading ends at the next).
- **F3.** Cue evidence is `modalitySource`, a verified citation that plays no part in logic or derivation. Condition excerpts no longer count as cue evidence. A non-judgment condition that cites the cue is `E-CUECOND`. §4 has the heading/lead-in table (modality only, applicability only, both, shared lead-in, organizational).
- **F4.** The checker validates types before any use and keeps shape-invalid records out of derivation (§8.6).
- **Clarification.** §2 separates explicit instructions, descriptive statements, historical guideline changes and background. The new exclusion reason `guideline-history` (§3) accounts for such lines.

### 8.4 Complete pilot reassessment

**How the reassessment was done.** Every record was re-read against r2, and the changes were applied by a scripted repair of the reviewed JSON. The script is in session scratch and not committed. Its per-record change log is the table below. The checker then recomputed all derived patterns and validated every citation, coverage segment, group, reference and reading. The following were examined:

- **Groups:** all 20 (53 records).
- **Non-grouped multi-clause sentences:** lines 18, 21, 43, 46, 53, 55, 90 and 92.
- **Conditions inherited from headings or lead-ins:** all 38, in all 19 sections.
- **Interpretations and ambiguities:** all 11 interpretation conditions and all 4 r1 ambiguities.
- **Excerpts:** every condition excerpt, checked against its record's cue.

**Mapping from findings to records** (r1 → r2; ids stable; GBS-R092 retired, no dangling reference):

| Finding | Record(s) | Change | Source |
|---|---|---|---|
| F1 | R090 | both/either: readings `c1 and c2` / `c1 or c2`, no record-level logic; patterns unchanged (shared by both readings) | 251 |
| F1 | R061 | "include" list: `enumeration` readings `or` / `and`; statement drops "any"; `multiple-indications` → reading-dependent | 89–90 |
| F1 | R018, R021 | parenthetical lists without connective (line 31 has no "or"; R018's statement had added one) → `enumeration`; `multiple-indications` → reading-dependent | 31, 35 |
| F1 | R020, R089 | lists without connective (line 35; line 250's semicolon item) → `enumeration`; readings share their patterns | 35, 250 |
| F1 | R079 | "or consider NAAT": each of the three readings now has logic; c4/c5 cite "if present" as the indication one reading needs and the exclusion another negates; `exclusions-contraindications` → reading-dependent | 125 |
| F1 | R035 | c4 text no longer adds "after the culture"; open anchor (`temporal-anchor`: admission vs negative result) | 53 |
| F1 | R051, R052 | heading "at Labor Onset" vs "at delivery": `temporal-anchor` naming c1; R052 had lacked it | 75–81 |
| F1 | R031 | "immediately" scope kept as non-structural `qualifier-scope` (no condition differs; `temporal-conditions` certain via c1) | 53 |
| F2 | R070, R071 | R071 gains the "Otherwise" branch (c3, `interpretation` as in R070) and `follows R067`. R070 gains c3 "if penicillin-allergic" with a `qualifier-scope` ambiguity: the qualifier governs the request only, or the whole instruction. G14 declares both shared conditions | 117–120 |
| F2 | R054 | gains the sentence's guard "without risk factors" (c4) | 82 |
| F2 | R014, R015 | the first clause's population ("term women presenting with unknown GBS status and no risk factors") may or may not govern the "but … results" clause → `qualifier-scope` with per-reading logic; R014 `conjunctions`/`exclusions`/`temporal` and R015 `exclusions` → reading-dependent | 22 |
| F2 | R073 | inherits its heading "At labor presentation:" (c2); `restates R002` → `refines R002` | 121–122 |
| F2 | R050 | inherits heading "GBS Bacteriuria During Pregnancy" (c2) | 56, 74 |
| F2 | R056–R060 | inherit heading "Neonatal Monitoring After Maternal GBS" (L84; same-level rule) | 84–88 |
| F3 | R088, R089 | cue-only condition removed; cue cited by `modalitySource` (L248). R088 loses `conjunctions-alternatives`; R089 condition ids renumbered | 248–250 |
| F3 | R056–R060 | c1 excerpt no longer includes "allowing"; cue cited by `modalitySource` (L85) | 85 |
| F3 | R002, R014, R015, R047–R049, R073 | condition excerpts trimmed so they no longer quote the record's cue ("valid", "require", "do not override", "Appropriate", "valid if"); content unchanged | 13, 22, 74, 122 |
| optional | R092 | removed; line 252 excluded as `guideline-history` (G19 stays contiguous across the excluded line) | 252 |

**Examined and unchanged (F2):**
- G01, G03–G13, G15–G20 already carried their shared conditions.
- Omission records R076 and R086 carry no guard, by rule.
- The non-grouped sentences on lines 18, 21, 43, 46, 55, 90 and 92 hold one action each, or different sentences, so §5.1 rule 6 applies.
- R030/R031: the parenthetical "(unless valid within 5 weeks)" belongs to the culture only (rule 2).
- R023 is a separate action (D-zone testing) under the clindamycin regimen label, not a part of it.

**Paper check: R070/R071 against the two history states (structural, not clinical).** Both records are at 36 weeks. Readings A and B are R070's two readings of the trailing qualifier: in A it governs only the susceptibility request, in B the whole instruction.

| History | Allergic | R070 (A) | R070 (B) | R071 (r2) | R071 (r1, reviewed) |
|---|---|---|---|---|---|
| a history item positive | yes | closed | closed | closed | **open** (the defect) |
| a history item positive | no | closed | closed | closed | closed |
| neither positive | yes | open | open | open | open |
| neither positive | no | open | closed | closed | closed |

**Before and after.** The full counts are in the table below.
- **Corrected extraction:** changes where r1's own rules (§2, §5.3) were not followed. These are R050, R054, R056–R060, R071, R073 and R092, the cue-only conditions of R088/R089, R018's added "or", R035's added anchor and R052's missing ambiguity.
- **Revised counting rules:** per-reading derivation and the enumeration, connective and qualifier-scope rules. These move R014, R015, R018, R021, R061 and R079 patterns to reading-dependent.

| Measure | `66b6a5d` (r1) | repair (r2) | Explanation |
|---|---|---|---|
| Records | 96 | 95 | R092 removed (clarification) |
| Distinct (not restating) | 93 | 93 | −R092; R073 restates → refines (inherited heading) |
| Groups | 20 | 20 | |
| Conditions | 181 | 197 | −2 cue-only (F3); +16 (F2: R050 +1, R054 +1, R056–R060 +5, R070 +1, R071 +1, R073 +1; F2/F1: R014 +3, R015 +3; F1: R079 +2) |
| — in every reading | 181 | 188 | |
| — in some readings only | 0 | 9 | R014 3, R015 3, R070 1, R079 2 |
| Record provenance | explicit 94 · unstated-clinical 2 | explicit 93 · unstated-clinical 2 | R092 |
| Condition provenance | explicit 170 · interpretation 11 | explicit 185 · interpretation 12 | the added conditions are stated words; R071 c3 repeats R070's "Otherwise" interpretation |
| Records with ambiguity | 4 | 14 | F1 audit (R018, R020, R021, R035, R052, R061, R089) and F2 scopes (R014, R015, R070) |
| — structural (per-reading logic) | 0 (all four forced one logic) | 10 | R014, R015, R018, R020, R021, R061, R070, R079, R089, R090 |
| — non-structural | — | 4 | R031 qualifier-scope; R035, R051, R052 temporal-anchor |
| Omission records | 2 | 2 | unchanged; no ambiguity was turned into an omission or vice versa |
| Records with `modalitySource` (citation-only support) | 0 | 7 | R056–R060, R088, R089; contributes to no condition or pattern |
| Cue-only conditions | 2 | 0 | F3 |

| Pattern | r1 records | r2 certain | r2 reading-dependent | Change |
|---|---|---|---|---|
| temporal-conditions | 60 | 60 | 1 | R014 dependent; its certain set lost nothing |
| conjunctions-alternatives | 49 | 50 | 4 | +R050, +R073 (headings); −R088 (cue-only); dependent R014, R018, R021, R061 |
| other | 22 | 22 | — | |
| exclusions-contraindications | 13 | 15 | 3 | +R054, +R071 (shared guards); dependent R014, R015, R079 |
| conditional-follow-up | 13 | 14 | — | +R071 (follows R067) |
| alternative-recommendations | 10 | 10 | — | |
| completion-of-earlier-actions | 10 | 10 | — | |
| multiple-indications | 10 | 7 | 3 | R018, R021, R061 → dependent (enumerations) |
| dependent-decisions | 10 | 10 | — | |
| repeated-assessment | 7 | 7 | — | |
| required-prerequisites | 6 | 6 | — | R090 certain under both readings |
| mixed-evidence-scope | 6 | 7 | — | +R073 (point-of-care heading + current-episode validity) |
| provider-judgment | 3 | 3 | — | |
| missing-source-information | 2 | 2 | — | |
| shared-evidence | 2 | 2 | — | |
| conflicting-recommendations | 0 | 0 | — | |

No interpretation is classified `explicit`: the 12 interpretation conditions are R022, R024, R026, R047–R049, R068 (2), R069 (2), R070 and R071. Conditions used by only some readings are explicit words whose applicability lives in the readings (PROTOCOL §9).

### 8.5 Optional clarification: GBS-R092

R092 does not satisfy r1's own rules:
- §2 lists "guideline history" among non-requirements;
- a `descriptive` record must state how a patient-level condition changes a care action, and R092 had no condition.

It was removed, and line 252 is now an excluded `guideline-history` segment, so the passage stays accounted for. r2 §2 makes the general distinction explicit (instruction / descriptive / guideline history / background) and forbids turning a historical removal into a current prohibition. No other pilot record is guideline history. Line 255 (CDC→ACOG stewardship) was already unrecorded, as a program-level statement in an analyzed segment.

### 8.6 Checker (F4) and verification

`check-records.py` was rewritten around one rule: validate before use.
- **Typing.** Objects, lists and strings are typed before hashing, membership, iteration or comparison. Booleans are rejected as integers. Explicit `null` is an error except `modalityCue`. Nested citations are exactly `{lines, excerpt}` (a condition naming another file is now `E-FIELD`; it was silently accepted before).
- **Cascades.** A record with a shape error is kept out of derivation, and secondary diagnostics are suppressed where the cause is already reported (missing fields, invalid coverage positions, malformed group values).
- **No blanket handler.** There is no catch-all exception handler. Only `OSError`/`UnicodeDecodeError` (I/O, exit 2) and a malformed corpus manifest (configuration, exit 2) are caught, as before for I/O.
- **Schema alignment.** [records.schema.md](K1/records.schema.md) now matches the checker and lists every remaining non-mechanical item.

| Check | Command (repository root; `…` = `docs/superpowers/records/pathway-language/composition/artifacts`) | Result |
|---|---|---|
| Corpus hashes + classification (unchanged) | `python3 -I …/K1/check-records.py --corpus-hashes` | 10 OK; `RESULT: pass (0 problems)` |
| Pilot | `python3 -I …/K1/check-records.py …/K1/records/GBS-Pregnancy-Care-Plan.json` | `RESULT: pass (0 problems)`; 95 records |
| Self-test | `python3 -I …/K1/check-records.py --self-test` | **89/89** (below) |
| Review counterexamples, pilot copies, new checker | `other: null`; `section.line: true` + matching heading; `patterns: [[]]`; `conditions: 1`; relation `target: []` | each exit 1, `RESULT: fail (1 problems)`, no traceback, one diagnostic: `E-TYPE` at `requirements[0].other`, `.section.line`, `.patterns`, `.conditions`, `requirements[2].relations[0].target` |
| check-pack | `python3 …/../check-pack.py` and `--self-test` | `check-pack: 0 error(s)`; self-test "all controls passed" |
| Protected inputs | `node …/K0/check-protected.js` (system Node 20.20.0) | 450 protected files, 0 problems |
| Whitespace | `git diff --check`; `.github/scripts/ppl-whitespace.sh` | clean; PASS |

**Self-test composition (89).** Every control runs through the command-line entry point in a subprocess, checking exit status, the RESULT line and the absence of a traceback.
- **Positive controls (5):**
  - an extended synthetic document. It contains every contrasting case the repair request lists: explicit conjunction and disjunction; unresolved and/either; an enumeration without a connective; explicit, interpreted and open time anchors; readings that change patterns and readings that share them; headings that are modality-only, applicability-only, both or organizational; a lead-in with a shared condition; and a split "otherwise" instruction with an open trailing qualifier;
  - a `modalitySource` added to a record whose excerpt already holds the cue (accepted, patterns unchanged);
  - an id gap;
  - a group spanning excluded lines;
  - the synthetic classification.
- **Negative controls (84):**
  - all 40 r1 mutation controls with their original intent (the two group controls adapted to declared groups; "missing provenance" now requires E-FIELD alone, without a cascading E-TYPE);
  - 40 added mutation controls (record and classification documents);
  - malformed JSON;
  - a usage error (exit 2);
  - a missing file (exit 2);
  - a malformed manifest (exit 2).

  Every code, including the new `E-CUECOND`, has at least one negative control. 34 controls additionally require the exact code/path pairs, among them all five review counterexamples.

**Fault injection** (disposable checker copies; each compiles; checker byte-identical afterwards by `sha256sum -c`). A fault counts as detected only if the named control fails while the positive controls still pass; the exceptions are stated.

| Fault injected | Self-test | Failing control(s) |
|---|---|---|
| record-level logic allowed beside structural readings | 87/88 | structural ambiguity with definitive logic |
| connective/enumeration kind allowed without readings' logic | 88/89 | connective ambiguity beside definitive logic |
| reading-dependent patterns counted as certain (union) | 12/88 | the named control, and the positive controls as well: the valid synthetic document has open readings, so the fault rejects correct data |
| reading-dependent list unchecked | 85/88 | reading-dependent pattern listed as certain; … omitted; shared guard absent from a reading |
| partial readings allowed | 87/88 | one reading without logic |
| open-anchor text unchecked | 87/88 | open anchor completed in the condition text |
| shared condition of a group unchecked | 87/88 | shared branch condition dropped |
| shared condition per reading unchecked | 87/88 | shared guard absent from a reading |
| undeclared group allowed | 86/88 | undeclared group; groups not a list |
| cue-carrying condition allowed | 87/88 | cue carried by a condition |
| condition excerpts count as cue evidence | 87/88 | cue carried by a condition |
| `modalitySource` not verified | 86/88 | modality citation at wrong lines; modalitySource lines boolean |
| explicit null allowed | 87/88 | other: null without pattern other |
| boolean accepted as integer | 86/88 | section.line true with matching heading; modalitySource lines boolean |
| relation target type unchecked | 87/88 | relation target [] — **fails by traceback**, the reintroduced defect itself |
| pattern element type unchecked | 87/88 | patterns [[]] — **fails by traceback**, the reintroduced defect itself |
| shape gate before derivation removed | 85/88 | conditions 1; relation target []; relation type unhashable (cascading diagnostics on invalid data) |
| the nine r1 faults, re-anchored | 80–87/88 | same named controls as in §6 (plus the new modality-citation control for "excerpt always found") |

Denominators are as measured. Every row except the connective-kind row ran before that rule and its control were added, so with 88 controls; the connective-kind fault and the final self-test ran with 89.

**Pilot-copy challenges** (new checker; each a fresh copy):

| Challenge | Result |
|---|---|
| unresolved reading as logic beside its readings (R090) | `E-AMBIG` at `requirements[89].logic` |
| R090 reviewed form with its ambiguity kept as text | `E-AMBIG` (connective kind is structural) |
| reading-dependent pattern treated as certain (R061) | `E-PATTERN` ×3 (patterns; readingDependentPatterns) |
| open anchor completed in the condition text (R035 c4) | `E-AMBIG` at `conditions[3].text` |
| shared branch condition dropped (R071 "Otherwise") | `E-GROUP` at `requirements[70].conditions` + `E-PATTERN` |
| cue-only condition as reviewed (R088 c2) | `E-CUECOND` + `E-CUE` |
| malformed modality citation (R088 → line 249) | `E-EXCERPT` at `modalitySource.excerpt` |
| boolean citation line (`[true, 13]`) | `E-TYPE` at `source.lines` |
| all 7 `modalitySource` removed | 7 × `E-CUE` only: **no** `E-PATTERN`, so cue support changes no derived pattern |
| `modalitySource` added to 52 records whose excerpt has the cue | pass: citation support alone changes nothing |
| unmodified copy | pass |

**Semantic limits (contrasting review examples, not mechanical claims):**
- R090 in its reviewed form (ambiguity removed, `logic: "c1 and c2"`) is **accepted**. So is R061 in its reviewed form (nine-way `or`, no ambiguity).
- The checker cannot tell that a connective was read into text that lacks it. The reviewer must compare record-level logic with the excerpt: line 251 "beta-lactam and clindamycin contraindications" and line 90 "include: …, and poor perfusion" contain no sufficiency word. A rule for line 14 ("Two patient populations …") gives `or` by count, so R003/R004 keep definitive logic.
- Likewise:
  - an unrecognized open qualifier scope;
  - an incomplete `shared` list;
  - a condition that does not quote the cue but exists only to carry it.

  Each of these is a review question (schema §8).

### 8.7 Remaining limitations

1. The method's mechanical guarantees stop at representation consistency. Whether every open structure was recognized is semantic, and independent reproducibility is still unmeasured.
2. The enumeration rule records an `and` reading for every list without a connective, even where that reading is unlikely. This is deliberate, because the protocol decides by the words, not by plausibility. It moves three `multiple-indications` to reading-dependent and adds five structural ambiguities whose readings share their patterns.
3. Relations are not reading-dependent. A relation that would hold under one reading only (R079 "instead of IAP") is described in the ambiguity, not counted.
4. Action timing is not reading-dependent (R031). Where an open qualifier is the only temporal element, `temporal-conditions` would be under-reported; this does not occur in the pilot.
5. Heading levels: GBS marks none, so the same-level rule applies. A source with marked levels will exercise the other branch of §5.3 for the first time in K1b.
6. Limitations 1–7 of §7 still apply, except where this section supersedes the counts.

### 8.8 Decisions for independent review

Methodological, within K1a's authority; no owner decision raised (EXECUTE §8 not triggered):

- **(g)** Representing open structure as per-reading logic plus `readingDependentPatterns`, kept out of definitive counts.
- **(h)** The enumeration rule: both `or` and `and` readings for every list without a connective, with "two populations"-style counts and "any/all/either" words as the only settlers.
- **(i)** Open qualifier scopes on R014/R015 (line 22) and R070 (line 120), rather than one reading.
- **(j)** Two conditions on the same words with opposite roles (R079 c4/c5), so that the readings need not share a role.
- **(k)** `E-CUECOND` exempting `judgment` conditions ("consider" is both cue and delegation).
- **(l)** Same-level headings when the source marks no levels, which extends the L84 population to R056–R060 only.
- **(m)** Retiring GBS-R092 and keeping ids stable, with gaps allowed.

Decisions (a)–(f) of §7 stand.

**Finding → files → evidence:**

| Finding | Files | Records | Verification |
|---|---|---|---|
| F1 | PROTOCOL §6.4, §7.17, §9, §11, §12; schema §4–4.1; checker `check_ambiguities`, per-reading derivation | R014, R015, R018, R020, R021, R031, R035, R051, R052, R061, R070, R079, R089, R090 | controls: structural ambiguity with definitive logic, connective ambiguity beside definitive logic, reading-dependent pattern listed as certain / omitted, one reading without logic, identical reading logic, condition in no reading, open anchor completed, temporal-anchor without conditions; faults F1-*; pilot challenges |
| F2 | PROTOCOL §5.1, §5.3, §8.3; schema §3; checker group declarations and shared-condition check | R014, R015, R050, R054, R056–R060, R070, R071, R073; all groups declared | controls: shared branch condition dropped, shared guard absent from a reading, undeclared group, singleton group; faults F2-*; R070/R071 paper check; pilot challenge |
| F3 | PROTOCOL §4, §5.3; schema §4–5; checker `modalitySource`, `E-CUECOND` | R002, R014, R015, R047–R049, R056–R060, R073, R088, R089 | controls: cue carried by a condition, modality citation missing / at wrong lines / without the cue / on a cue-less record, modalitySource added (positive); faults F3-*; remove/add `modalitySource` demonstrations |
| F4 | checker (rewrite), schema general rules, §8–9 | — | the five counterexamples (self-test and pilot copies); 34 path-exact controls; usage, I/O and manifest exit-2 controls; faults F4-* |
| optional | PROTOCOL §2, §3; schema §2 | R092 removed; coverage 248–257 split | pilot check (coverage, G19 contiguity across the excluded line) |

**Tracker:** K1a in-review after the checks above. **Next handoff:** independent re-review of the repair under [REVIEW.md](../REVIEW.md). K1b stays queued.

## 9. Second repair (2026-12-16): neutral R089 wording (re-review F1)

Repair mode (EXECUTE §9). The [re-review](../reviews/K1a.md) at `16585d16` requested changes at `360e432`; this repair was claimed at `e39c5a7`. Only `statement` strings in the pilot changed. The protocol, schema, checker, conditions, readings, logic and patterns are unchanged. F2–F4 and R092 were not reopened.

### 9.1 The discrepancy

[Source line 250](../../corpus/GBS-Pregnancy-Care-Plan.docx.txt#L250) reads `* Clindamycin: GBS resistance or positive D-zone test; history of C. difficile colitis`. R089 records two readings: `c1 or c2 or c3` and `(c1 or c2) and c3`. Its statement read "Clindamycin is contraindicated with GBS resistance, a positive D-zone test, or a history of C. difficile colitis." The "or" carried across the semicolon states the first reading as source meaning; the two readings differ when only c3 is true. Reproduced against `360e432` before any change.

### 9.2 Review of all 14 ambiguity statements

A statement passes if it:
- holds under every recorded reading;
- does not add a connective, qualifier, anchor or condition the source lacks;
- does not drop the words that carry the recorded ambiguity.

The correction for a failing statement keeps the source's words, grouping and order.

| Record | Ambiguity | Outcome |
|---|---|---|
| R014 | qualifier-scope (line 22 population) | **corrected**. "A positive intrapartum PCR result requires IAP." separated the clause from the population clause whose scope is open, asserting the "any PCR result" reading. |
| R015 | qualifier-scope (line 22 population) | **corrected**, for the same reason as R014 (R014's clause is elided with "…") |
| R018 | enumeration | pass: list verbatim, no connective added ("penicillin" comes from the section heading) |
| R020 | enumeration | pass: list verbatim |
| R021 | enumeration | pass: names the category without the list; true under both readings |
| R031 | qualifier-scope ("immediately", non-structural) | pass: "start empiric GBS prophylaxis" holds under both readings and adds no timing. It omits a qualifier whose scope is open but asserts neither scope. |
| R035 | temporal-anchor | pass: ">5 weeks later" kept unanchored |
| R051 | temporal-anchor | pass: source words ("at delivery", "any of") |
| R052 | temporal-anchor | pass: source words |
| R061 | enumeration | pass: "with the listed key warning signs" is neutral between any and all (set in r2) |
| R070 | qualifier-scope (trailing "if penicillin-allergic") | **corrected**. "obtain a vaginal-rectal culture." dropped the qualifier whose scope is open, asserting reading A. The "(neither history item positive)" gloss is unchanged; it is c2's recorded interpretation, shared by both readings. |
| R079 | connective ("initiate IAP if present or consider NAAT") | **corrected**. "NAAT may be considered." dropped the "or" link, asserting the "regardless" reading. |
| R089 | enumeration (semicolon) | **corrected** (§9.1) |
| R090 | connective (and: both/either) | pass: "beta-lactam and clindamycin contraindications" verbatim |

Corrections (before → after):

| Record | Before | After |
|---|---|---|
| R089 | Clindamycin is contraindicated with GBS resistance, a positive D-zone test, or a history of C. difficile colitis. | `* Clindamycin: GBS resistance or positive D-zone test; history of C. difficile colitis` (verbatim excerpt, as the reviewer demonstrated) |
| R014 | A positive intrapartum PCR result requires IAP. | Intrapartum point-of-care PCR may be considered for term women presenting with unknown GBS status and no risk factors, but positive results require IAP. |
| R015 | A negative intrapartum PCR result does not override clinical risk factors that develop during labor. | Intrapartum point-of-care PCR may be considered for term women presenting with unknown GBS status and no risk factors, but … negative results do not override clinical risk factors that develop during labor. |
| R070 | At 36 0/7 weeks, otherwise (neither history item positive), obtain a vaginal-rectal culture. | At 36 0/7 weeks, otherwise (neither history item positive), obtain a vaginal-rectal culture with susceptibility testing request if penicillin-allergic. |
| R079 | At labor presentation, if GBS status is unknown, NAAT may be considered. | At labor presentation, GBS unknown → assess risk factors; initiate IAP if present or consider NAAT. |

Each corrected statement now carries source context that names a neighbouring record's action (R013, R014, R071, R078), as the reviewer's verbatim R089 does. That is the cost of keeping the source grouping; the record's own action is still identified by its structured fields.

### 9.3 Change isolation and counts

A structured JSON comparison of the pilot against `360e432` finds exactly 5 changed paths, all `requirements[i].statement`: R014, R015, R070, R079 and R089. No other field, record, coverage segment or group differs.

The checker summaries of `360e432` and the repaired pilot are identical once their input paths are normalized. Both exit 0 and report:
- 95 records (93 distinct), 197 conditions, 20 groups, 7 with `modalitySource`;
- record provenance explicit 93 / unstated-clinical 2;
- condition provenance explicit 185 / interpretation 12;
- every definitive and reading-dependent pattern count unchanged;
- 14 records with ambiguity (connective 2, enumeration 5, qualifier-scope 1 + 3 structural, temporal-anchor 3).

### 9.4 Verification

| Check | Result |
|---|---|
| `check-records.py --corpus-hashes` | 10 OK; pass |
| `check-records.py` on the pilot | `RESULT: pass (0 problems)` |
| `check-records.py --self-test` | 89/89 |
| `check-pack.py`; `--self-test` | 0 errors; all controls passed |
| `node …/K0/check-protected.js` | 450 protected files, 0 problems |
| `git diff --check`; `.github/scripts/ppl-whitespace.sh` | clean; PASS |

### 9.5 Limitations

- Statement neutrality is a review judgment; the checker does not verify it (schema §8). The rule above was applied by hand to the 14 ambiguity records only. Statements of the other 81 records were not re-examined, because without a recorded ambiguity they have no competing readings to resolve.
- R031 was kept as passing. Its statement omits an open qualifier without asserting either scope; a stricter rule would quote "immediately" in context.

**Tracker:** K1a in-review. **Next handoff:** independent re-review. K1b stays queued.

## 10. Method repair r3 (2026-12-17): K1b.3 blocker limitations

**Scope.** K-011 only, under EXECUTE §9. K-010 stays accepted. K1b.3 stays blocked, K1b.4 is not started, and no records, clinical content, corpus, engine, method-lock pins or owner decisions changed. **Base** `33036ef9` (blocker confirmation `be81e337`, submission `e8504fb`). **Claim** `fc94b2bf`. **Predictions** `ed865e32` (`K1a/reproduce.py`, `K1a/r3-expectations.md`; committed before the method changed and not edited since).

### 10.1 Reproduction (before the change)

`python3 -I K1a/reproduce.py` (output in r3-expectations §1; it gives the same output after the change because it calls the r2 rules on `/2` copies):
- **F1.** Of 17,000 read-once trees over 1–4 distinct conditions with `and`/`or`/`not`, 0 are unsatisfiable and 0 are tautologies. So no r2 logic can say "this requirement does not exist under this reading". On UTI copies, a reading with no logic gives E-AMBIG, and `c1 and not c1` gives E-LOGIC. Relabelling as instructed passes, but it changes the meaning; deletion passes, but it loses the broad reading.
- **F2.** Under r2, "Perform A only if no X" and "If no X, perform A" give identical records, and so do E and "A is permitted if X is absent". The collapsed pairs are [[4,5],[6,E]]. Affected UTI rows: R038, R043, R044, R069, R135, R136.

### 10.2 Alternatives considered

| F1 option | Judgment |
|---|---|
| **Reading marker `absent: true` / `unconditional: true` (chosen)** | Smallest: two optional boolean fields on an existing object. Existence stays per reading, so group consistency, patterns and counting follow the existing reading rules. |
| Record-level `existsIn: [reading…]` | This duplicates the reading list, needs a cross-reference to reading identity, and has two sources of truth. |
| New ambiguity kind `existence` | It cannot combine with the qualifier-scope question that actually causes absence (UTI line 511); one construct would then need two ambiguities. |
| Prose in the ambiguity description | Not mechanically visible. Patterns and counts would stay certain, which is the defect. |
| Logic constant `false` | It reads as "present, never applies" (an unmet condition), which is exactly the conflation F1 forbids. It also breaks the read-once grammar. |

| F2 option | Judgment |
|---|---|
| **Negated `prerequisite` plus polarity rules (chosen)** | No new field or role. `prerequisite` already means necessary-not-sufficient, and r2 only failed to allow it negated. E-POLARITY makes the invalid combinations mechanical. |
| New role `negative-prerequisite` | This duplicates `not`, and the role would then carry polarity, which is two encodings of one fact. |
| `necessary: true` on conditions | It is redundant with the role; `indication` + `necessary` would be contradictory and need its own rule. |
| Record-level force field | Force differs per condition within one record (R009: Y triggers, X is necessary). |
| Modality only | It cannot separate C from D: both are instructed. |

### 10.3 Exact changes

- `K1/PROTOCOL.md` r3:
  - header (revision and compatibility);
  - §4: a necessity qualifier is not a cue;
  - §6.1: prerequisite may be negated, plus a role/polarity table;
  - §6.1 "no X" sentence;
  - §7.17: absent readings and the analyst exception; prerequisite patterns whatever the polarity;
  - §9: existence readings and relations;
  - §12: possible requirements counted separately;
  - new §16 (16.1 existence rules 1–6, 16.2 groups/splits, 16.3 patterns/counts, 16.4 relations, 16.5 contrasts A–H, 16.6 compatibility).
- `K1/records.schema.md`: `k1-records/3` with a changes list, schema values, group `shared` (present readings), group construct consistency, cue words, readingDependentPatterns/analyst rule, reading fields, structural rules, the relation rule, `E-POLARITY`, and two "not verified mechanically" items.
- `K1/check-records.py` (stdlib):
  - accepts `/2` and `/3`; `v3` gates every new rule;
  - reading markers (E-TYPE, E-AMBIG, E-LOGIC);
  - all-absent, omission and kind restrictions;
  - shared conditions skipped on absent readings;
  - group construct consistency;
  - absent readings derive ∅;
  - analyst patterns reading-dependent on absent records;
  - E-REF both directions;
  - `check_polarity` (E-POLARITY);
  - necessity-word cue rule (E-CUE);
  - summary line "records absent under some reading";
  - self-test fixture DEMO3 (22 source lines → 27 records NEU-R001–R027) plus 30 r3/r2 controls. **Self-test 119/119** (89 existing, unchanged and passing).
- New `K1a/semantic-controls.py`, `K1a/faults.py`, `K1a/compat.py`, `K1a/uti-recovery.py`.

### 10.4 Before and after

| Source | r2 record | r3 record |
|---|---|---|
| UTI 511, broad/narrow scope over TMP-SMX | R135 `permitted`, cue "only if"; readings `c1 and not c2` / `c1` (narrow reading invented a TMP-SMX permission: re-review F2) | R135 `instructed`, cue null; c2 `prerequisite`; readings `c1 and not c2` / `{absent: true}`; no certain patterns; RDP conjunctions-alternatives, required-prerequisites, temporal-conditions; no relations |
| "Perform A only if no X" | X exclusion, `not X` (the same record as "If no X, perform A") | X prerequisite, `not X`; required-prerequisites |
| "If no X, perform A" | X exclusion, `not X` | unchanged (exclusion, `not X`) |
| "If X, perform A" with X negated as indication | passes | E-POLARITY |

### 10.5 Diagnostics and controls

New controls run under `--self-test`. Each names its code and path:

| Control | Code |
|---|---|
| 4 (every reading absent) | E-AMBIG |
| 5 (marker missing) | E-AMBIG |
| 6 (marker with logic) | E-AMBIG |
| 7 (empty logic) | E-LOGIC |
| 8a (non-boolean) | E-TYPE |
| 8b (`false`) | E-AMBIG |
| 8c (unconditional + logic) | E-AMBIG + E-LOGIC |
| 10 (unknown condition) | E-LOGIC |
| 11 (shared condition dropped from the only present reading) | E-LOGIC |
| 11b (missing from one of two present readings) | E-GROUP |
| 13 (certain pattern on an absent record) | E-PATTERN |
| 14a / 14b (relation from/to an absent record) | E-REF |
| 15 (contradiction instead of absence) | E-LOGIC |
| 16 (same construct, other reading order) | E-AMBIG |
| A2 / A3 (analyst pattern certain on an absent record / dependent without one) | E-PATTERN |
| U1 (two unconditional readings) | E-AMBIG |
| U2 (unconditional drops shared) | E-GROUP |
| O1 (omission with absent) | E-AMBIG |
| K1 (absent in an enumeration ambiguity) | E-AMBIG |
| 23 (necessity qualifier as cue) | E-CUE |
| 30a / P1 (positive exclusion in an instructed record / negated indication) | E-POLARITY |

The other required cases are positive controls: the fixture records for contrasts 1–3, 9, 12–21 and 25–29, plus A1. The r2 controls are L1 (marker in `/2` → E-FIELD), L2 (negated indication passes under `/2`) and L3 ("reserved" cue passes under `/2`).

**Semantic controls** (`K1a/semantic-controls.py`, assertions written from the source lines). The checker cannot see these. Each is detected by the semantic assertions while the checker passes:

| Case | Checker | Semantic assertions |
|---|---|---|
| 22 necessary condition as a trigger | pass | detected |
| 24 negated prerequisite as exclusion | pass | detected |
| 25 discouragement as prohibition | pass | detected |
| 30b prerequisite polarity lost | pass | detected |
| H invented requirement | pass | detected |
| F fabricated condition in place of an absent reading | pass | detected |
| 23 / 30a | E-CUE / E-POLARITY | detected |

The positive control passes both. These six are review obligations (schema §8, "not verified mechanically").

**Prediction deviation.** r3-expectations §3.2 predicted E-GROUP for control 11. The checker gives E-LOGIC, because dropping the shared condition from the only present reading leaves c1 unreferenced by every reading, which E-LOGIC catches first. The control keeps the predicted mutation and its actual code ("11 (as predicted)"). 11b adds the case the prediction meant: two present readings, one missing the shared condition, giving E-GROUP. A second deviation: the prediction expected E-GROUP only for U2, but its first control draft expected more. The prediction was right and the control was corrected to match it.

### 10.6 Deliberate faults

`python3 -I K1a/faults.py` patches a temporary copy, one fault at a time. Every patch matched exactly once and every patched copy compiled and ran its self-test to its summary line. The unmodified copy passed 119/119.

| # | Fault | Detecting control |
|---|---|---|
| 1 | missing logic treated as absent | r3 5 |
| 2 | all readings absent allowed (with distinct absent keys; removing the rule alone is an equivalent mutant, because two absent readings are already "not distinct") | r3 4 |
| 3 | absent treated as present-but-false | positive control r3 fixture (+16 others) |
| 4 | reading-dependent patterns promoted to definitive | positive control r3 fixture (+15) |
| 5 | shared conditions not required on present readings | r3 11b (+2) |
| 6 | shared conditions required on absent readings | positive control r3 fixture (+15) |
| 7 | negated prerequisite converted into a sufficient exclusion | positive control r3 fixture (+26) |
| 8 | satisfied prerequisite as permission (necessity cue accepted) | r3 23 |
| 9 | trigger polarity and role not distinguished | r3 30a, P1 |
| 10 | r2 records validated under r3 semantics | r2 L1, L2 |

Result: 10/10 detected.

### 10.7 Compatibility

`python3 -I K1a/compat.py <33036ef checker>` compares the base and revised checkers on each committed file:

| Record set | Records | Base r2 vs revised | `/3` dry run (schema field only) | Lexical migration candidates |
|---|---|---|---|---|
| GBS | 95 | pass / pass, byte-identical output | pass | 0 |
| THY | 132 | pass / pass, byte-identical | pass | 0 |
| GDM | 155 | pass / pass, byte-identical | pass | 0 |
| UTI | 149 | pass / pass, byte-identical | 2 × E-CUE (R135, R136: cue "only if") | 6: R038 c4, R043 c3, R044 c3, R069 c3, R135 c2, R136 c2 (negated exclusion under "only … no") |

The prediction (r3-expectations §4) held exactly.

Named rows checked by hand:
- **GBS-R014/R015/R022/R070/R090:** R022 and R090 already use positive `prerequisite` for "only if"; R014, R015 and R070 have no negated prerequisite or necessity cue. No change under r3.
- **GDM-R053/R069/R072/R079/R184/R204/R221:** the positive prerequisites (R053, R069, R079, R204) are valid under r3. R072, R184 and R221 have no negated indication/judgment and no positive exclusion outside prohibited/discouraged/not-required records (the `/3` dry run is clean).
- **THY-R210/R232/R247:** the dry run is clean, with no candidates.
- **UTI-R038/R043/R044/R069/R133–R136:** R133/R134 (avoidance) are unchanged. R135/R136 need the r3 representation (§10.8). R038/R043/R044/R069 are review candidates: each says "only … if no alternatives", which r3 would record as a negated prerequisite rather than an exclusion. That is a semantic decision for the re-accepting reviewer, not mechanical.

No accepted record is reinterpreted. All stay `k1-records/2` and are validated by r2 rules.

### 10.8 UTI blocker recovery (temporary copy only)

`python3 -I K1a/uti-recovery.py`: the copy declares `/3` and only R135/R136 are rewritten as in r3-expectations §5. The revised checker passes it (0 problems; "records absent under some reading: 1"). The matrix below is computed from structured fields only and matches the source wording in all 4 rows:

| Reading | Alternatives | TMP-SMX (R135) | Nitrofurantoin (R136) |
|---|---|---|---|
| both agents | yes | restriction present, necessary condition unmet | same |
| both agents | no | restriction present, necessary condition met | same |
| nitrofurantoin only | yes | no use requirement from this clause | restriction present, unmet |
| nitrofurantoin only | no | no use requirement from this clause | restriction present, met |

Additional checks, all pass:
- R133/R134 avoidance holds in every state;
- no permission is derived from meeting the necessary condition;
- the narrow reading has no TMP-SMX requirement;
- the absence of alternatives never triggers avoidance;
- c2 is a negated prerequisite;
- G30's trimester holds in every present reading;
- R135 has no certain patterns, and its reading-dependent patterns are conjunctions-alternatives, required-prerequisites and temporal-conditions;
- R136 has no exclusions-contraindications;
- R135 has no relations.

The committed UTI records are unchanged.

### 10.9 Verification

| Check | Result |
|---|---|
| `check-records.py --corpus-hashes` | 10 OK; pass |
| `check-records.py --self-test` | 119/119 |
| `check-records.py` on GBS, THY, GDM, UTI | pass (0 problems) each; output identical to the base checker |
| `K1a/semantic-controls.py`, `faults.py`, `compat.py`, `uti-recovery.py`, `reproduce.py` | pass; pass (10/10); pass; pass; output unchanged |
| `K1b/check-batches.py` | 0 errors; `--next` "continue K1a (active claim)" during the claim, "review K1a (top-level)" after the status change; the lock differs on the three method files and is tolerated because K1a is not accepted (check-batches line 370); pins unchanged |
| `check-batches.py --self-test`; `--lifecycle`; `--controls` (UTI) | all controls passed; 17 states passed; all applicable controls passed |
| `check-pack.py`; `--self-test` | 0 errors; all controls passed (with K1a in-review). While K1a was in-progress: 1 error, "more than one slice in-progress: ['K1a', 'K1b']" (§10.10) |
| `node K0/check-protected.js` | 450 protected files, 0 problems |
| `git diff --check`; `.github/scripts/ppl-whitespace.sh` | clean; PASS |

### 10.10 Limitations and findings

- **check-pack finding (outside scope).** When K1a is reopened while K1b is in-progress as a derived parent row, `check-pack.py` counts both as active claims. This contradicts K1b/README §5 ("this row … is not an active claim") and EXECUTE §1.5. It was not changed because it is outside the authorized files. It needs a PLAN-owner repair. It stops firing once K1a leaves in-progress (0 errors at in-review).
- Role and polarity choices remain review judgments. The checker enforces invalid combinations, not that "only if" was read as a prerequisite (the semantic controls show what review must catch).
- Cues like "reserve for", "acceptable" and "permitted" are not rejected; only cues made entirely of necessity words are.
- Absent readings are limited to `qualifier-scope` and `reference`. If a future source needs existence under another kind, that is a further method change.
- The lexical migration search can miss "only in the absence of …" phrasing with more than 40 characters between the words; the reviewer should treat its list as a floor.

### 10.11 Recommended revalidation

- **GBS, THY, GDM:** none required. They are valid r2 records with identical checker output and no `/3` dry-run problem or candidate.
- **UTI:** after r3 is accepted, resume K1b.3 repair with migration to `/3` at least for R135/R136. Decide R038/R043/R044/R069 (negated exclusion versus negated prerequisite) in that repair. The reviewer decides whether migration is required or optional for accepted batches.
- **Method lock:** only a K1a re-acceptance review updates the pins (README §7).

**Tracker:** K1a in-review. **Next handoff:** independent K1a re-review. K1b.3 remains blocked and K1b.4 queued.

## 11. r3 repair round 2 (2026-12-17): r3 review F1–F4

**Scope.** This is a bounded checker and verification repair under EXECUTE §9, for the [r3 review](../reviews/K1a.md) of `433b4cc` (review `0d69f26`). The r3 representations (existence readings, negated prerequisite, polarity and cue rules) are preserved. Not changed:
- PROTOCOL.md and records.schema.md (no contradiction found);
- the method-lock table and K1b/TRACKER;
- reviews, the four record files, corpus and classification;
- `reproduce.py` and `r3-expectations.md`.

K1b.3 stays blocked.

**SHAs.** Base `0d69f26`. Claim `283d83a`. Reproduction and expectations `fc78b87` (`K1a/reproduce-r3-review.py`, `K1a/r3-repair2-expectations.md`, committed before any fix). Implementation: this commit.

### 11.1 Reproduction at `433b4cc` (before)

`reproduce-r3-review.py <433b4cc pack> <33036ef9 pack>`, on archives of both revisions:

| Finding | Counterexample | Expected | Actual at `433b4cc` | After the repair |
|---|---|---|---|---|
| F1 | NEU-G02: R024's ambiguity copied to R022/R023 without markers, R023 reversed | E-AMBIG | exit 0 | exit 1, E-AMBIG at R023 |
| F2 | NEU-R024 kind `[]` / `{}` | E-TYPE, failed summary, no traceback | `TypeError: unhashable type`, no summary | exit 1, E-TYPE at `.kind`, no traceback |
| F3A | R135 broad `c1 and not c2` → `c1 or not c2` | uti-recovery fails | exit 0, pass | exit 1, fail |
| F3B | logic of NEU-R012 and R013 swapped | semantic violations for both | `[]` | R012 and R013 reported (truth table: X false, Y true) |
| F4 | revised checker exits 17 on every `/3` input | compat.py fails | exit 0, RESULT pass | exit 1, RESULT fail (compat-controls 2) |
| F4 header | base checker copied alone to `<tmp>/base.py` | documented procedure works | `IndexError: 2` | A bare copy still cannot start; by design the checker resolves the corpus from its location. The documented procedure is now a `git archive` of 33036ef9, tested from a fresh `mktemp -d` (compat.py header). |

### 11.2 Implementation

- **F1 (`check-records.py`, `check_cross`).** The group's matching set (same kind and normalized description) is collected first. When any member carries a valid `absent` or `unconditional` marker, the reference reading list is the one most marked members carry, with ties broken by value, never by position. Every member whose normalized reading texts differ gets E-AMBIG at `<record>.ambiguities`. Logic is never compared: different actions may have different expressions under the same labels (G12a/G12b). Unmarked sets are unconstrained (G6). `/2` documents never index ambiguities (L4).
- **F2 (`check-records.py`, new `amb_index_entry`).** An ambiguity enters the index only if:
  - `kind` is a string in the enum;
  - the description is a non-blank string;
  - `readings` is a list of at least two objects with non-blank string texts;
  - every marker present is exactly `true`.

  Otherwise it is left out of the index; its diagnostics come from the existing validation. There is no exception handler, and valid members are still compared among themselves (K-S1–S4).
- **F3.** New `K1a/logic_oracle.py`:
  - a bounded parser for the locked grammar, rejecting mixed `and`/`or` without parentheses;
  - truth tables;
  - per-state classification: absent / out-of-scope / met / unmet / applies;
  - ids mapped to concepts by condition text.

  It shares no code with the checker, and has no `eval` and no `assert`. `semantic-controls.py` and `uti-recovery.py` now compare, per reading: existence, truth-table equivalence of the actual expression, roles, modality and cue, plus patterns and relations for UTI. The expected values come from the source wording. `uti-recovery.py` adds the out-of-trimester states (8 rows) and five mutations. New `K1a/oracle-faults.py`.
- **F4 (`compat.py`).** Every run is classified (start, signal, traceback, summary, count, exit consistency). Mandatory checks:
  - inventory;
  - base pin `154e834a…` (the method-lock pin);
  - `/2` both valid and passing, with byte-identical stdout;
  - `/3` GBS/THY/GDM pass;
  - UTI fails with exactly E-CUE at `requirements[134]` and `[135]`, which must hold UTI-R135/R136.

  RESULT is the conjunction. The header carries the tested `git archive` procedure. New `K1a/compat-controls.py`.
- **Cross-cutting (`faults.py`).**
  - A patch that does not compile is reported, not raised.
  - A named control's failure counts only if it is not a traceback, unless the fault declares one (F2 reversion).
  - Two reversion faults are added.

### 11.3 Regression controls

`check-records.py --self-test`: **180/180** (119 original, unchanged, plus 61 new). The new ones:
- G1–G12b (18) and the permutations (16: one marked and one reversed member in every pair of slots, plus one marked member in each slot);
- K-kind (10), K-desc (4), K-readings (2), K-text (3), K-marker (2), and K-S1–S4 (4);
- r2 L4 and L5.

Each negative control requires the exact (code, path) set, a summary count equal to the listed diagnostics, exit 1 and no traceback. Each positive control requires exit 0 and `RESULT: pass (0 problems)`.

`semantic-controls.py`:
- **Oracle self-test:** pairs 1–10 (with 10a/10b) are all distinguished, each with its assignment or state. 11 hand-written truth values are correct. 4 positive controls are equivalent (formatting, De Morgan, double negation, id spelling). 7 malformed expressions are rejected without a traceback.
- **Fixture:** checker and semantic comparison both pass.
- **19 mutations, all detected semantically for the mutated record:**

| Mutation | Checker | Semantic |
|---|---|---|
| prerequisite→trigger (R001) | pass | detected |
| trigger→prerequisite (R002) | pass | detected |
| negated prerequisite→exclusion (R004) | pass | detected |
| discouraged→prohibited (R008) | pass | detected |
| R004 logic removed | pass | detected |
| AND→OR (R012) | pass | detected |
| OR→AND (R013) | pass | detected |
| R012/R013 swap | pass | detected |
| parentheses moved (R011) | pass | detected |
| inner connective changed (R011) | E-PATTERN | detected |
| negation moved (R015) | E-POLARITY | detected |
| negation removed (R010) | pass | detected |
| absent→present (R019) | pass | detected |
| unconditional→absent (R026) | pass | detected |
| permission introduced (R018) | pass | detected |
| invented requirement (H) | pass | detected |
| fabricated condition (F) | pass | detected |
| necessity cue (23) | E-CUE | detected |
| R005 logic removed (30a) | E-POLARITY | detected |

`uti-recovery.py`: the checker passes the `/3` copy and no semantic problems are found. Matrix, all 8 rows matching the source:

| Interpretation | Trimester | Alternatives | R133 / R134 (avoid) | R135 TMP-SMX use | R136 nitrofurantoin use |
|---|---|---|---|---|---|
| both agents | yes | yes | applies | restriction present, prerequisite unmet | same |
| both agents | yes | no | applies | restriction present, prerequisite met | same |
| nitrofurantoin only | yes | yes | applies | no use requirement from this clause | prerequisite unmet |
| nitrofurantoin only | yes | no | applies | no use requirement from this clause | prerequisite met |
| both agents | no | yes / no | outside its scope | outside its scope | outside its scope |
| nitrofurantoin only | no | yes / no | outside its scope | no use requirement from this clause | outside its scope |

The following distinctions are checked:
- the avoidance statements are independent of alternatives;
- a satisfied prerequisite is never a permission;
- an unmet prerequisite (both, available) differs from a nonexistent requirement (narrow);
- present-but-out-of-scope (both, trimester no) differs from absent (narrow);
- meeting the prerequisite outside the trimester does not make the requirement applicable.

Mutations, each detected for the named record:

| Mutation | Checker | Semantic |
|---|---|---|
| R135 AND→OR | pass | detected |
| R136 AND→OR | pass | detected |
| R135 narrow reading present | E-PATTERN | detected |
| R135 prerequisite→exclusion | E-PATTERN | detected |
| R136 permission introduced | pass | detected |

### 11.4 Fault controls

| Suite | Result |
|---|---|
| `faults.py` (checker) | 12/12 detected by their named control: the original 10, F1 reversion (first-member comparison; 21 controls fail, including G3b, G3a, G4 and G5a) and F2 reversion (raw kind indexed; K-kind empty array, non-empty array, empty object, non-empty object and K-S1 fail with TypeError, declared). The unmodified copy passes 180/180. |
| `oracle-faults.py` (F3 reversion) | 5/5: connective ignored (the review's defect), negation ignored, grouping lost, absent read as unconditional, roles ignored. The unmodified oracle passes both scripts. |
| `compat-controls.py` (F4) | 17/17. Control 1 exits 0, pass. Controls 2–15b exit 1, fail, each with its named check FAIL. |
| `compat-controls.py --compat <433b4cc compat.py>` (F4 reversion) | 16 of 17 controls not met: 2–11, 15a and 15b exit 0, pass; 12–14 fail without any named check. |
| `reproduce-r3-review.py` on the working tree (F1–F3 reversion counterpart) | F1, F2, F3A and F3B defects absent; at `433b4cc` all present. |

### 11.5 Compatibility

`compat.py <33036ef9 archive checker>`: **10/10 mandatory checks, RESULT pass.**

| Record set | `/2` base vs revised | `/3` dry run | Lexical candidates (info) |
|---|---|---|---|
| GBS | both pass, byte-identical | pass | 0 |
| THY | both pass, byte-identical | pass | 0 |
| GDM | both pass, byte-identical | pass | 0 |
| UTI | both pass, byte-identical | expected negative met: exactly E-CUE at requirements[134] (UTI-R135) and [135] (UTI-R136) | 6 (R038, R043, R044, R069, R135, R136) |

### 11.6 Prediction deviations (against `r3-repair2-expectations.md`)

1. **G5b and G10 locations.** The prediction reported every member when marked members disagree. The retained control r3 16 (unchanged) requires one diagnostic, at R025. The implementation therefore uses the order-independent canonical reference: the majority among marked members, ties broken by value. G5b gives E-AMBIG at [24] only; G10 gives [21] only.
2. **K-kind null / K-desc null.** These emit two diagnostics at one path ("explicit null" and "expected a string"). The control compares the summary count with the listed diagnostics, not with the number of distinct pairs.
3. **Control labels.** `[]`, `{}` and similar became words ("empty array"), because `faults.py` parses control names up to ` [`.
4. **Oracle gap found by its own fault suite.** The first grouping fault was a semantic no-op. The second (nested groups spliced) was symmetric, so expected and actual expressions coincided under the faulty oracle. Hand-written truth values were added to the oracle self-test, plus the inner-connective mutation of R011, which would have escaped. The fault is now detected.
5. **compat locations.** The checker names locations by the file's basename, so expected UTI locations use `<basename>.requirements[…]`.
6. **F4 header probe.** It still fails by design (see 11.1). The repair is the corrected, tested procedure.
7. The predicted checker results for the semantic mutations held, except "inner connective changed", which was not predicted (E-PATTERN).

### 11.7 Change isolation

- Changed files are only `check-records.py`, `K1a/{compat,faults,semantic-controls,uti-recovery}.py`, the new `K1a/{logic_oracle,oracle-faults,compat-controls,reproduce-r3-review}.py` and `r3-repair2-expectations.md`, `K1a.md` and `TRACKER.md`.
- `reproduce.py` is identical to `ed865e3` and its output is unchanged. `r3-expectations.md` is unchanged. `r3-repair2-expectations.md` is unchanged since `fc78b87`.
- The four record files are unchanged, and the `/2` checker output is byte-identical to the 33036ef9 checker. Corpus hashes are 10 OK. The classification is unchanged.
- The method-lock table and K1b/TRACKER are unchanged. `check-batches` tolerates the changed checker while K1a is not accepted.

### 11.8 Cross-cutting audit (round-2 prompt §6)

- **Repaired, because they reproduce a finding:**
  - uti-recovery `eval` and `assert` (F3);
  - role-based conjunction rebuild (F3);
  - compat ignoring `/3` failures, crashes, missing summaries and inventory (F4);
  - faults.py counting crashes or non-compiling patches as detection (fault-test reliability for F1/F2).
- **Observations, unrelated and not changed:**
  - `reproduce.py` (historical prediction file) uses `eval` on expressions it generates itself, never on record input.
  - `reproduce-r3-review.py` always exits 0; it is a reproduction report, not a gate.
  - The lexical migration search remains informational.
- No verification script uses `assert`. Under `python3 -O`, semantic-controls, uti-recovery, oracle-faults, compat, compat-controls and the checker on the UTI records give the same results as without it.

### 11.9 Verification

| Check | Result |
|---|---|
| `check-records.py --corpus-hashes` | 10 OK; pass |
| `check-records.py --self-test` | 180/180 |
| four record files | pass (0 problems) each |
| `reproduce.py` | unchanged output |
| `semantic-controls.py`, `uti-recovery.py`, `oracle-faults.py` | pass, pass, pass |
| `faults.py` | 12/12, RESULT pass |
| `compat.py`; `compat-controls.py` | 10/10 RESULT pass; 17/17 RESULT pass |
| `K1b/check-batches.py`, `--self-test`, `--lifecycle` | 0 errors; all controls passed; all states passed |
| `check-pack.py`, `--self-test` | During the claim: 1 error, the known derived-parent finding (planning checker not changed). In-review: 0 errors; all controls passed. |
| `node K0/check-protected.js` | 450 protected files, 0 problems |
| `.github/scripts/ppl-whitespace.sh`; `git diff --check` | PASS; clean |

Reproducible commands, from the repository root, with `P=docs/superpowers/records/pathway-language` and `K=$P/composition`:

```
B=$(mktemp -d); git archive 33036ef9 "$P" | tar -x -C "$B"; BC="$B/$P/composition/artifacts/K1/check-records.py"
python3 -I $K/artifacts/K1/check-records.py --self-test
python3 -I $K/artifacts/K1a/semantic-controls.py; python3 -I $K/artifacts/K1a/uti-recovery.py
python3 -I $K/artifacts/K1a/oracle-faults.py; python3 -I $K/artifacts/K1a/faults.py
python3 -I $K/artifacts/K1a/compat.py "$BC"; python3 -I $K/artifacts/K1a/compat-controls.py "$BC"
A=$(mktemp -d); git archive 433b4cc "$P" | tar -x -C "$A"
python3 -I $K/artifacts/K1a/reproduce-r3-review.py "$A/$P/composition" "$B/$P/composition"   # before
python3 -I $K/artifacts/K1a/reproduce-r3-review.py $K "$B/$P/composition"                    # after
python3 -I $K/artifacts/K1a/compat-controls.py "$BC" --compat "$A/$K/artifacts/K1a/compat.py" # F4 reversion
```

### 11.10 Limitations and review questions

- **Disagreeing marked members.** The canonical reference reports the member(s) outside the majority, with ties broken by value. The diagnostics are order-independent, but in a tie the flagged member is the one with the lexicographically larger reading list, which need not be the one the analyst got wrong. Review question: is one diagnostic per deviating member preferable to reporting all members?
- **Oracle grammar.** The oracle rejects mixed `and`/`or` without parentheses. The checker accepts them with `and` binding tighter. No record in the fixture or in R133–R136 mixes them. The semantic layer covers the neutral fixture and UTI 508–511 only; it is not a general extraction oracle.
- **Equality of reading texts.** Group consistency compares normalized reading texts exactly. Readings with the same meaning but different wording count as different constructs.
- **Planning checker.** The `check-pack.py` derived-parent active-claim issue is unchanged and outside scope.

No owner decision is required. **Tracker:** K1a in-review. **Next handoff:** independent K1a re-review. K1b.3 remains blocked.

## 12. Identifier capacity amendment (2026-12-22): D-K1b-4 items 1–5

**Scope.** This is a bounded method repair under EXECUTE §9, for the [K1a reopening](../reviews/K1a.md) at `091ea545`, recorded in `4681191e`, following approved [D-K1b-4](../DECISIONS.md#4-raised-decisions) (Option C with refinements). Owner: "Great, I approve D-K1b-4 Option C with your refinements." It covers items 1–5: record IDs past R999, group IDs past G99, no fixed upper bound, and preserving every accepted ID, record, relation, citation and historical reference. Items 6–7 (K1b.7b–7e block reallocation, earlier-part change IDs) are left to the separate K1b PLAN repair (§12.9). No extraction was resumed and no clinical interpretation was changed.

Not changed:
- the record files, including the GBS pilot;
- the corpus and its classification;
- reviews and batch artifacts;
- the method-lock table, K1b/TRACKER, the K1b checker, prompts and the PLAN artifact;
- earlier K1a evidence and expectations files.

**SHAs.** Pre-claim `4681191e32e9ee913f88f9f212aae7c18f9cede8`. Claim `c09bae4c`. Expectations `6b244864` ([id-expectations.md](K1a/id-expectations.md), [id-expectations.json](K1a/id-expectations.json) sha256 `93bd1ab3…f524`, unchanged since). Candidate: the implementation commit. Submission: the commit setting K1a in-review (§12.10).

### 12.1 Reproduction (before)

[id-expectations.md §1](K1a/id-expectations.md#1-reproduction-at-4681191e) (`K1a/id-reproduce.py`, on disposable copies of the hyperthyroidism file):
- R999 and G99 are accepted.
- R1000 gives exactly `E-ID … expected THY-Rnnn`.
- G100 gives `E-GROUP … expected THY-Gnn` plus two undeclared-member errors.
- A tail renumbered to R1000–R1005 gives six `E-ID`, while its `refines` edges still resolve and the rejected IDs drop out of the order check and derivation. That is the inconsistency between declarations and references.

On the base, `id-controls` scores 90/140 and every widened copy of the eight files is rejected. The base also accepts `NEU-R` + three Arabic-Indic digits, `NEU-G00` and `NEU-G` + two Arabic-Indic digits: latent `\d` defects, unused by any accepted file. The PLAN capacity figures reproduce (`capacity.txt` byte-identical). The K1b.7b insertion wording follows the independent PLAN review's clarification: one insertion immediately before the last record still fits.

### 12.2 Implementation

| File | Change |
|---|---|
| `artifacts/K1/check-records.py` | `REC_NUM` = `(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2,})`, `GRP_NUM` = `(?:0[1-9]|[1-9][0-9]+)` and `id_key(rid)` = `(len(suffix), suffix)` defined once. They are used by the record-ID check, the group-ID check and the order check (filter and key). No `int()` on IDs. `_run_cli` passes `-O` to the child when optimized. Self-test: `_id_controls()` adds 18 controls (198 in all); the 180 existing controls are untouched |
| `artifacts/K1/PROTOCOL.md` | status line; §8.3 group form; §16.6 note; new §17 (grammar, order, capacity, compatibility and version) |
| `artifacts/K1/records.schema.md` | amendment change list; §3 and §4 `id` rules |
| `artifacts/K1a/id-*.py`, `id-expectations.*` | evidence (expectations commit) and `id-faults.py` |

Diagnostic codes and messages are unchanged (`E-ID … expected <P>-Rnnn`, `E-GROUP … expected <P>-Gnn`, with "nnn/nn" defined as at least three/two digits); no new code. Duplicate detection, reference resolution, group membership, `restates` direction, absent-reading relation rules and pattern derivation already use the exact string, so they needed no change. Python's `int()` digit limit (4300) is not reached because no ID is converted, and `sys.set_int_max_str_digits` is not touched. Malformed values give the existing controlled diagnostics, never a traceback (RT/GT controls, 5001-digit invalid forms).

**Version.** Labels `r3` and `k1-records/3` kept (PROTOCOL §17.4):
- every accepted file is byte-identical with identical output;
- no field meaning changes;
- every accepted ID is canonical;
- the only newly rejected spellings (R000, G00, non-ASCII digits) occur nowhere.

A new label would force migration of the accepted files and of the K1b.7a digest without changing any meaning. The r3 round 2 repair set the precedent of changing behaviour under the same label. **One grammar for both formats** (`/2` and `/3`): the grammar is not an r2/r3 semantic difference, and a per-version branch would keep the `\d` defects for `/2`. *Judgment for review.*

### 12.3 Boundary and negative controls (`K1a/id-controls.py`, 140)

| Run | Result |
|---|---|
| repaired checker, normal | 140/140 as expected (exact multiset of code, path and message; exit; RESULT; no traceback) |
| repaired checker, `python3 -O` (children inherit `-O`) | 140/140 |
| base checker | 90/140; the 50 misses are exactly the controls marked "differs from the baseline" |

The categories and expectations are those of [id-expectations.md §5](K1a/id-expectations.md#5-control-expectations-id-controlspy-140-controls):
- record accept 11 (R001/R009/R010 in the fixture; R099 … R100000; 60 and 5001 digits), reject 33, prefix/kind 13, non-string 5;
- group accept 11, reject 25, prefix/kind 7, non-string 5;
- identity 2, ordering 8, group 6, relation 7, equivalence 2;
- `k1-records/2` 5.

Checker self-test: **198/198** normally and under `-O` (180 existing + 18 `ids` controls mirroring the same expected pairs).

### 12.4 Compatibility of existing records (`K1a/id-compat.py BASE NEW`)

8/8, normally and under `-O`. For each file:
- the bytes are identical, with SHA-256 as in id-expectations §6;
- the base and repaired checkers print byte-identical output with the same exit;
- the JSON inventory is identical (records, distinct records, conditions, groups, ambiguities, structural ambiguities, absent readings, omissions, relation counts, pattern counts, and digests of IDs, relations and memberships);
- a widened copy (R(n) → R(n+1000), G(m) → G(m+100), every reference included) gives exactly the original output;
- the base checker rejects that copy.

| File | Format | Records / groups | Result (both checkers) | Widened copy: base checker |
|---|---|---|---|---|
| GBS (pilot) | /2 | 95 / 20 | pass | 95 E-ID, 73 E-GROUP |
| THY | /2 | 132 / 25 | pass | 132 E-ID, 89 E-GROUP |
| GDM | /2 | 155 / 35 | pass | 155 E-ID, 144 E-GROUP |
| UTI | /3 | 149 / 34 | pass | 149 E-ID, 151 E-GROUP |
| GERD | /3 | 165 / 24 | pass | 165 E-ID, 110 E-GROUP |
| CHTN | /3 | 243 / 40 | pass | 243 E-ID, 172 E-GROUP |
| UTSURG | /3 | 294 / 55 | pass | 294 E-ID, 295 E-GROUP |
| HDP (K1b.7a, partial) | /3 | 85 / 14 | exactly `E-COVER … coverage ends at 382, file has 1678 lines` | 85 E-ID, 80 E-GROUP |

`check-batches.py --digest K1b.7a` is `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e` (unchanged). All 1565 accepted record and group IDs are canonical. **No accepted batch is affected; none needs reopening for semantic correction.** That determination belongs to the re-accepting reviewer (K1b README §7 rule 9).

**Structural equivalence.** Controls X24 (the whole r3 fixture widened) and X25 (the same with an injected relation error), and id-compat (4) on all eight real files, show:
- identical diagnostics, derived patterns, relation resolution, group behaviour and ambiguity behaviour under the explicit ID mapping;
- that widening changes nothing in the meaning of an extracted care plan.

### 12.5 Fault injection (`K1a/id-faults.py`)

22/22 detected by their intended controls, normally and under `-O`. Each fault:
- was applied to an isolated copy at the checker's directory depth, then compiled;
- needed the `id-controls` run to complete;
- had every named control fail.

The positive campaign passed 140/140 before and after, and the working checker stayed byte-identical (sha256 `5581e22b…7df5`). F19 (`int()` restored) is detected as a traceback (ValueError, digit limit) in the 5001-digit controls, the one case designed to catch an exception.

| Fault | Intended control(s) | Controls failing in all | Checker self-test on the copy |
|---|---|---|---|
| F01 record ceiling | RA-1000 | 27 | 188/198 |
| F02 group ceiling | GA-100 | 17 | 196/198 |
| F03 R000 | RR02 | 2 | 197/198 |
| F04 G00 | GR01 | 1 | 197/198 |
| F05 leading zeros | RR08–RR10 | 4 | 197/198 |
| F06 under-width | RR03, RR05 | 2 | 198/198 |
| F07 Unicode digits | RR14 | 7 | 196/198 |
| F08 mixed digits | RR18 | 2 | 198/198 |
| F09 lexical compare | X05, X06 | 13 | 194/198 |
| F10 skip ≥4 digits in order | X05, X08 | 4 | 195/198 |
| F11 widened duplicate record | X01 | 1 | 197/198 |
| F12 widened duplicate group | X02 | 1 | 198/198 |
| F13 relation across widths rejected | X13 | 6 | 196/198 |
| F14 unknown widened target | X17 | 2 | 197/198 |
| F15 mixed-width groups rejected | X19 | 15 | 196/198 |
| F16 undeclared widened group | X20 | 27 | 196/198 |
| F17 truncated key | X08 | 1 | 197/198 |
| F18 normalized record ID | RR10 | 4 | 197/198 |
| F19 `int()` key | RA-(5001d) | 3 (traceback) | 196/198 |
| F20 any prefix | RP00 | 4 | 198/198 |
| F21 widened ID dropped from participation | X14 | 4 | 196/198 |
| F22 group reference normalized | X22 | 5 | 198/198 |

The 18 self-test controls alone miss F06, F08, F12, F20 and F22; the 140-control battery is the detection evidence (noted for the reviewer).

### 12.6 Other verification

| Check | Result |
|---|---|
| `check-records.py --corpus-hashes` | pass (0 problems) |
| K1a `semantic-controls`, `faults`, `uti-recovery`, `oracle-faults` | each RESULT pass, exit 0; `logic_oracle.py` exit 0 (library self-check, no output) |
| `compat.py` with the `33036ef9` base checker | 7/10, RESULT fail; output identical at the base and after the repair (only the printed checker and record paths differ) |
| `compat-controls.py` | 16/17 (control 1), identical at the base and after the repair |
| `check-batches.py`; `--next`; `--digest K1b.7a`; `--partial K1b.7a` | 0 errors; "continue K1a (active claim)" (candidate), "review K1a" (submission); digest unchanged; `--partial` exit 1 with its two established errors (extent 1–550), output byte-identical to the base |
| `check-batches.py --self-test` | all controls passed (K1b files unchanged) |
| `check-pack.py`, `--self-test` | the known derived-parent finding ("more than one slice in-progress: K1a, K1b") while K1a is in progress, as at the previous K1a claim `283d83a`; re-run at submission |
| `artifacts/K0/check-protected.js` | 450 protected files, 0 problems |
| `ppl-whitespace.sh` (repository root), `git diff --check` | clean |

**Historical compatibility discrepancy, investigated.** `compat.py` was written for the four record sets of the r3 repair, and its three failing checks come from later accepted work, not from identifiers:
1. inventory: eight files instead of four, after K1b.4–K1b.7a;
2. UTI `/2`: UTI was migrated to `/3` in K1b.3 repair 3, and the pre-r3 checker rejects it;
3. the UTI `/3` dry-run negative: R135/R136 were repaired in K1b.3 repair 3.

`compat-controls.py` control 1 inherits failure 1. Both outputs are identical on the base tree and on the repair, so the discrepancy is unchanged and unrelated. The historical expectations are not edited.

### 12.7 Consumer inventory

[id-expectations.md §9](K1a/id-expectations.md#9-consumer-inventory) (classes A–E): unchanged by implementation. Class A items are done: the three checker sites, `_run_cli`, PROTOCOL and the schema.

### 12.8 Proposed method-lock update (not applied; reviewer only, K1b README §7 rule 8)

| File | Pinned | Proposed | Changed | Reason |
|---|---|---|---|---|
| `artifacts/K1/PROTOCOL.md` | `6475f3ff2d80e3661aa7aa4156da0c6638a75b25dafc70e9d3aeb2ba48fddb08` | `18e68933c45112fe5404053ce92ba918a91a267bdd02c0878c2941b262d0da3c` | yes | §17 grammar, §8.3, §16.6, status |
| `artifacts/K1/records.schema.md` | `d49223ff0d596b8aa3ba7c387e751d003a1fb2ef8b7d8502114898b6c3f1b2b5` | `102a52412fb4a640ff1341238e5d8f0030aa5f93c9f313a47c94e03b3e89ae48` | yes | ID rules, change list |
| `artifacts/K1/check-records.py` | `0bb496b4c266e46d67c8bb1ca18b5004e9087adc2486e278ffbc451fa4163af6` | `5581e22b4b281890be58991fcdf0725545c8f201f0c03ff7a33674bb63137df5` | yes | canonical grammar, `id_key`, 18 self-test controls, `-O` pass-through |
| `artifacts/K1/corpus-classification.json` | `3b767911…849c` | same | no | — |
| `artifacts/K1/records/GBS-Pregnancy-Care-Plan.json` | `26f4fbe5…4e96` | same | no | pilot unchanged |

### 12.9 Requirements for the separate K1b PLAN repair (D-K1b-4 items 6–7; not implemented)

Until that repair is accepted, the K1b layer still rejects widened IDs: `check-records.py` accepting HDP-R1000 does not mean K1b supports it. The checks that keep the old widths are in `K1b/check-batches.py`:
- `id_block` (`R(\d{3})` ranges, l. 187);
- record identity (`-R\d{3}`, l. 899);
- group identity (`-G\d{2}`, l. 906);
- part membership by block (ll. 920, 1184);
- change rebinding (l. 952);
- change IDs `C-7x-\d{2}` (≈ l. 1006; this also admits `00` and non-ASCII digits).

Required:
1. **Allocations.** K1b.7a R001–R229 (unchanged); K1b.7b R230–R599; K1b.7c R600–R1399; K1b.7d R1400–R2299; K1b.7e R2300–R2599; R2600 upward unallocated. Update the K1b/TRACKER parts ledger, K1b README §8.1 and prompts K1b.7b–7e.
2. **Block parsing.** Use the canonical `REC_NUM` grammar on both ends of a range, compare by (width, digits) or exact integers of bounded width, and require low ≤ high and non-overlapping, consecutive blocks.
3. **Identity.** Use the K1a grammar (`-R{REC_NUM}`, `-G{GRP_NUM}`) with the pinned prefix, and never `\d`.
4. **Part membership and partial validation.** Bucket by canonical numeric value; the R999/R1000 and R2299/R2300 boundaries need controls. Never use the last three characters: the K1b.7a verifier's `int(id[-3:])` (artifact K1b.7a ll. 1547, 1551, 3746) would read R1100 as 100 and must not be reused on a widened file.
5. **Change IDs.** `C-7x-01` … `C-7x-99`, then `C-7x-100` upward: `(?:0[1-9]|[1-9][0-9]+)`, ASCII only, part letter matching, the XD convention of PLAN repair 7.
6. **Prompts and README.** Replace `Rnnn`/`Gnn` wording and three-digit examples with the canonical rule.
7. **Scope checking.** Keep the K1a method files outside K1b scopes; the lock is updated only by the K1a re-acceptance.
8. **Lifecycle fixtures.** Exercise the new blocks, including a part crossing R999/R1000 and G99/G100.
9. **Compatibility and scale.** Rerun K1b.7a's `--partial`/`--digest` (digest unchanged); widened synthetic records in K1b.7b–7e blocks; scale near R2599.
10. **Digest protection.** K1b.7a's region digest must stay `db3a7cae…7f0e`, since no K1b.7a record or ID changes.

### 12.10 Deviations, limitations and review questions

**Deviations from the expectations (none in results):**
1. The `id-faults.py` harness was written after the expectations commit, against the committed fault table, with anchors taken from the implementation.
2. Its first run placed copies directly in a temporary directory. The checker then failed at import (`HERE.parents[2]`, the r3 round 2 lesson), and every fault "failed" with zero controls run. Copies now sit at the checker's depth, and a run that never reaches the control summary cannot count as detection.
3. `check-protected.js` is at `artifacts/K0/`, not `.github/scripts/`.

**Limitations:**
- Physical limits (memory, file size) are not tested beyond 5001-digit IDs.
- The `/2` grammar change is deliberate, and its effect is shown only on fixtures and the three `/2` files.
- K1b support for widened IDs awaits the PLAN repair (§12.9).
- Lifecycle controls of `check-batches.py` were not rerun: no K1b file changed and `--self-test` passes.

**Review questions:**
- Is one grammar for both formats acceptable?
- Is keeping the `r3`/`k1-records/3` labels acceptable?
- Should more of the 140 controls be embedded in the checker self-test?

**Owner decisions:** none required. **Tracker:** K1a in-review at submission. K1b.7a stays accepted (provisional), K1b.7b changes-requested and PLAN accepted; no batch started. **Next handoff:** independent K1a re-review at top level. That review updates the method lock (§12.8) and names any affected batch; then the separate PLAN repair (§12.9) comes before K1b.7b resumes.

### 12.11 Clean-checkout verification

A fresh clone of candidate `67ed003d1e7e158fd0f7806b1bd48c695d3d4cd7` (clean tree), Python 3.12.3, Node v20.20.0. Base trees came from `git archive` of `4681191e` and `33036ef9`.

| Check | Result |
|---|---|
| `check-records.py --self-test`, normal and `-O` | 198/198; 198/198 |
| `check-records.py --corpus-hashes` | pass (0 problems) |
| `id-controls.py`, normal and `-O` | 140/140; 140/140 |
| `id-compat.py <base> <clean>` | 8/8 |
| `id-faults.py` (normal; `-O` run on the worktree with the byte-identical checker, 22/22) | 22/22, positive campaign 140/140 before and after, checker byte-identical |
| `id-reproduce.py` (after) | all six cases exit 0 (R1000, G100 and the widened tail accepted) |
| K1a `semantic-controls`, `faults`, `uti-recovery`, `logic_oracle`, `oracle-faults` | each exit 0 |
| `compat.py` / `compat-controls.py` with the `33036ef9` checker | 7/10 / 16/17, RESULT fail: identical to the base (§12.6) |
| `check-batches.py`; `--next`; `--digest K1b.7a`; `--partial K1b.7a`; `--self-test` | 0 errors; "continue K1a (active claim)"; `db3a7cae…7f0e`; exit 1, its two established errors (identical to the base); all controls passed |
| `check-pack.py` | the known derived-parent finding (candidate, K1a in progress); rerun on the submission |
| `artifacts/K0/check-protected.js` | 450 protected files, 0 problems |
| `ppl-whitespace.sh` (clone root); `git diff --check 4681191e HEAD` | PASS; clean |

Submission state (re-run on the submission commit): K1a in-review; `--next` "review K1a (top-level)"; `check-pack.py` 0 errors and `--self-test` passed. K1b.7a accepted (provisional), K1b.7b changes-requested, PLAN accepted, K1b.7 subdivided, K1b.7c–e and K1b.8 queued; no batch ready or in progress.
