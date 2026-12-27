# Effect of the PPL text foundation on the other PPL plans

Slice P0.7, 2026-12-26. This page recommends. **The owner decides what to pause.** Nothing in the other plans has been changed.

## 1. Summary

**In progress now**

| Work | State | What it should do |
|---|---|---|
| AV-A4, test execution and comparison rules | Waiting for its sixth review | **Pause.** Do not review or repair it again. The last two review rounds were mostly about handling JSON, which is being removed |
| AV-B1a, reader for the old custom syntax | Finished on its own branch; waiting for D-AV-02 | **Pause** until P0.8. The spec replaces D-AV-02, so the approval it waits for should not come |
| K1b PLAN, repair 10 | Waiting for review | **Keep going.** It extracts facts from care plans and does not depend on the program format |
| K1b.7b, extraction from the hypertension plan | Changes requested; waits for K1b PLAN | **Keep going** once the plan repair is accepted |
| C3, human review session | Waiting for a participant | **Pause.** Do not recruit. The session has a person edit JSON by hand |

**Counts**

| Plan | Keep | Change | Retire | Pause | Total |
|---|---|---|---|---|---|
| Authoring validation (AV), unfinished | 5 | 14 | 7 | 2 | 28 |
| Composition, unfinished | 13 | 4 | 0 | 0 | 17 |
| Provider assessment, unfinished | 0 | 0 | 0 | 1 | 1 |
| **All unfinished** | **18** | **18** | **7** | **3** | **46** |
| AV, accepted (kept as history) | 7 | 0 | 0 | 0 | 7 |

**Decisions for the owner**

1. **Pause AV-A4, AV-B1a and C3 now?** Recommended. The AV plan's own tool still answers "REVIEW AV-A4" and "EXECUTE AV-B1a" when asked what is next. An agent that follows it will do both.
2. **Replace the earlier approvals that keep JSON?** OD-3 and OD-5 are approved and still say JSON is phased out slowly and may stay in test data. Spec section 11 does not mention them. See 5.1.
3. **Retire seven slices when P0.8 is accepted?** Recommended. Until then, do not start them. If the trial fails, they are still there.
4. **Record this in the AV plan how?** It has no "retired" state, and a formal amendment makes every accepted slice need a recheck. I recommend a short dated freeze note now and one amendment after P0.8. See 5.2.
5. **Composition K4–K7: text or JSON?** I recommend writing these examples in text, after phase 3. The other choice is to run them on the old JSON engine as research only. See 5.3.
6. **May foundation work change the engine before the Composition study ends?** Its rules say engine changes come after its last decision (OG-K9). The foundation needs an explicit exception.
7. **Keep expected results apart from patient data?** The new case file puts both in one file. The AV rules say the program runner must never see expected results. Settle this before P3.5. See 5.4.
8. **Keep extracting care plans (K1b)?** This page says keep, because the text format does not affect that work. The gap analysis (section 7, decision 4) recommends pausing new extraction for another reason: use the records that exist, and get one section working first. Both can be true. The choice is about priority.

## 2. How to read this page

| Word | Meaning |
|---|---|
| **Keep** | Carry on as written. For accepted slices: the record stays as history, and nothing is redone |
| **Change** | Still needed, but rewrite its instructions before anyone starts it |
| **Retire** | Do not do it. A foundation slice, named in the table, replaces it. Takes effect if the owner accepts the trial (P0.8) |
| **Pause** | Stop now, keep the work, and decide again at the event named |

**Labels.** *Verified*: I read it at the place cited. *Reported*: someone else's statement that I did not check. *Judgement*: my opinion. Every verdict is a Judgement; the facts cited for it are Verified unless marked.

**Citations** look like `AV:TRACKER.md:19` "in-review": source, file, line, and words on that line.

| Source | Branch on `origin` | Commit | Folder |
|---|---|---|---|
| AV | `feat/ppl-authoring-validation-workstream` | `aaf669d3` | `docs/superpowers/records/pathway-language/authoring-validation/` |
| B1A | `feat/ppl-av-b1a` | `1212758c` | same folder as AV |
| LIB | `feat/ppl-av-b1a` | `1212758c` | `libs/pathway-language/` |
| COMP | `feat/ppl-composition-workstream` | `feebe7c6` | `docs/superpowers/records/pathway-language/composition/` |
| PAL | `feat/ppl-composition-workstream` | `feebe7c6` | `docs/superpowers/records/pathway-language/provider-assessment-loop/` |
| FND | `docs/ppl-gap-analysis` | `367de323` | `docs/superpowers/` |

