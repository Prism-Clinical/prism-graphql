# K1b.3 UTI extraction review

## 2026-12-17 — independent first review

Completed extraction. Fetched target `5d33a64442e3b297fc9c6d45aa7c7237cb752f02`, claim `7dea138`, base `08d409e59037f7d84e0727b4d6b559b386eefe79`. Reviewed the three-file submission (batch tracker, UTI records, K1b.3 artifact) against the UTI source, manifest, locked K1 protocol r2, batch prompt, execution and review rules and earlier review precedents. Record IDs below refer to this submission.

### Findings

1. **F1 — blocking, missing screening occurrence.** Compare source 16–18, especially the first sentence of 17, with JSON coverage 16–18 and artifact §2. The grade and outcome data are evidence, but the sentence also gives a present recommendation, action, method and time. The entire passage is excluded as rationale. Compare the attributed recommendation at 44 (R009). Under §§2–3, a mixed segment is analyzed. Capture the active occurrence without converting the outcome statistics into requirements. Reconcile 17, 34 and 149 in source order under §8.2. Later occurrences cannot replace the first.
2. **F2 — blocking, restriction lost at line 511.** Compare R132 and R133 conditions with R037, R042–043 and R068. Both summary records have only the trimester. R132 explicitly allows two scopes for “use only if no alternatives” yet says the conditions never change. R133 keeps it only in prose. Hold trimester fixed and vary whether alternatives exist. Neither record can express the distinction. Preserve the discouragement separately from the condition on use. Under §§5.1, 6.1, 6.4 and 9, model the positive alternatives condition with negation for restricted use, always for nitrofurantoin and only under the applicable reading for TMP-SMX. Do not make absence of alternatives a trigger to avoid. Split distinct actions/modalities as needed, preserving both scopes and inherited timing. Recheck patterns and links.
3. **F3 — blocking, nested criteria flattened.** At 421 R120.c7 combines “complex medical comorbidities (diabetes, renal disease)” into one atom. Inspect both readings. Neither represents the two findings independently or distinguishes examples from defining criteria. Compare the handling of the parenthetical at 250 in R064. Under §§5.2, 6.4 and 9, preserve the category-only example reading and separate criteria readings where the items define the category. Cross these with the outer list within one structural ambiguity. Preserve all unrelated branches. Audit other parenthetical lists, especially 395 and 411, distinguishing findings from alternative values of one attribute. Do not assume medical equivalence.
4. **F4 — blocking, duration scope in R129.statement.** Read the leading assertion without its parenthetical quote, then compare source 504 and the two R128/R129 readings. “then oral antibiotics for total 14 days” attaches the duration to oral therapy. On the combined-duration reading, any positive IV interval leaves less than 14 days oral. The quotation does not undo the assertion. Under §9 and L3 identify the oral step within the intact wording, leaving the duration scope open. Check the timing description and artifact neutrality audit too. Do not resolve 504 by importing 254.

**O1 — optional clarification.** M1 and the R032 note say 161 has no connective. The heading literally says “and”. Explain the distinction between a title naming two topics and a patient-level connective. The title alone does not establish simultaneous diagnoses or independently sufficient indications. Keep the positional interpretation visible across R032–054.

Repair under the locked method. Reconcile IDs, links, summaries, coverage, counts and audits after insertion. Retain the earlier submission history. No new owner decision identified.

### Required sample

```text
K=docs/superpowers/records/pathway-language/composition
J=$K/artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json
python3 -I $K/K1b/check-batches.py --sample $J 5d33a64442e3b297fc9c6d45aa7c7237cb752f02
sample seed 5d33a64442e3b297fc9c6d45aa7c7237cb752f02 from UTI_Pregnancy_Care_Pathway.json (146 records)
records: UTI-R007, UTI-R012, UTI-R032, UTI-R035, UTI-R093, UTI-R110, UTI-R120, UTI-R123, UTI-R133, UTI-R146
analyzed segments (source-to-record): [[148, 156], [157, 216], [385, 428]]
excluded segments: [[3, 15], [537, 573]]
```

Record checks included citation, wording, group, polarity, role, scope, timing, provenance, cue, relations and patterns.

- R007 (44) passes for the single-organism threshold. R012 (60) passes for the count and negated symptom finding.
- R032 (165–169) and R035 (175–176) retain outpatient applicability, interpreted topic and separate regimen versus avoidance, including the time bound and cue uncertainty. See O1.
- R093 (311) passes for continuation, separate postpartum wording and the R092 dependency. R110 (339) passes for education content and added quantity relative to R029.
- R120 (416–421) fails F3. R123 (492) preserves category and course detail relative to R014. R133 (511) fails F2. R146 (535) keeps both outer readings and the inner paired terms. Its wording differs from R120.

Source to records, in source order:

- 148–156 maps 149–155 individually to R025–031 (screen, treat, retest, suppression, hydration, hygiene, evaluation). All present. Revisit the screening relation in F1.
- 157–216 maps 165–169 to R032–033, 171–178 to R034–037, 180–183 to R038, 185–189 to R039, 193–196 to R040–044, 198–200 to R045–046, 202–207 to R047–050, 209–212 to R051–054 and 216 to R055. Regimens, restrictions, trimester choices, course principles and initial admission accounted for. Code labels add no separate action.
- 385–428 maps mandatory admission and nested signs to R117, then urology, infectious disease, maternal-fetal medicine and critical care to R118–121. All five actions present. F3 affects internal criteria.
- Excluded sample 3–15 covers background and 537–573 references. Additional exclusions checked at 1–2, 16–18 (F1), 19–26, 84–111, 112–147, 217–222, 346–369, 377–384, 429–481 and 574–585. In particular the admission rationale and coding tables do not independently direct care. Line 375 is captured separately. Line 585 concerns implementation.

### Targeted checks and reproduction

Checked the structural readings in R016, R020, R064, R068–070, R092, R117–121, R122, R124, R126, R143 and R145–146. The step-down branch keeps the common guard and leaves the conditional dependency open. R117 retains the independent admission arm under both nested sign combinations. R020 leaves the list connective open without upgrading the frequency observations. See F2–F4 for missing structure and wording. The two omissions at R008 and R106 name gaps without supplying answers. Positional conditions trace to 161, 214, 276, 310 and 326, with the step-down scope separately tracked. The four other-pattern uses describe method or subject. Reviewed the seven potential conflicts in the artifact. No additional definite incompatible instruction established. Reassess relations after repairs.

From the repository root with K and J above, all mechanical checks passed:

- `python3 -I $K/K1b/check-batches.py --scope K1b.3 08d409e5 HEAD` at target, three files, no errors. Default check clean and `--next` returned review K1b.3.
- `python3 -I $K/artifacts/K1/check-records.py` with `--corpus-hashes`, each of the four records files separately, then `--self-test`. All passed, 89/89. UTI summary reproduced 146 distinct records, 254 conditions (208 explicit, 46 interpreted), 34 groups, 12 external cues, 34 ambiguities including 19 structural. Counts describe the submitted encoding only.
- `python3 -I $K/K1b/check-batches.py --controls $J` passed the original and caught HASH, EXCERPT, COVER, PATTERN, AMBIG, GROUP and CUE with the expected codes.
- `python3 $K/check-pack.py` clean. `node $K/artifacts/K0/check-protected.js` 450 unchanged. `git diff --check 08d409e5 HEAD` and `bash .github/scripts/ppl-whitespace.sh` clean.

No independent full re-extraction, recreation of the executor’s temporary mutations, package tests or clinical adjudication. No method change requested. K1b.4 remains queued.

**Verdict — changes-requested**
