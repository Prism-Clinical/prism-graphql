# K1b.2 independent review — Gestational diabetes, 2026-12-16

Completed extraction at `1afae8bdd668ee9ec5772984caeac58305f3f950`, fetched branch tip. Claim `0977ae9`, base `165952d4648eded9a656aa20d22462e4fd4e1cb7`. I compared the [records](../../artifacts/K1/records/gestational-diabetes-care-plan.json), [artifact](../../artifacts/K1b/K1b.2.md) and batch tracker with the [source](../../../corpus/gestational-diabetes-care-plan.txt), inventory, manifest, locked [protocol](../../artifacts/K1/PROTOCOL.md), schema, checker and batch instructions. R numbers refer to submitted GDM IDs.

## Findings

1. **F1 — blocking, relations survive a reading in which their action does not exist.** At 290 and 296 read R105/R107 alongside R106/R108/R109. Select the latter records' own “criterion … only, not a separate requirement” readings. R109 still has an unconditional alternative-to R108, and all three records still depend on both class producers. The artifact counts both therapy alternatives and three decision consumers as certain. A criterion used to determine class is not, in that reading, a downstream treatment decision. Under §§7.7, 7.13, 7.17 and 9, describe reading-only edges in the ambiguity and keep them out of unconditional relations and derived totals. Preserve both readings and neutral statements. Apply the same test to the counseling versus direct readings in R100–101 and R103–104, particularly whether the counseling itself consumes the category. Explain any retained common edges from the source. Do not drop the unambiguous class dependencies elsewhere.
2. **F2 — blocking, missing metformin group.** Compare lines 366–370, R146–148 and artifact §6. A list split into three records has no group because intervening nonrequirements were left in an analyzed segment. Sections 3, 5.1 and 8.3 allow an excluded gap. In a temporary copy I added G33 with the line 366 “if insulin declined” shared citation and got E-GROUP with the submitted coverage. Partitioning 359–373 into analyzed 359–366, excluded background 367–368 and analyzed 369–373 passed with 34 groups. Record the group and reconcile coverage, counts and notes. The current record guards are already present. No checker change is needed.
3. **F3 — blocking, the same normal classification is counted twice.** At 268 inspect R097 and R098. Their sole condition is “postpartum OGTT normal”. Both consume the Normal category via R093/R151 and also claim a separate raw-result follow-up via R091. Section 7.10 explicitly excludes consumption of another requirement's classification. There is no independent raw-value guard here. Keep the supported category links and remove the redundant follows edges and conditional-follow-up counts. Check the other dual-tagged cases against §§7.7 and 7.10, preserving genuinely separate inputs. For example, R021 also uses diagnostic values distinct from the earlier screen.
4. **F4 — blocking, combined actions in the review sample.** Compare 250–252 with R089/R090. “Breastfeeding initiation and support” combines initiating and supporting in one instructed Description record. R090 separately records encouragement but does not split the two Description actions. Apply §§2 and 5.1 as in K1b.1 F1. Group the split actions, preserve only supported timing and check which action the encouragement refines. Do not introduce a new actor or resolve an unstated timing scope.
5. **F5 — blocking, two findings hidden in one prerequisite.** At 357 R137.c5 retains “Preeclampsia/severe hypertension” as one item in both readings. Compare R048 and R122 where a slash between findings is explicitly audited. The two named findings are distinct, not alternative values of one attribute. Under §§5.2, 6.4 and 9 separate the conditions and preserve the inner connective uncertainty within the existing structural readings for the outer list. Do not choose a clinical equivalence or add a second structural ambiguity. Reconcile the artifact's M8 explanation.

Recompute all affected references, statements, groups, notes, pattern totals and audits, including the distinction between relation counts and record counts. These are extraction repairs. No decision or method-lock change is authorized by this review.

## Method questions