**Two copies of the AV tracker.** They differ in three slices (Verified). I used AV, and took only AV-B1a from B1A.

| Slice | AV | B1A | Which is right |
|---|---|---|---|
| AV-B1a | `AV:TRACKER.md:23` "ready" | `B1A:TRACKER.md:23` "awaiting-decision" | B1A. The work is done there and was never merged back |
| AV-A2b | `AV:TRACKER.md:17` "accepted" | `B1A:TRACKER.md:17` "ready" | AV. B1A split off before A2b was done |
| AV-A4 | `AV:TRACKER.md:19` "in-review" | `B1A:TRACKER.md:19` "ready" | AV, for the same reason |

**Provider assessment copies.** The newest is on the composition branch. It equals the one on `feat/ppl-r9-episode-scope-trial` (`ebb3d729`) plus one dated note. The AV copy equals the R9 copy. The copies on `feat/ppl-r8a-episode-scope` (`63b181d8`) and `feat/ppl-r8b-assessment-origin` (`cd965a63`) are older. C3 is the only unfinished slice.

**The new objective of 2026-12-26** (a clinician writes English, an agent translates, someone checks independently, known patients test it) is Reported: it is not in any document at the commits above. Where it affects a slice, the table says "new objective". Those parts wait for its approved wording.

## 3. Verdicts

### 3.1 Authoring validation (AV): unfinished slices

Spec section 11 gives verdicts for AV-B1a to AV-B10 and AV-A4. It does not mention A5b, A6 or any C or D slice; those verdicts are mine.

