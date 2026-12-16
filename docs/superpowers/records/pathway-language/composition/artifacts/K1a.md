# K1a — Structural-analysis protocol and pilot

Status requested: in-review (never "accepted").
Base commit: `19e76106a78f254d65c29ae24320df9961b39637` (K0 accepted). Claim commit: `88f4b42`. Prediction commit(s): none (K1a predicts nothing). Date: 2026-12-16.
Branch: `feat/ppl-composition-workstream`. Main advanced since previous accepted slice: no (`origin/main` = `6a7be52c51899d0399cdef2a0675f2d4e94e76ee`, as at K0).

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