- **M3 accepted for structural inventory.** R021.c1 retains the count, all four time-specific comparators and the threshold in one condition. Two of four is a single aggregate criterion. Expanding it as any or all would corrupt it. The same reasoning covers a stated proportion or windowed count when the original observations, bounds, units, denominator where supplied and window remain recoverable. R037 and R115 correctly keep separate triggers distinct. This says nothing about executable support for counting. Keep that limitation visible for K1c. The nested count wording does not license combining independent findings as in F5.
- **R098 scope.** The single fronted conditional and elided screening subject support §5.1 rule 1 across the two durations. The schema limitation alone is not a reason to choose a reading. Preserve the rationale in M7. F3 concerns the type of relation under that scope.
- **R138.** First-line and preferred identify the same preference here. There is no added named comparator as there was in THY-R031. The submitted restatement is defensible under §8.1.
- The at-diagnosis versus later classification tension and code discrepancy are source observations. Do not resolve them clinically.

## Reproducible sample

```text
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --sample docs/superpowers/records/pathway-language/composition/artifacts/K1/records/gestational-diabetes-care-plan.json 1afae8bdd668ee9ec5772984caeac58305f3f950
sample seed 1afae8bdd668ee9ec5772984caeac58305f3f950 from gestational-diabetes-care-plan.json (154 records)
records: GDM-R060, GDM-R085, GDM-R089, GDM-R090, GDM-R102, GDM-R104, GDM-R120, GDM-R123, GDM-R129, GDM-R143
analyzed segments (source-to-record): [[285, 291], [324, 343], [374, 381]]
excluded segments: [[14, 86], [382, 417]]
```

### Record to source

Checked excerpts, neutral wording, splitting, group, role and inherited polarity, scope, timing, provenance, modality, relations and patterns. Positive guards and explicit actions unless indicated.

| Record | Lines | Verdict |
|---|---|---|
| R060 | 212–215 | Pass. Weekly option in G13 retains interpreted class, control and start, and links to R058. |
| R085 | 243–245 | Pass. IV option with class and prior therapy, interpreted intrapartum context, paired with R086. |
| R089 | 250 | F4. Two actions under one schedule. |
| R090 | 252 | Encouragement retained and rationale excluded. Recheck refinement after F4. |
| R102 | 280 | Pass. Counseling purpose preserved, source schedule retained. |
| R104 | 282 | Conditional target and deadline retained. Check dependencies across counseling readings under F1. |
| R120 | 325, 331 | Pass. Inherited class, permissive judgment, concerns and window retained, restates R071. |
| R123 | 333–335 | Pass. Heading class and control inherited, repeat frequency preserved, refines R054. |
| R129 | 338–341 | Pass. Repeated schedule distinct from targeted scans, restates R073. |
| R143 | 362 | Pass. Named basal alternative in G32 with link to R141. |

### Source to record

- **285–291.** R105 covers diagnostic result, paired values, lifestyle qualifier, management without medication and percentage. R106 carries the possible management reading. F1 affects the derived decision counts.
- **324–343.** R116–120 cover routine testing status, quoted prohibition, exception list, growth scan status and conditional consideration. R121–124 cover start, earlier branch, frequency and serial/final scan. R125–131 cover start, earlier branch, minimum frequency, conditional increase, recurring and targeted scans and hospitalization consideration. All present.
- **374–381.** R150–154 cover test, timing and criteria, Normal with AND, Prediabetes and T2DM with OR, lifelong interval. Long-term heading scope remains open. All present.
- **Exclusions.** 14–86 terminology tables and 382–417 references pass under §3. Reference 4 is a bibliography title and the instruction is captured at 327–328. Also checked the two class code exclusions at 292–293 and 298–299, metadata at 1–13 and end banner at 418–420. No additional action found there.

## Targeted review

- Structural ambiguities R037, R048, R072, R105, R107, R110, R113, R118, R122, R137, R147 and R154 reviewed. In R105 the medication absence remains negated when present. R072 excludes the poor-control subgroup only in its narrower reading. R051's unless guard remains negative. R118 retains the open enumeration despite the nearby explicit disjunction in R053. See F1 and F5.
- Reviewed the 55 interpreted conditions across class, control, time, screening, declined treatment and prediabetes carry-overs. The six gap records R018/038/050/066/070/111 name the missing comparison, range binding, adequacy, complications, repeat indication and monitoring period without supplying values. The 45 other records use 40 other-subject, five procedure-specification and one institutional-policy labels with overlap at R017.
- Reviewed the classification discrepancies, possible overlapping control categories and delivery windows, different escalation triggers, baseline scan versus “not routine”, start frequency and overlapping postpartum categories. No unconditional precedence inferred. The reported zero definitive conflict edges is defensible.
- The accepted methodology still applies. A new full extraction is unnecessary.

