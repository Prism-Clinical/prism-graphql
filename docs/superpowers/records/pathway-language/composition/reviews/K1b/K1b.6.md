# K1b.6 independent review — prior uterine surgery

2026-12-20 · **Verdict — changes-requested**

Completed extraction, target 82ef062b16b149ef5789a0e860154a68c81db1d4, claim base 278ce95fd8d4d9c49d8e15dc6ac00b0a2433ebc6, claim ed88bff. Reviewed the [submission](../../artifacts/K1b/K1b.6.md), UTSURG records and coverage against the pinned source and [r3](../../artifacts/K1/PROTOCOL.md). No extraction edits. No method amendment or owner decision needed. Keep K1b.7 queued.

## Blocking findings

### F1 — High — Repetition counts conflate treatment and assessment

R202 (580, dosing every 15–90 minutes) and R206 (587, may repeat once) carry repeated-assessment. Both repeat treatment, expressly excluded by §7.11. R286 (821, continuous electronic fetal monitoring during TOLAC) lacks the pattern despite requiring continuous observation. Compare R065 and R111. Recheck timing separately under §6.5, including R202's missing actionTiming. A repeat count alone supplies no time interval.

On a scratch copy I moved only the repeated-assessment tag from R202 to R286. The count stayed 20. Both checker and §26 verifier accepted the swap. Audit the positive and negative membership across dosing and monitoring, pin the source-derived record set and include a same-total swap fault. Recompute totals after the audit.

### F2 — High — Follow-up edges assert unsupported earlier actions

R212 (602) follows R178 (526). The former names massive transfusion or instability, the latter activates a protocol. Activation alone with no transfusion and no instability satisfies neither trigger. R198 (step 5, 562–570) points to R199, R200, R202 and R204 (step 6, 575–584). The guard mentions prior uterotonics but does not identify those later regimen entries as the earlier actions. Compare the treatment of prior resuscitation.

Under §§7.10 and 8.1 retain the guards, remove unsupported producer links and derive patterns again. Audit every follows pair for both occurrence and direction. Do not infer a replacement from a shared term. For each consumer separately I removed those links and the resulting unsupported pattern in scratch data. The checker passed and the verifier's FOLLOWS inventory demanded the old links. Correct the inventory and test reintroduction independently of Boolean guard checks.

### F3 — High — Content of a check treated as a condition for performing it

R116 (357) depends-on R152 and R156 (498) depends-on R150 and R152. Their conditions scope them to intrapartum TOLAC management and the uterine rupture section respectively. The signs are what is to be distinguished or recognized. Neither condition reads those producer classifications (§7.7). Checking for signs does not require a prior positive classification. Contrast R145.

Removing each consumer's unsupported links and dependent-decisions tag separately passed the checker but failed the verifier's DEP expectations. Audit all ten pairs, including R088 → R025. Cite the consuming condition and producer result for each retained pair. Remove unsupported pairs without inventing guards, update derived patterns and add controls distinguishing checking for a classification from acting on it.

### F4 — High — Active wording hidden in excluded risk table

Coverage excludes 474–487 as rationale-evidence. Line 482 includes “Misoprostol (contraindicated)” alongside a statistic. The note pointing to 415 does not account for this occurrence. Sections 2–4 and 8.2 require preserving directive occurrences even if repeated. Compare the handling of labels at 803–804 and the instruction at 817.

Analyze the mixed line, preserve the source scope and keep the statistic separate. Do not import the at-term qualifier from 415 without evidence. Assess whether the scopes support a restatement or another relation. Keep unrelated statistics excluded. Add a coverage and occurrence check that fails if the line is again swallowed by the exclusion.

## Optional O1 — Conditional checklist satisfaction

Clarify R094 reading b. Its compound atoms include conditional items such as crossmatch and neonatal notification (compare R099, R100 and R102). Explain how a non-applicable item differs from an applicable item left undone. Show contrasting controls with no PAS suspicion and at least 39 weeks versus suspicion and under 39 weeks, holding other items fixed. Preserve the absent reading. T25 for R087 does not settle this distinction.

