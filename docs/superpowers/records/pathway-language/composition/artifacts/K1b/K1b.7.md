# K1b.7 — Hypertensive disorders of pregnancy (`hypertensive-disorders-pregnancy-care-pathway.txt`)

Status requested: **awaiting-decision** ([D-K1b-2](../../DECISIONS.md#4-raised-decisions), README §8 further subdivision). Never "accepted".
Batch: K1b.7. Source: `hypertensive-disorders-pregnancy-care-pathway.txt` SHA-256 `43c31b56a4eaddd99e98852d9f7c78a99425ef8e8ad7c405d3ccfff87fdd807e` (equals the inventory and the manifest; 1678 lines). Prefix: `HDP`. Records: `artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json` (**not created**).
Base commit: `edd49b29e7740491939ba075be262d1056273b34`. Claim commit: `4c6b8d3`. Date: 2026-12-20. Method: PROTOCOL.md r3, `k1-records/3`, `check-records.py` as pinned in the method lock (K1a r3, accepted at `164c31b`); method-lock hashes verified by `check-batches.py` (0 errors).

This artifact records the reviewability assessment required by the K1b.7 prompt and README §8 ("after claiming the batch and before extracting"). It concludes that one review cannot reliably cover the source. It proposes parts at top-level section boundaries and stops before extraction. **No expectations, records, coverage, groups or relations exist.** The sections of the extraction template (coverage, counts, ambiguities, relations, verification) do not apply until a part is executed.

## 1. Reviewer navigation

- §2: the assessment, with the measured inputs it rests on.
- §3: the proposed parts and their exact line ranges, checked against the pinned source.
- §4: the cross-part questions that the PLAN repair must settle before any part is claimed.
- §5: what is preserved. §6: checks run. §7: the decision requested.

The only claim to verify is that a single K1b.7 review is not reliable at this size. Everything else is a proposal for the owner and, after approval, a PLAN repair (README §8, §6 rule 11).

## 2. Reviewability assessment

### 2.1 Method

1. I read the whole pinned source (1678 lines) once, for structure and size only. No requirement was classified and no record was drafted.
2. I measured each candidate part mechanically, with the same metric on earlier accepted batches. Content lines are non-blank lines that are not banner rules. Code/reference lines are SNOMED, ICD-10, LOINC, CPT and RxNorm entries and citations.
3. I calibrated the record yield on three accepted records files: records per analyzed content line.
4. I compared the projected review load against what K1b/REVIEW.md §§3–4 requires of a reviewer.

### 2.2 Calibration from accepted batches

| Batch | Source lines | Analyzed lines | Analyzed content lines | Records | Records / content line | Ambiguities | Relations |
|---|---|---|---|---|---|---|---|
| K1b.4 GERD | 616 | 410 | 323 | 165 | 0.51 | 20 | 63 |
| K1b.5 CHTN | 644 | 501 | 372 | 243 | 0.65 | 55 | 465 |
| K1b.6 prior uterine surgery | 896 | 750 | 586 | 294 | 0.50 | 132 | 62 |

(Measured on the accepted records files at `edd49b2`.) K1b.6 was the largest batch so far. Its first review found four blocking defects (assessment membership, follow-up and dependency edges, one missed line). Its accepted repair needed a 100-fault verifier.

### 2.3 Projection for this source

| Candidate part | Lines | Content | Code/ref | Other content | Projected records (0.50–0.65) |
|---|---|---|---|---|---|
| Preamble, §§1–2 | 1–382 | 283 | 36 | 247 | 123–160 |
| §3 | 383–550 | 130 | 17 | 113 | 56–73 |
| §§4–5 | 551–983 | 305 | 9 | 296 | 148–192 |
| §§6–7 | 984–1428 | 353 | 4 | 349 | 174–226 |
| §§8–9, conclusion | 1429–1678 | 185 | 119 | 66 | 33–42 (upper bound; most is coding and references) |
| **Whole source** | 1–1678 | 1256 | 185 | 1071 | **≈ 530–690** |

The whole source projects to roughly 1.8–2.3 times K1b.6. At K1b.6's rate of 0.45 ambiguities per record, it would hold about 240–310 ambiguity entries.

### 2.4 Structures that drive review effort

The following were observed while reading for size. They are extraction risks, not findings:

- **Slash thresholds.** There are 55 systolic/diastolic slash pairs (for example "≥160/110", "≥140/90"). Each slash may need a reading per §9, and many sit inside mixed connectives. Line 418 combines "≥160 OR diastolic ≥110, OR ≥140/90 with symptoms". The reviewer must examine every structural ambiguity (REVIEW §4).
- **Classification definitions.** §1.2 has six classifications with ALL / ANY / OR / "all three" criteria, negated criteria ("WITHOUT Severe Features") and cross-references (line 113's note, line 215's "as defined above"). Later sections consume them, which creates many candidate depends-on edges.
- **Risk counts.** §2.1 has one-of-six high-risk and two-of-eight moderate-risk counts. It also has a single-factor exception (line 317) and a "≥3 moderate" consideration (line 356), plus the aspirin initiation and discontinuation windows.
- **Escalation algorithms.** §4.3 has three escalation sequences (lines 690–694, 715–718, 746–749), each with reassessment intervals, maximum doses, a switch alternative and consultation. §5 has magnesium monitoring with hold and stop branches, toxicity tiers, antidote steps, and the seizure algorithm with "NOT already / ALREADY on magnesium" complements (lines 957–964). These need sequence truth cases, follows audits and repeated-assessment separation (§§6.5, 7.11).
- **Timing and delivery.** §§6–7 have gestational-age boundaries (34 0/7, 36 6/7, 37 0/7), delivery versus expectant-management criteria, intrapartum and postpartum windows (0–24 h, 48–72 h, days 3–7, 7–10, week 6, >12 weeks), and postpartum medication thresholds ("≥150/100 on two occasions OR ≥160/110 once", line 1268).
- **Embedded directives in reference material.** Examples: line 1484 "(Must also code …)", line 223, and the conclusion (lines 1662–1676), which restates requirements from §§2, 4, 5, 6 and 7. This creates cross-section restates and refines candidates (the K1b.6 line-482 lesson).

### 2.5 Review load against REVIEW §§3–4

A single review would require, in addition to the seeded sample of 10 records, three analyzed and two excluded segments:

1. the targeted review of every structural ambiguity (projected well above 100, given the slash pairs alone), every interpretation, every omission, every `other` use and every potential conflict;
2. at least two compound branches, out of more than ten nested algorithms;
3. at least two risky excluded passages, out of about 230 lines of coding tables and references with embedded directives;
4. reconciling every count against the checker over 530–690 records.

The three-to-ten-segment sample bounds the error rate less well as the file grows. The executor's semantic verifier would also be about twice K1b.6's 100-fault suite. Any repair would renumber hundreds of records, as K1b.1 and K1b.6 did: the E-ID ordering rule forces renumbering when a record is inserted mid-file.

### 2.6 Conclusion

**One batch is not reliably reviewable.** The deciding factors are:
- the targeted-review volume (§2.5 item 1), which grows with ambiguities, not lines;
- the review history: every batch from K1b.1 to K1b.6 needed at least one repair round, and the largest needed a strengthened verifier;
- the K1b.7 prompt's own priority of accuracy over completing in one run.

Parts at top-level section boundaries project to 33–226 records each. That is within the range of batches reviewed so far (154–294).

Following README §8, I propose a split (§3), record it as D-K1b-2 and set K1b.7 to `awaiting-decision`. I am not authorizing the split myself.

## 3. Proposed parts (README §8 item 1)

Top-level sections open with a three-line banner (rule, title, rule). The pinned source has banner rules at lines 4/6, 29/31, 238/240, 383/385, 551/553, 797/799, 984/986, 1172/1174, 1429/1431, 1600/1602 and 1658/1660.

| Part | Lines | Source content | Main risk areas |
|---|---|---|---|
| K1b.7a | 1–382 | Title, background, §1 (BP measurement, classifications, differential), §2 (risk stratification, aspirin, emerging screening) | classification logic and negations; slash and threshold readings; risk counts; aspirin windows; code lists inside sections |
| K1b.7b | 383–550 | §3 (BP monitoring by status, home BP instructions incl. line 418, initial and serial labs, fetal surveillance, delivery indications) | line 418 connectives; frequency vs repeated-assessment; "do not repeat" prohibitions; indication lists |
| K1b.7c | 551–983 | §4 (treatment thresholds, oral agents, avoided agents, acute escalation, refractory HTN), §5 (magnesium indications, dosing, monitoring, toxicity, eclamptic seizure) | the three escalation sequences; dose vs reassessment; hold and stop branches; complement branches |
| K1b.7d | 984–1428 | §6 (delivery timing, mode, intrapartum, immediate postpartum), §7 (postpartum BP schedule, therapy, warning signs, CVD counseling, long-term, future pregnancy) | gestational-age boundaries; expectant-management prerequisites; postpartum windows; two-occasion vs once thresholds |
| K1b.7e | 1429–1678 | §8 coding reference, §9 references, conclusion | embedded coding directives; conclusion restatements across all parts; final cross-part reconciliation and whole-file checker run |

The ranges are complete and non-overlapping: 382 + 168 + 433 + 445 + 250 = 1678.

**Difference from the boundaries suggested in the owner prompt** (1–383, 384–551, 552–984, 985–1429, 1430–1678): those end each part on the *opening rule* of the next section's banner (lines 383, 551, 984, 1429). The proposal above starts each part at its own banner. The four affected lines are banner rules with no content, so no requirement moves between parts. Either partition is valid; the owner may choose.

**Alternative (seven parts):** split K1b.7c at 797 (§4 551–796; §5 797–983) and K1b.7d at 1172 (§6 984–1171; §7 1172–1428). This gives smaller reviews (about 75–120 records each) at the cost of two more review cycles and more cross-part edges (for example, §6.3 and §6.4 consume §5's magnesium instructions). **Recommendation: five parts**, because each projects within the reviewed range.

## 4. Cross-part questions for the PLAN repair (README §8 items 2–3)

README §8 requires one records file, provisional acceptance of earlier parts, and a full checker run only when the final part completes. These questions need explicit answers in the amended pack before K1b.7a is claimed:

1. **Append-only growth.** Each part appends its coverage entries, groups and records for its own range, in source order, continuing the `HDP-Rnnn`/`HDP-Gnn` numbering. Earlier parts' records are read-only unless that part is reopened. The E-ID ordering rule then holds without renumbering.
2. **Cross-part relations.** A later part's record may cite an earlier part's record, for example depends-on a §1 classification, or restates or refines from the conclusion. The amendment must say, for each relation type, whether a cross-part edge may only be written on the later part's record. If an edge would have to live on an earlier record, it must say whether the final part may add it, and how that edit is reviewed without reopening the earlier part.
3. **Interim verification.** The checker requires full coverage, so it cannot run on a partial file. The amendment must define how an earlier part is checked mechanically. One option is a check-batches mode that runs the pinned checker on a temporary copy with the uncovered remainder marked. Another is to state that interim parts are reviewed on semantic verification only. The pinned checker cannot change.
4. **Scope and controls.** `--scope` must treat the part rows (K1b.7a…e) as owning the same records file and artifact (or one artifact per part). `--controls` runs at the final part. Serial dispatch must treat parts as consecutive batches.
5. **Expectations and verifiers.** Each part commits its own expectations before its records, as K1b.4–K1b.6 did. The final part re-runs every earlier part's verifier on the complete file and reconciles the totals.
6. **Case contributions.** K-012, K-013 and K-014 are accounted once, at the final part, for the whole source.
7. **K1b.8 dependency.** K1b.8 requires every part accepted, and the final part's acceptance makes the earlier parts' provisional acceptances final.

## 5. Preserved (README §8 item 3)

- The method lock (PROTOCOL r3, `k1-records/3`, pinned checker, schema, classification and GBS pilot hashes) is unchanged and was verified at claim.
- Every K1b.7 batch criterion applies to every part: lessons L1–L11 and the r3 amendments, the REVIEW §§1–5 sample and targeted review, the controls, and the K-012–K-014 contributions.
- K1b.8 stays queued, the parent tracker is unchanged, and no earlier accepted batch is affected.

## 6. Checks run (stop at README §8; extraction checks not applicable)

| Check | Command (`$K` = `docs/superpowers/records/pathway-language/composition`) | Result |
|---|---|---|
| Source hash | `sha256sum …/corpus/hypertensive-disorders-pregnancy-care-pathway.txt` | `43c31b56…807e`, 1678 lines, equals the inventory |
| Corpus hashes | `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK, pass (0 problems) |
| Batch pack | `python3 -I $K/K1b/check-batches.py`; `--self-test`; `--lifecycle` | 0 errors; all controls passed; all states passed |
| Dispatch | `python3 -I $K/K1b/check-batches.py --next` | `wait: decision for K1b.7` |
| Scope | `python3 -I $K/K1b/check-batches.py --scope K1b.7 edd49b2 HEAD` | 0 errors |
| Composition pack | `python3 -I $K/check-pack.py`; `--self-test` | 0 errors; all controls passed |
| Protected inputs | `node $K/artifacts/K0/check-protected.js` | 0 problems |
| Whitespace | `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | clean |

These checks were not run because no records file exists: the new-records checker run, `--controls`, the earlier-records rerun (no record file was touched), the semantic verifier, fault injection and clean-clone reproduction.

## 7. Decision requested

[D-K1b-2](../../DECISIONS.md#4-raised-decisions) is a scope deviation (OG-NEW) of type `acceptance`. The owner is asked to choose one of:

- **(A, recommended)** approve the five-part split K1b.7a–K1b.7e at lines 1–382 / 383–550 / 551–983 / 984–1428 / 1429–1678;
- **(B)** approve the seven-part alternative in §3;
- **(C)** approve different section boundaries (for example, the prompt's off-by-one ranges);
- **(D)** decline, and direct K1b.7 to be executed as one batch with internal checkpoints. The executor would then proceed, recording the risks in §2.5 as limitations.

After approval, README §8 applies: an independent reviewer reopens the accepted PLAN citing D-K1b-2, sets K1b.7 to `changes-requested`, and the amended inventory, prompts and checker data are made and reviewed as a PLAN repair before any part is claimed.