## Verification and limits

Reran K1b EXECUTE §6 from the repository root. Ten corpus pins verified, including care-plan source `def603cdb765ccbc777b559e03b4e8d33b2582e23041e45c2613e209e45693bd`. GDM, GBS and THY checks pass. Self-tests 89/89. Positive control passes. E-HASH, E-EXCERPT, E-COVER, E-PATTERN, E-AMBIG, E-GROUP and E-CUE all detected. Dropping the shared guard also caused E-PATTERN. Batch and method lock, three-file scope from 165952d, pack, 450 protected inputs, diff and repository whitespace (624 files) all pass.

Submitted counts reproduce 154 records, 138 distinct, 277 conditions, 33 groups and 210 dependency edges from 81 consumers. The checker measures the submitted encoding. It cannot settle the findings above. No complete second extraction, replay of all scratch mutations, clinical validation or runtime suite. K1b.3 stays queued.

**Verdict — changes-requested**

## Independent re-review — 2026-12-17

Completed repair at fetched tip `842c318ec3a4c18c96b2e9436cf919856d8df447`, claim `12ce1e9`, base `5ca4fb47f1d4595d33cddf0ca947ffc9733e1200`. Inspected the three changed files linked above (records, artifact §13 and batch tracker), pinned source, inventory, protocol and schema. IDs below are current.

### Remaining finding

**F1 — blocking, statement neutrality only.** Compare source lines 294–297 with R175.statement and R176.statement (JSON lines 8595 and 8650), their ambiguity descriptions and artifact §13.3. Read just the two statements. They assert “GDMA2: requires insulin” and “GDMA2: requires oral hypoglycemic agents” before quoting the full disjunction in parentheses. Even on the treatment reading, the oral option alone satisfies the source wording but contradicts the first assertion, and conversely for insulin. On the criterion-only reading neither is a separate directive. A parenthetical quote cannot fix the two independent assertions. Protocol §9 and L3 require a neutral statement in every reading.

Keep the two records distinguishable by labelling the term each tracks and quoting the intact bullet, e.g. `GDMA2, insulin term in “Requires insulin or oral hypoglycemic agents”` and the equivalent oral-agent label. In both descriptions replace “preceding record” with R174 for the class readings and c4/c5. In R176 the preceding record is R175, which has no c4/c5. Update §13.3 and the repair note. Preserve IDs, readings, conditions, relations, patterns and counts. Verify that neither statement alone makes either agent mandatory. No clinical or owner decision required.

### Repairs checked

- **F1 relationships resolved.** R173/175/176 carry no unconditional class or alternative edges. The management-only edges are described in their ambiguities. R167/168 retain the population of the counseling itself at 273. R170/171 preserve the content versus directive readings and R171 no longer asserts unconditional T2DM dependencies.
- **F2 resolved.** G33 covers R213–215 with the positive decline guard at 366. The two excluded lines 367–368 give a property and outcome statistic. The rationale-evidence code is defensible. Coverage remains complete.
- **F3 resolved.** R164/165 consume Normal through R160/218 without duplicate follow-up. R019–021 use the institutional threshold once. R018 preserves the missing comparison, so this does not establish how equality is treated. R021 still follows the separate diagnostic test. R049 retains its independent inputs.
- **F4 resolved.** R155/156 in G35 retain the open schedule without inventing an actor. R157 retains one encouragement instruction. I accept the two links as the disclosed interpretation of the entry, not as separate timing rules.
- **F5 resolved.** R204 keeps the window in every reading and separates the two prerequisites at 357. Its four expressions preserve both inner connectives under both outer readings. The earlier optimization relation remains unchanged.

### New sample