| Slice | What it is | State | Verdict | Why, and what happens instead |
|---|---|---|---|---|
| AV-A4 | Execution and comparison rules | in review | **Pause** until P0.8 | The spec says check for JSON first (`FND:specs/2026-12-24-ppl-text-cql-foundation-design.md:474` "Check for JSON assumptions"). It has many: program format `AV:artifacts/AV-A4.md:97` "ppl-json", stored documents `AV:artifacts/AV-A4.md:520` "RFC 8785 bytes", positions `AV:artifacts/AV-A4.md:289` "JSON Pointer". Its rules for verdicts, untested results and scoring do not depend on JSON. Keep those and restate them for typed results |
| AV-B1a | Reader (lexer) for the old syntax | awaiting decision | **Pause** until P0.8, then probably retire | No technical problem remains (`B1A:reviews/AV-B1a.md:47` "No technical blocker remains"). But it reads the syntax the spec replaces, and the spec reuses it only if the trial shows it fits. The trial generates its own reader, and no later card mentions this one. Its 131,072-byte limit is already in the plan |
| AV-B1b | Expression parser | queued | **Retire** | Replaced by P1.5 and P1.6. Parses the old grammar |
| AV-B1c | Declaration parser | queued | **Retire** | Replaced by P1.4, P1.7 and P1.8 |
| AV-B2 | Convert text to JSON for the compiler | queued | **Retire** | Its whole purpose is JSON: `AV:prompts/AV-B2.md:15` "JSON source value". The spec rejects this (D-AV-01). Replaced by P2.2 to P2.8 |
| AV-B3 | Map JSON positions back to text | queued | **Retire** | Text errors carry their own line and column. Replaced by P1.3 and the phase 2 slices |
| AV-B4a | Tool that compares two JSON programs | queued | **Retire** | `AV:prompts/AV-B4a.md:15` "two JSON program sources". Replaced by P2.9, which is temporary. Reuse its idea of planting faults |
| AV-B4b | Translate the accepted programs and prove them equal | queued | **Retire** | Replaced by P2.10, which covers the same 15 programs and the UTI draft |
| AV-A5b | Design of the testing page | queued | **Change** | Waits for A4. Show text programs and case files with line numbers. New objective: also show the English source beside the translation, and the meaning check |
| AV-A6 | Match the language to the Composition findings | queued | **Change** | It maps findings to the old grammar and converts samples by hand: `AV:prompts/AV-A6.md:56` "lowering by hand". Map to spec sections 5 and 6 instead |
| AV-B5 | Read case files | queued | **Change** | Reading cases moves to P3.3 to P3.5. What is left: the English source record, locked predictions and run settings. Fingerprints wait for P4.1 |
| AV-B6 | Run cases | queued | **Change** | `AV:prompts/AV-B6.md:35` "JSON-input programs only". Accept text only, and build on P3.5. Keep the rule that the runner never sees expected results |
| AV-B7 | Compare expected and actual | queued | **Change** | P3.5 already compares results and lists what was not checked. Build on it instead of writing a second one. Compare typed values |
| AV-B8 | Readable reports | queued | **Change** | Small. Show file and line. The prompt never says JSON, but its input is A4's JSON report |
| AV-B9 | Lock predictions and link them to a program | queued | **Change** | `AV:prompts/AV-B9.md:19` "Works on JSON-input programs". Use text input and the new fingerprints. New objective: the link should also cover the English source, the translation and the meaning check |
| AV-B10 | Join the JSON path and the text path | queued | **Retire** | The spec only says "check". Its own text goes further: `AV:prompts/AV-B10.md:15` "Join the language lane and the testing lane". With text only, there is one path. Move its checks on source positions (AVC-R05) to B8. C1 and C2a should then wait for B9 |
| AV-C1 | Guide to writing PPL | queued | **Change** | It teaches the old syntax to physicians. New objective: write it first for the translating agent and for the clinician who reads the result |
| AV-C2a | Server side of the testing page | queued | **Change** | It waits for B10; make that B9. It also relies on a design that puts a JSON reader inside the library: `AV:artifacts/AV-A5a.md:245` "Reads one JSON object". Put that conversion in the service (R-EDGE-1) |
| AV-C2b | Empty page in the admin site | queued | **Keep** | No PPL format in it. Still needs the owner to allow changes in that repository |
| AV-C3 | Import and check files on the page | queued | **Change** | Import `.ppl` and `.pplcase`. Its marker example comes from the site's JSON editor; only the marker idea is reused |
| AV-C4 | Run and review on the page | queued | **Keep** | Its rules are about what the reader sees. It follows whatever B8 supplies |
| AV-C5 | End-to-end test with planted faults | queued | **Keep** | Nothing in it depends on the format |
| AV-D1 | Trial design | queued | **Change** | New objective, not JSON. The design has the physician write PPL: `AV:prompts/AV-D1.md:44` "D2 authorship order". Test instead whether the translation keeps the meaning and whether clinicians notice when it does not |
| AV-D2 | The author writes everything | queued | **Change** | New objective. It forbids what is now wanted: `AV:prompts/AV-D2.md:35` "No agent or implementer writes" |
| AV-D3 | The author runs the test | queued | **Change** | New objective. Corrections would go through the translating agent and be logged |
| AV-D4 | The author judges the results | queued | **Keep** | This is the clinician's judgement of behavior, which the new objective needs |
| AV-D5 | Classify the problems found | queued | **Keep** | If the new objective is approved, add "translation error" to its list |
| AV-D6 | Readiness report | queued | **Change** | It must propose when to phase out JSON: `AV:prompts/AV-D6.md:15` "JSON-authoring deprecation decision". That is already decided. Remove that part |

### 3.2 Authoring validation (AV): accepted slices

Nothing is redone. The last column says what a later slice must not copy from them.

| Slice | What it is | State | Verdict | Do not build from |
|---|---|---|---|---|
| AV-PLAN | The plan itself | accepted | **Keep**, as history | Its spec, roadmap and decisions, where they say JSON stays (section 4) |
| AV-A0 | Inventory of the current engine | accepted | **Keep**, as history | It describes the JSON engine at `6a7be52c` |
| AV-A1 | Writing principles and examples | accepted | **Keep**, as history | The spelling of the examples. The principles still fit |
| AV-A2a | Old custom grammar | accepted | **Keep**, as history | The grammar. Its list of rejected inputs is a good source of tests |
| AV-A2b | Conversion to JSON, and error positions | accepted | **Keep**, as history | The conversion and the position map |
| AV-A3 | Case and prediction formats | accepted | **Keep**, as history | The JSON files, schemas and fingerprints. **The rules that keep expected results independent stay in force** |
| AV-A5a | Safety limits for the testing page | accepted | **Keep**, as history | The JSON reader in the library, and `.json` file types. The safety limits stay useful |

### 3.3 Composition: unfinished slices

PLAN, K0, K1a, K1b.1 to K1b.6 and K1b.7a are accepted and need nothing.