## Reproduction and sampling

From the repository root at the target:

```text
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --sample docs/superpowers/records/pathway-language/composition/artifacts/K1/records/pregnancy-prior-uterine-surgery-care-pathway.json 82ef062b16b149ef5789a0e860154a68c81db1d4
sample seed 82ef062b16b149ef5789a0e860154a68c81db1d4 from pregnancy-prior-uterine-surgery-care-pathway.json (293 records)
records: UTSURG-R028, UTSURG-R030, UTSURG-R038, UTSURG-R062, UTSURG-R178, UTSURG-R198, UTSURG-R210, UTSURG-R224, UTSURG-R228, UTSURG-R281
analyzed segments (source-to-record): [[15, 37], [301, 324], [325, 449]]
excluded segments: [[38, 42], [743, 797]]
```

- Record checks included text, citation, split, scope, polarity, timing, role, modality, provenance, grouping, relations and patterns. R028 comparison, R030 facility discussion, R038 anterior/low-lying scope, R062 timing, R210 balloon, R224 blood loss documentation, R228 standard care and R281 avoidance qualifier held up. R178 itself describes activation. R198's expressions held up. See F2 for the links.
- Lines 15–37 map to R001 readiness and R002–009 history. Lines 301–324 map to R087/R094 conditional proceed readings, R088–093 checks and R095–102 scheduled items including the omission and conditional guards. Lines 325–449 map to R103–110 admission, R111–119 monitoring, R120–125 anesthesia, R126–138 induction/augmentation, R139–145 stages and indicators, R146–149 conversion. No missing unit found in these ranges.
- Both sampled exclusions are code references. Checked the other exclusions including overview statistics, terminology, CPT, the risk table, bibliography and metadata. F4 is the exception.
- Reviewed structural readings, other labels, six omissions (63, 65, 211, 226, 319, 536–538), the unstated condition at 815 and interpretation conditions R004/115/136/191/277. Facility capability works as a descriptive other label. R030/031 and the checklist existence alternatives fit r3. No basis to resolve the scope differences at 62/75 or 252/259/830 clinically. Independent Boolean checks matched the oracle across R018's four readings (1,024 checks) and R198's paired qualifications (8,192). These do not establish relation correctness.

## Verification

- Three-file scope passed. Expectations §§13–14 unchanged from 5d79eaa before records. All ten corpus hashes, method lock, seven record files, 180 checker self-tests, positive and seven negative batch controls passed. Batch and pack checks and self-tests, lifecycle, protected inputs (450), whitespace and diff checks passed.
- Reproduced §26 with faults under isolated Python and optimized isolated Python, identical output. All 63 faults detected, 40 accepted by the structural checker. Ten control groups, 169 anchors, 56 truth cases, 34 numeric and 19 timing checks. Independent scratch probes above show where passing results were insufficient.
- Submitted totals reproduced before repairs. 293 records, 291 distinct, 525 conditions, 55 groups, 54 separate modality sources, 131 ambiguities including 24 structural. Of 73 links, 32 refine, 13 follow, 10 depend on, eight are about, six alternatives, two exceptions and two restatements.
- This is a sampled structural review. No full second extraction, clinical validation or runtime suite. A targeted repair and re-review are sufficient. Preserve the original expectations and explain changes against them.

## Repair 1 independent re-review — 2026-12-20

**Verdict — accepted**

Target 358d91351a828212cfdaf0c3ff9970b024a3c2fb, base bbf218b0d2496bd1cce1d0d70fc909ea25ff24c7. Reviewed the pinned source, r3, repaired UTSURG JSON, artifact §27 and batch tracker. Three-file scope passed. Claim 29f1147 and expectations 83feb5f precede any record edits. The artifact diff from expectations is additions only.

### Findings resolved