```text
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --sample docs/superpowers/records/pathway-language/composition/artifacts/K1/records/gestational-diabetes-care-plan.json 842c318ec3a4c18c96b2e9436cf919856d8df447
sample seed 842c318ec3a4c18c96b2e9436cf919856d8df447 from gestational-diabetes-care-plan.json (155 records)
records: GDM-R003, GDM-R011, GDM-R025, GDM-R027, GDM-R037, GDM-R051, GDM-R167, GDM-R189, GDM-R198, GDM-R210
analyzed segments (source-to-record): [[294, 297], [344, 358], [374, 381]]
excluded segments: [[1, 13], [298, 299]]
```

Sampled records pass citation, neutral wording, split and grouping, polarity, role, scope, timing, provenance, modality, relations and pattern checks.

| Record | Lines | Basis |
|---|---|---|
| R003 | 103–105 | Prevention goal preserves strict weight target, timing and other subject. |
| R011 | 124–126 | Completion goal preserves test and postpartum window. |
| R025 | 164 | Single activity prescription with weekly amount. |
| R027 | 166 | Separate walking instruction in G07 with meal anchor. |
| R037 | 178–180 | G09 retains interpreted context, count windows and open connective and anchor. |
| R051 | 205 | Class guard positive and unless guard negated. |
| R167 | 273–275 | G22 retains judgment, inclusive BMI threshold and interpreted counseling population. |
| R189 | 333–334 | Earlier branch inherits both guards and preserves both slash readings. |
| R198 | 338–342 | Consideration under poor control remains judgment. |
| R210 | 362 | Separate basal option in G32 linked to R208. |

- 294–297 maps glucose comparisons, medication bullet and persistent percentage criterion to R174, with the two terms in R175/176. Coverage present, F1 above.
- 344–358 maps all five table rows in order to R199–203 and the earlier window with four listed reasons to R204. Pass.
- 374–381 maps the test and window to R217, three categories with AND/OR/OR to R218–220, and long-term recurrence with open scope to R221. Pass.
- Exclusions pass for metadata 1–13 and class code 298–299. Also checked terminology 14–86, class code 292–293, newly excluded 367–368, bibliography 382–417 and end banner 418–420.

### Targeted review and verification

I mapped old IDs 1–88 unchanged and 90–154 by adding 67, translating references before comparing each surviving JSON object against `1afae8b`. The 136 unchanged and 17 changed survivors match §13.8, plus the split of R089. No unrelated difference found. The prior targeted checks carry over for unchanged text. Of the twelve structural ambiguities R037/048/072/172/174/177/180/185/189/204/214/221 only R204 changed logic. R051 and R172 retain negative guard polarity. All 55 interpretation conditions, six omissions R018/038/050/066/070/178, 45 other records and the previously reviewed potential conflicts remain unchanged in substance. No new private label or definitive conflict.

Reran EXECUTE §6. All ten source pins and classifications, GDM, GBS and THY pass. Self-tests 89/89. Unmodified copy passes and each negative control reports its expected code (E-HASH, E-EXCERPT, E-COVER, E-PATTERN, E-AMBIG, E-GROUP with E-PATTERN, E-CUE). Batch pack, method lock, three-file scope, Composition pack, 450 protected inputs, diff and 625-file whitespace checks pass. Counts reconcile to 155 records, 139 distinct, 278 conditions, 35 groups, 202 dependencies across 77 consumers, six follow-ups, nine alternative edges and 99 refinements. Reading-dependent pattern totals remain 5/3/2 for multiple indications, conjunctions and exclusions.

No complete second extraction, replay of the executor's 21 scratch mutations, runtime suite or clinical validation. K1b.3 stays queued.

**Verdict — changes-requested**

## Independent re-review of repair 2 — 2026-12-17

Fetched and reviewed completed extraction `7430e7999ce8178322f0d9c197f79265cfa5b522`, claim `21a921a`, base `5196a884dfca632e5c7be5e1b34c384a525a1463`. Inspected the batch tracker, [artifact](../../artifacts/K1b/K1b.2.md) §§13–14, [records](../../artifacts/K1/records/gestational-diabetes-care-plan.json), pinned [source](../../../corpus/gestational-diabetes-care-plan.txt), protocol and previous rounds.