| Slice | What it is | State | Verdict | Why |
|---|---|---|---|---|
| K1b PLAN | Rules for the extraction batches, repair 10 | in review | **Keep** | About care-plan documents, not PPL. Its record files are JSON, but the PPL library never reads them |
| K1b.7b | Hypertension plan, lines 383–550 | changes requested | **Keep** | As above |
| K1b | Extraction from every care plan | in progress | **Keep** | As above |
| K1b.7 | Hypertension plan as a whole | split into parts | **Keep** | As above |
| K1b.7c | Lines 551–983 | queued | **Keep** | As above |
| K1b.7d | Lines 984–1428 | queued | **Keep** | As above |
| K1b.7e | Lines 1429–1678 | queued | **Keep** | As above |
| K1b.8 | Bring the batches together | queued | **Keep** | As above |
| K1c | What PPL supports, and how often it is needed | queued | **Keep** | Record which engine version it describes. `or` and `not` become available in P2.3 |
| K2 | Choose two examples | queued | **Keep** | No format in it |
| K3 | Map the examples and predict results | queued | **Keep** | It avoids concrete JSON on purpose. Predictions must name the evidence policy version, because phase 6 changes some results |
| K4 | Write the example programs | queued | **Change** | Writes JSON programs: `COMP:prompts/K4.md:15` "*.companion.ppl.json". See 5.3 |
| K5 | Run the examples | queued | **Change** | Checks JSON output: `COMP:prompts/K5.md:26` "JSON `exitCode`". Its start-up check also fails if the library has changed |
| K6 | Make small edits and compare | queued | **Change** | Checks edits by JSON position: `COMP:prompts/K6.md:27` "predicted JSON pointers" |
| K7 | Provider questions in the examples | queued | **Change** | Uses the old assessment commands. Wait for P3.18 |
| K8 | List the findings | queued | **Keep** | No format in it |
| K9 | Recommend what to build next | queued | **Keep** | No format in it. The foundation is under way, so K9 ranks what follows it |

**Where I disagree with the spec.** Section 11 says the Composition study is "unaffected". That holds for its extraction work. It does not hold for K4 to K7, which write and run JSON programs (Verified).

### 3.4 Provider assessment: unfinished slices

| Slice | What it is | State | Verdict | Why |
|---|---|---|---|---|
| C3 | A person predicts and explains results | waiting for a participant | **Pause** until P3.18 | The participant edits a JSON program by hand (`PAL:artifacts/C3/participant/INSTRUCTIONS.md:115` "gerd-kind.ppl.json") and the guide assumes they can read JSON (`PAL:artifacts/C3/facilitator/FACILITATOR.md:23` "JSON reading are assumed"). Results would describe a format that is going away. Then rewrite the materials in text, or fold the session into the new trial |

## 4. JSON assumptions

Every line below is one place that assumes JSON. **Words** is what the check script looks for on each line. The scope and the search are in section 6.