- F1. Rechecked the 32 members against §7.11, including the 14 additions. R107 initiates observation and R359 (old R218) requests one assessment. Neither requires a repeat. Ongoing surveillance qualifies without inventing an interval. R343 retains the dose limit separately from q15-90min action timing. R347 permits one repeat without an interval. I transferred R427's tag to R343 on a copy. The checker still passed at 32, but the verifier now correctly reported both the missing and unexpected members.
- F2. All five unsupported links are gone. Activation alone does not satisfy the R353 trigger. R339 keeps its prior-treatment guard without tying it to later specific drugs. The eight retained pairs trace to the initial screen, abnormal measurement, balloon placement, infusion alternatives, drug use and bolus alternatives. Six consumers remain.
- F3. Six links removed, including R133's two additional suspicion links. Suspicion at 401 does not select either particular list of patterns. In contrast R145 names signs defined in the recognition section. R022 and R024 consume defined risk classes. Four links, three consumers. No new preconditions.
- F4. R294 captures the prohibition at 482 without the statistic or the constraints from 415. The table describes scenarios without requiring the emergency state for every row. Retaining both possible referents and documenting the reading-specific tension with 583 avoids asserting a universal conflict. Rechecked the exclusion reconciliation, including code tables and the surrounding statistics.
- O1. The separate item records and the R094 satisfaction atom distinguish applicability from completion when read together. Checked the mixed cases, both actions absent with neither applicable, both required, and the high-risk time window. The absent reading survives. Unresolved applicability remains a documented limit of this Boolean analysis.

### New sample

```text
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --sample docs/superpowers/records/pathway-language/composition/artifacts/K1/records/pregnancy-prior-uterine-surgery-care-pathway.json 358d91351a828212cfdaf0c3ff9970b024a3c2fb
sample seed 358d91351a828212cfdaf0c3ff9970b024a3c2fb from pregnancy-prior-uterine-surgery-care-pathway.json (294 records)
records: UTSURG-R010, UTSURG-R028, UTSURG-R137, UTSURG-R152, UTSURG-R311, UTSURG-R322, UTSURG-R324, UTSURG-R361, UTSURG-R404, UTSURG-R410
analyzed segments (source-to-record): [[116, 146], [301, 324], [619, 631]]
excluded segments: [[6, 14], [892, 895]]
```

- Record-to-source passed for R010 measurements, R028 consent comparison, R137 at-term restriction, R152 signs and open connective, R311 tilt, R322 ratio, R324 CBC, R361 activation time, R404 barrier option and R410 review. No new split, qualifier, modality, scope or relation issue identified.
- Source-to-record passed. Lines 116–146 correspond to R028–031 (risk comparison, future implications, facility discussion and capabilities). Lines 301–324 correspond to R087–094 (proceed readings and six TOLAC checks) and R095–102 (scheduled checklist and high-risk omission). Lines 619–631 correspond in order to R360–368 (recognition, activation, interval, findings, procedure and rationale, blood loss, products and quantities, neonatal details and scores, complications). Excluded 6–14 and 892–895 contain overview/statistics and end metadata.
- Independently reversed the ID shift R295–434 to R154–293 and set aside new R294. Exactly 22 prior records changed, only in patterns, relations, notes and one actionTiming. Earlier statements, conditions, logic, structural ambiguities, omissions and interpretations remain intact. Prior targeted checks therefore stand. No private pattern rule or new decision required.

### Verification

Reproduced 294 records, 292 distinct, 525 conditions, 55 groups, 132 ambiguities (24 structural) and 62 links. All ten hashes, seven record files, 180 checker controls, batch controls, scope, batch checks, lifecycle, pack checks, both pack self-tests, 450 protected inputs, whitespace and diff checks passed. Extracted §27.15 and ran with --faults under python3 -I and -I -O. Outputs identical, 197 anchors, 76 truth cases, 100 faults caught, 15 control groups passed.

Nonblocking diagnostic note: on the deliberately invalid swap copy, --records correctly failed with three MEMBER diagnostics. Some later verifier controls also printed MISSED because they expect a clean starting copy. Interpret those controls on clean input only. A future verifier could skip them after a failed baseline.

Sampled structural review only. No second full extraction, clinical validation or runtime suite. K1b.7 ready, unclaimed. K1b.8 queued.