**F1 resolved.** R175 and R176 label the respective terms in the intact line 296 disjunction. Each statement works with either agent selected and neither independently directs treatment on the criterion-only reading. Both ambiguity descriptions explicitly identify R174. Its c4 and c5 cite insulin and oral hypoglycemic agents respectively at 296. The management-only dependencies and alternative remain described without unconditional edges. R173's preceding-record reference correctly resolves to R172. F2–F5 remain resolved. No new findings.

I read the baseline Git blob, replaced only the statement and first ambiguity description on each of R175 and R176 by record ID, verified each value differed, and compared the entire object and its serialization with the submission. Both matched, including byte order and whitespace. An initial check assuming unique description text was unsuitable because the two descriptions share wording. The ID-based comparison avoids that assumption.

### Sample

```text
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --sample docs/superpowers/records/pathway-language/composition/artifacts/K1/records/gestational-diabetes-care-plan.json 7430e7999ce8178322f0d9c197f79265cfa5b522
sample seed 7430e7999ce8178322f0d9c197f79265cfa5b522 from gestational-diabetes-care-plan.json (155 records)
records: GDM-R018, GDM-R070, GDM-R169, GDM-R174, GDM-R175, GDM-R176, GDM-R183, GDM-R199, GDM-R211, GDM-R213
analyzed segments (source-to-record): [[300, 315], [316, 323], [324, 343]]
excluded segments: [[14, 86], [382, 417]]
```

Sample records pass citation, neutrality, splitting, group, polarity, role, scope, timing, provenance, modality, relations and patterns.

| Record | Lines | Basis |
|---|---|---|
| R018 | 143, 148 | G04 omission leaves the positive comparator unspecified. |
| R070 | 231 | G15 omission preserves the undefined repeat indication. |
| R169 | 280–281 | Counseling purpose and schedule retained. |
| R174 | 294–297 | G25 class definition retains alternatives, treatment history and uncertain bullet logic. |
| R175 | 296 | Insulin term preserves the entire disjunction and both readings. |
| R176 | 296 | Oral-agent term correctly points back to R174. |
| R183 | 325–326 | Class guard and lack of routine indication retained. |
| R199 | 347 | G31 table row keeps class, control and exact window. |
| R211 | 363 | G32 starting dose and division kept as parameters. |
| R213 | 366 | G33 permission conditional on decline, no unconditional alternative. |

Source-to-record passes. Lines 300–315 map the well-controlled criteria and period gap to R177–178, suboptimal count to R179 and poor-control criteria to R180. Risk statements at 308 and 314 are background. Lines 316–323 map the primary rule to R181 and all three alternative triggers with their windows and any-one logic to R182. Lines 324–343 map the GDMA1 routine status, quoted prohibition, exceptions and scan branches to R183–187, well-controlled start, earlier branch, testing and scans to R188–191, and poor-control start, earlier branch, minimum, conditional increase, serial and targeted scans and hospitalization consideration to R192–198.

Exclusions remain justified for 14–86 code tables and 382–417 bibliography (the quoted directive appears in R184). Also checked metadata, both class code lines, 367–368 property and outcome statistic, and the end banner. The four-value comparison preserves the prior targeted review of all 12 structural ambiguities, 55 interpretation conditions, six omissions, 45 other records, possible conflicts and compound branches. R051 retains its negative guard and R204 all four nested readings.

### Checks and limits

Reran EXECUTE §6. Ten corpus pins and classifications, GDM, THY, GBS, 89/89 self-tests and all eight batch controls pass. The positive copy passed and all seven refusals produced their intended codes including E-GROUP alongside E-PATTERN. Batch checker, method lock, scope (three files), pack, 450 protected files, diff and whitespace (625 files) pass. Totals unchanged at 155 records, 139 distinct, 278 conditions, 35 groups and 202 dependency edges across 77 consumers. Six follows, nine alternative-to and 99 refines edges remain.

No independent full re-extraction, clinical validation, runtime suite or replay of private scratch scripts. K1b.3 is ready for a separate claim.

**Verdict — accepted**