| ID | Assumption | Words | Places | Replaced by |
|---|---|---|---|---|
| J1 | PPL programs are JSON, or text must become JSON to run | JSON; ppl-json; compile() | `AV:SPEC.md:17,18,135` `AV:ROADMAP.md:11,14,33,70,80` `AV:CASES.md:12,29,119,120,121` `AV:prompts/AV-B2.md:15,46,50,54` `AV:prompts/AV-B4a.md:15` `AV:prompts/AV-B4b.md:15,27,43` `AV:prompts/AV-B6.md:15,35` `AV:prompts/AV-B9.md:19` `AV:prompts/AV-B10.md:19,44,45,51` `AV:prompts/AV-C1.md:84` `AV:artifacts/AV-A4.md:97,118,177,892,906,1178` `COMP:prompts/K4.md:15` | Spec 5; P2.8 |
| J2 | JSON stays: slow phase-out, or JSON compiler input never removed | JSON | `AV:SPEC.md:45,86,336,342` `AV:DECISIONS.md:25,48,108,112,113,114` `AV:ROADMAP.md:121` `AV:README.md:24` `AV:prompts/AV-B4b.md:35` `AV:prompts/AV-D6.md:15` | Spec 4.1; P5.9, P5.10 |
| J3 | A text program is correct if its JSON equals the old JSON | JSON; 8785; canonical | `AV:DECISIONS.md:55,59,132` `AV:ROADMAP.md:58,116` `AV:CASES.md:42` `AV:prompts/AV-B4a.md:19,43` `AV:prompts/AV-B4b.md:44` | Spec T1; P2.9, P2.10. After phase 5 there is no JSON to compare with |
| J4 | A place in a program is a JSON Pointer | pointer; 6901 | `AV:SPEC.md:25,55` `AV:ROADMAP.md:15` `AV:CASES.md:14,32,35,46` `AV:prompts/AV-B2.md:43` `AV:prompts/AV-B3.md:44` `AV:prompts/AV-B4a.md:45` `AV:artifacts/AV-A4.md:289,842` `COMP:CASES.md:100` `COMP:prompts/K6.md:27` | File, line, column and rule name (spec 4.1) |
| J5 | Cases, predictions, results and reports are JSON files | json; structured | `AV:SPEC.md:46` `AV:DECISIONS.md:27,86,130` `AV:prompts/AV-B4b.md:31` `AV:prompts/AV-B7.md:31` `AV:artifacts/AV-A3.md:31,72,74,77,90,495,497,513` `AV:artifacts/AV-A4.md:26,180,303,384,523,524` `AV:artifacts/AV-A5a.md:135,245,383` `COMP:SPEC.md:176` `COMP:prompts/K3.md:29` `COMP:prompts/K4.md:17,18` | `.pplcase` files and typed results (spec 4.4). For study records in `docs/`, see 5.3 |
| J6 | Fingerprints hash JSON in one fixed form (RFC 8785) | 8785; canonical | `AV:SPEC.md:159,172` `AV:prompts/AV-B5.md:23` `AV:artifacts/AV-A3.md:56,77` `AV:artifacts/AV-A4.md:70,198,520,521` `COMP:SPEC.md:27` `COMP:CASES.md:67` | CBOR (spec 4.3); phase 4. All fingerprints change |
| J7 | The command-line tools take or print JSON | json | `AV:SPEC.md:31` `AV:prompts/AV-B6.md:56` `COMP:SPEC.md:145,161` `COMP:prompts/K5.md:26,29` `COMP:prompts/K7.md:36` | Text in and out, and `--full`; P3.17, P3.18, P5.10 |
| J8 | Tests and baselines read JSON fixtures, or check JSON hashing | JSON; canonical | `AV:SPEC.md:32` `COMP:artifacts/K0/baseline.sh:11,149` | Typed test data (R-CASE-6); P3.8, P3.9 |
| J9 | A reviewer reads or edits JSON by hand | json | `PAL:artifacts/C3/participant/INSTRUCTIONS.md:32,48,49,50,57,58,59,71,77,78,85,88,91,94,95,105,111,115,120,130,134,139` `PAL:artifacts/C3/participant/WORKSHEET.md:10` `PAL:artifacts/C3/facilitator/FACILITATOR.md:11,23,40` `PAL:artifacts/C3/facilitator/ANSWER-KEY.md:44` `PAL:artifacts/C3/facilitator/dry-run.js:24,25,63` `PAL:artifacts/C3.md:21,45,54` | New materials after P3.18 |
| J10 | Library tests may read JSON from `docs/` | json | `LIB:src/__tests__/native/lexer.test.ts:7,102,103,760,774,785,798,807,820,833,849,1079,1095,1102,1107` | Not allowed (R-EDGE-4, R-GUARD-1). Matters only if AV-B1a's tests are reused |
| J11 | The admin site's JSON editor is a model for the testing page | JsonEditor | `AV:SPEC.md:35` `AV:DEPENDENCIES.md:16` `AV:prompts/AV-A5b.md:23` `AV:prompts/AV-C3.md:23` `AV:artifacts/AV-A5a.md:68,238` | Reuse the error markers only. That site is outside this spec |

**Matched the search, but not an assumption about PPL**

| ID | What it is | Words | Places |
|---|---|---|---|
| N1 | The gateway's request limit, and `package.json` or build settings files | json | `AV:SPEC.md:36` `AV:ROADMAP.md:100` `AV:prompts/AV-B1a.md:23` `AV:prompts/AV-B6.md:31` `LIB:src/__tests__/native/lexer.test.ts:1012,1100,1120` |
| N2 | The list of care-plan documents, and which ones were read | json | `AV:DEPENDENCIES.md:26` `AV:prompts/AV-D1.md:23` `COMP:REVIEW.md:22` `COMP:SPEC.md:29` `PAL:SPEC.md:21` |
| N3 | History entries | json; pointer | `AV:TRACKER.md:143,166,168,171` `COMP:TRACKER.md:68,86` |
| N4 | Composition research records and test evidence, kept as data under `docs/` | json; pointer; XD-7y-nn | `COMP:EXECUTE.md:61` `COMP:SPEC.md:111,186` `COMP:prompts/K1b.md:30` `COMP:prompts/K3.md:16` `COMP:K1b/ARTIFACT-TEMPLATE.md:4,119` `COMP:K1b/EXECUTE.md:26,52` `COMP:K1b/README.md:24,236,240` `COMP:K1b/REVIEW.md:31` `COMP:K1b/prompts/K1b.7.md:10` `COMP:K1b/prompts/K1b.7b.md:13,31` `COMP:K1b/prompts/K1b.7c.md:13,31` `COMP:K1b/prompts/K1b.7d.md:13,31` `COMP:K1b/prompts/K1b.7e.md:13,31` `COMP:K1b/prompts/K1b.8.md:8` `COMP:artifacts/K0/baseline.sh:8,80,91,115,122,123,133,134,135,137,145,146` `COMP:artifacts/K0/check-protected.js:8,9,10,21,54,77,106,125,129` |
| N5 | "Pointer" as an ordinary word | pointer | `PAL:artifacts/C3/facilitator/FACILITATOR.md:43` |

## 5. Notes behind the decisions

### 5.1 Approved directions that still keep JSON

The spec was approved on 2026-12-24, after these, but its section 11 does not say it replaces them (Verified). An agent working in the AV plan will treat them as in force.

| Item | Says | Conflict |
|---|---|---|
| OD-3, approved | `AV:DECISIONS.md:25` "deprecated through a controlled migration" | JSON is removed, not phased out |
| OD-5, approved | `AV:DECISIONS.md:27` "may keep structured formats" | Cases and results become text or typed data |
| R-PROD-3 | `AV:SPEC.md:45` "The JSON compiler input is not removed" | P5.9 deletes it |
| D-AV-09, proposed | `AV:DECISIONS.md:114` "stays as the internal representation regardless" | Same |
| R-SEM-1, from OD-6 | `AV:SPEC.md:51` "identities and digests are preserved" | Phase 4 changes every digest. Phase 6 changes some results |

D-AV-01 and D-AV-02 are still marked "proposed" in the AV plan, although the spec has settled them: `AV:DECISIONS.md:40` "proposed", `AV:DECISIONS.md:41` "proposed".

The gap analysis adds a second group (P01 to P05): OD-1, OD-2 and OD-9 have people write PPL and keep AI out. The new objective reverses them. This page does not settle that.

### 5.2 Recording it in the AV plan

- There is no way to mark a slice retired: `AV:TRACKER.md:51` "There is no `skipped`". The plan's check script also rejects states it does not know (Verified).
- Reopening the plan makes every accepted slice need a recheck, and suspends AV-A4: `AV:TRACKER.md:87` "Reopening `AV-PLAN` applies the same rule", `AV:TRACKER.md:86` "`suspended`".
- So the cheap step now is a dated freeze note at the top of the tracker, naming this page. Do the full amendment once, after P0.8. (Judgement)

### 5.3 Composition K4 to K7

- K0's guard protects all library source, and also reports **added** files: `COMP:artifacts/K0/check-protected.js:31` "libs/pathway-language/src", `COMP:artifacts/K0/check-protected.js:61` "added". Phase 1 adds files there. Once that branch takes in the foundation, the first step of K4, K5 and K7 fails (`COMP:prompts/K4.md:13` "check-protected.js").
- **Option A, recommended:** wait for phase 3, write the examples in text, and make a new baseline.
- **Option B:** stay on the JSON engine at `6a7be52c` and treat K4 to K7 as research. It is available sooner, but adds new JSON programs to throw away.
- K1b to K3 come first either way, so this is not urgent.
- K3's JSON files are study records under `docs/`, which the library never reads. The spec speaks only of *historical* JSON there (R-EDGE-4). I read new research data as allowed. The owner may read it otherwise.
- The study's rule about engine changes: `COMP:SPEC.md:220` "after OG-K9".

### 5.4 One file for patients and expected results

- The spec puts `expect` lines in the case file, and P3.5's runner receives the whole case: `FND:plans/2026-12-24-ppl-foundation/phases-1-7.md:150` "runCase(node: CaseNode".
- The AV rule says the runner must not receive expectations: `AV:SPEC.md:63` "The expectation artifact is not passed to it".
- The AV plan allows one combined file only if it is split before running: `AV:SPEC.md:160` "only if the importer splits it".
- **Suggested fix:** P3.5 passes only the patient part to the engine, and a test proves that changing an `expect` line changes no result. (Judgement)

### 5.5 Why another AV-A4 review is poor value

Repairs 4 and 5 dealt with JSON type equality, broken characters in JSON text, very deep nesting, and `/` in JSON names: `AV:TRACKER.md:168` "one type-sensitive JSON equality", `AV:TRACKER.md:171` "JSON Pointer escaping". Typed values and a parser with a nesting limit remove most of these cases. The findings were real, and the comparison rules they protect are worth keeping. (Judgement)

## 6. How the list was made, and its limits

**Search.** `git grep -niE 'json|8785|canonicali[sz]|pointer|6901' origin/<branch> -- <files>`, over these files:

- AV: the ten plan documents at the top of the folder that are Markdown, and the prompts of the 28 unfinished slices.
- B1A: `src/native/` and its tests.
- COMP: the Markdown plan documents, the prompts of unfinished slices, and K0's baseline and guard scripts.
- PAL: the plan documents, C3's prompt, artifact and session materials.

Each match in these files is in one table of section 4, apart from the provider-assessment tracker's history and C3's recorded output (see below). I added places that assume JSON without using those words when I met them while reading.

**Large documents.** These specifications match hundreds of times. Section 4 lists the lines that set a rule. The rest are examples, evidence and repair history. All of their matching lines, so that nothing is hidden:

| Document | Matches | Lines |
|---|---|---|
| `AV:artifacts/AV-A0.md` | 76 | 19, 29, 39, 42, 53, 98, 122, 177, 178, 208, 214, 251, 273, 275, 276, 279, 283, 295, 296, 297, 298, 300, 307, 320, 334, 336, 343, 346, 375, 380, 387, 423, 428, 430, 434, 464, 465, 466, 467, 488, 503, 507, 509, 537, 555, 556, 557, 558, 559, 575, 618, 675, 676, 677, 678, 707, 712, 714, 733, 741, 752, 753, 754, 755, 760, 761, 772, 774, 775, 792, 796, 853, 865, 881, 884, 932 |
| `AV:artifacts/AV-A1.md` | 78 | 10, 16, 26, 45, 98, 100, 104, 153, 248, 250, 251, 252, 253, 254, 255, 256, 257, 258, 313, 321, 347, 375, 394, 395, 426, 451, 453, 468, 491, 493, 533, 578, 596, 598, 623, 652, 669, 680, 691, 726, 730, 734, 735, 739, 740, 741, 752, 805, 806, 808, 826, 831, 832, 848, 855, 856, 861, 862, 863, 866, 868, 871, 876, 881, 885, 889, 902, 909, 917, 918, 931, 932, 1010, 1017, 1025, 1056, 1058, 1109 |
| `AV:artifacts/AV-A2a.md` | 99 | 10, 19, 30, 39, 118, 127, 135, 139, 224, 261, 270, 271, 330, 419, 489, 495, 536, 541, 548, 552, 566, 580, 632, 692, 735, 756, 784, 785, 1045, 1047, 1053, 1107, 1108, 1122, 1136, 1166, 1208, 1227, 1254, 1265, 1269, 1270, 1278, 1281, 1284, 1288, 1297, 1299, 1301, 1302, 1307, 1315, 1317, 1333, 1363, 1367, 1379, 1387, 1390, 1436, 1441, 1512, 1615, 1623, 1686, 1697, 1700, 1973, 1974, 1979, 1985, 2039, 2040, 2054, 2068, 2099, 2141, 2162, 2166, 2226, 2232, 2261, 2337, 2341, 2342, 2350, 2353, 2356, 2360, 2361, 2366, 2371, 2378, 2380, 2401, 2413, 2414, 2416, 2424 |
| `AV:artifacts/AV-A2b.md` | 133 | 10, 16, 17, 18, 20, 21, 22, 23, 24, 31, 32, 41, 49, 50, 52, 55, 57, 60, 70, 74, 79, 80, 84, 85, 90, 93, 122, 146, 147, 188, 192, 193, 202, 207, 209, 211, 213, 217, 220, 223, 227, 229, 275, 285, 294, 303, 315, 320, 337, 343, 358, 360, 378, 379, 380, 382, 390, 391, 398, 402, 405, 406, 410, 411, 416, 437, 438, 439, 444, 448, 472, 502, 524, 525, 526, 535, 537, 538, 557, 575, 576, 593, 611, 623, 626, 627, 628, 629, 635, 640, 641, 645, 649, 662, 671, 705, 706, 711, 712, 713, 730, 737, 739, 760, 767, 792, 806, 807, 811, 816, 817, 854, 860, 862, 869, 875, 899, 922, 953, 954, 958, 965, 966, 967, 986, 1158, 1281, 1297, 1302, 1306, 1453, 1454, 1458 |
| `AV:artifacts/AV-A3.md` | 101 | 31, 36, 56, 72, 74, 77, 90, 94, 112, 139, 144, 170, 196, 215, 263, 278, 282, 283, 284, 285, 286, 287, 289, 290, 291, 314, 316, 340, 358, 422, 477, 486, 487, 488, 495, 497, 513, 521, 543, 596, 600, 601, 602, 604, 610, 636, 647, 649, 651, 653, 759, 760, 761, 762, 782, 786, 796, 815, 830, 842, 859, 861, 863, 865, 883, 890, 891, 892, 915, 917, 948, 956, 972, 982, 990, 1010, 1023, 1028, 1038, 1039, 1050, 1073, 1079, 1106, 1109, 1121, 1141, 1143, 1145, 1147, 1149, 1155, 1160, 1185, 1191, 1218, 1232, 1260, 1302, 1308, 1322 |
| `AV:artifacts/AV-A4.md` | 86 | 26, 70, 97, 118, 177, 180, 198, 220, 289, 303, 384, 520, 521, 523, 524, 570, 753, 783, 794, 821, 842, 892, 906, 964, 965, 966, 967, 968, 1033, 1147, 1164, 1178, 1185, 1207, 1324, 1363, 1373, 1400, 1433, 1480, 1483, 1535, 1538, 1540, 1551, 1555, 1562, 1577, 1600, 1635, 1759, 1778, 1788, 1809, 1811, 1830, 1831, 1850, 1857, 1861, 1884, 1885, 1893, 1896, 1897, 1905, 1907, 1908, 1911, 1956, 1968, 1969, 2056, 2057, 2091, 2106, 2129, 2136, 2138, 2150, 2155, 2156, 2160, 2169, 2195, 2220 |
| `AV:artifacts/AV-A5a.md` | 20 | 66, 68, 72, 73, 74, 85, 135, 238, 245, 247, 250, 383, 504, 588, 652, 653, 661, 664, 666, 690 |
| `B1A:artifacts/AV-B1a.md` | 54 | 24, 80, 81, 91, 112, 123, 126, 128, 132, 133, 134, 136, 146, 147, 234, 265, 283, 289, 293, 296, 302, 308, 312, 320, 322, 324, 328, 331, 332, 333, 370, 387, 394, 482, 488, 572, 607, 611, 612, 652, 661, 670, 675, 702, 708, 712, 720, 722, 724, 728, 749, 750, 751, 772 |

**Not listed line by line**

- 213 JSON files under the AV artifacts, 113 of them for AV-A3 and 81 for AV-A4. They are JSON by nature.
- Accepted Composition and provider-assessment artifacts, all review records, and the expectations files. They are history.
- `artifacts/C3/facilitator/dry-run-output.txt`, which is the recorded output of the commands in J9.
- The scripts in the AV artifacts and `check-pack.py`.

**Not read in full**

- AV-A0, A1, A2a, A2b, A3, A5a and most of A4's repair history. I read their headings, summaries, rules and search results.
- Provider-assessment slices R1 to R9 and Composition K1b records. I read the tracker rows and the prompts named here.
- The merge-readiness and Stage A plans. They are outside this slice. The merge-readiness tracker lists its slices M1 to M5a as accepted; I did not check M5b.
- The admin dashboard repository.

**Not settled**

- Whether anyone is working on these branches right now. I can see only what was pushed. The remote heads matched the commits above on 2026-12-26.
- Whether AV-B1a's reader fits the trial. P0.8 answers that.
- How the new objective will be worded, and so the final shape of A5b, B9, C1 and D1 to D3.
