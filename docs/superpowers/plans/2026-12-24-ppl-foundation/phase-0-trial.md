# Phase 0: trial

Throwaway code on branch `spike/ppl-foundation-trial`, never merged. It answers two questions: **does the approved design fit two real drafts, and can an agent's translation of English be made and checked independently?**

Everything lives in `libs/pathway-language/trial/`; paths below are relative to `libs/pathway-language`. Do not edit any file under `src/`. Tests here are small scripts using `node:assert`; a script that exits 0 passes. Keep the code short, because phases 1 and 2 rebuild it properly.

If something does not fit, **write it down, do not work around it**. Those notes are the point of the trial.

Every slice ends with one commit and a push. If any of P0.2 to P0.6 or P0.9 run at the same time, each uses its own worktree and branch (`spike/ppl-foundation-trial-p0-3`, and so on), and the coordinator merges them.

---

### P0.1: grammar that reads the spec's example

**Spec:** 5.1–5.4, 6.1, 6.2, 6.4.

**Files**
- Create: `trial/package.json`, `trial/package-lock.json`, `trial/tsconfig.json`, `trial/.gitignore`, `trial/Ppl.g4`, `trial/parse.ts`, `trial/parse.test.ts`, `trial/examples/spec.ppl`, `trial/NOTES.md`
- Create: `trial/generated/`, committed so later slices do not need the generator

**Produces:** `parse(text: string, file: string): { tree: ProgramContext; errors: { line: number; column: number; message: string }[] }`

- [ ] **Step 1: Branch and worktree.** Fetch. Use the `new-feature` skill to create `/home/claude/workspace/features/ppl-foundation-trial/prism-graphql`, on new branch `spike/ppl-foundation-trial` based on `origin/docs/ppl-gap-analysis` instead of `main`. Run `npm ci` and `npm run build` for `libs/pathway-language`.
- [ ] **Step 2: Package.** Private; exact versions `antlr4ng` 3.1.0, `antlr-ng` 1.0.11, and `typescript` as in the library's lock file. Compile to `trial/dist`, which `.gitignore` excludes. Scripts:

```
"gen":   "antlr-ng -Dlanguage=TypeScript -v false -l false -o generated Ppl.g4"
"build": "tsc -p tsconfig.json"
```

Keep `-o generated` directly before the grammar name. In other orders the tool can swallow the file name and print only "missing required argument".
- [ ] **Step 3: Example.** Copy the program in spec section 5.1 into `examples/spec.ppl` exactly.
- [ ] **Step 4: Write the failing test** `parse.test.ts`:
  - `examples/spec.ppl` gives 0 errors.
  - It still gives 0 errors after adding: the `undecided` declaration and `define` from spec 5.3; `evidence "X": undecided "Y"`; an evidence block with policy version `'0'` and no `ask`; and a `finding` with `label`, `heading` and `urgency`.
  - `define "A": exists "B"` gives an error on its line.
  - Errors in three separate `define` statements give at least one error on each of those three lines.
- [ ] **Step 5: Run it.** Expected: fails, because the generated parser is missing.
- [ ] **Step 6: Write `Ppl.g4`.** Copy `library`, `codesystem`, `valueset`, `define`, quoted identifiers, strings, comments and the operator order from the pinned CQL grammar (details in the plan's README). Keep CQL's rule names for copied rules, mark each rule as copied or new, and keep the Apache 2.0 notice. Prism statements follow spec 5.1–5.4.
- [ ] **Step 7: Generate, build and run the test.** Expected: exit 0.
- [ ] **Step 8: Write `NOTES.md`:** rules copied, rules added, and any place where a PPL word clashes with a CQL word.
- [ ] **Step 9: Commit and push.** `feat: trial grammar for PPL text`

---

### P0.2: text converted to today's compiler input

**Needs:** P0.1. **Spec:** 5.2–5.4, R-LANG-9.

**Files**
- Create: `trial/to-today.ts`, `trial/to-today.test.ts`, `trial/examples/schematic.ppl`
- Modify: `trial/Ppl.g4`, `trial/generated/`, `trial/parse.test.ts`

**Produces:** `toToday(text: string, file: string): object`, which returns the object `experimentalCompile` accepts today. If there are parse errors, it throws one error listing them all.

The target shapes are in `try/programs/schematic.ppl.json`, `try/gerd/*.ppl.json`, the R6 programs under `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/`, and `src/compile/compile.ts`.

| Text | Today's JSON |
|---|---|
| `library "x" version 'v'` | `package.id: "x"`, `package.state: "Draft"`. The version has no place today: note it |
| `nonclinical` | `package.nonclinical: true` |
| library `rationale` | `ppl.sourceStatus` |
| `valueset "N": 'id' version 'v'` with `expansion "N"` | `valueSets["id@v"]`, with `expansion` and `coveredSystems` |
| `citation` | `references` entry; each `quote line N` is one member of `quote` |
| `evidence` | `EvidenceQuery` node. `records 'm' version 'v'` gives `type: "m@v"`; `corrections` works the same way. Always add the one `disjoint` obligation |
| `policy 'explicit-assertion' version '0'` | `policy: "explicit-assertion-v0"`. For version `'1'` or `settles`, throw `not in today's engine` |
| `ask clinician … answers 'Affirmed', 'Denied'` | `assessment`, with the fixed answer mapping |
| `applicability "N": true` | `applicability` with `{"all": []}` |
| `define "N": e` | `Predicate` node |
| `"N".value` | `{"evidenceValue": {"ref": "N"}}` |
| `"N"` | `{"ref": "N"}` |
| `a and b and c` | `{"all": [a, b, c]}`. Parentheses keep a nested `all` |
| `or`, `not`, `false` | Throw `not in today's engine` |
| `undecided "N"` | `hole` with that item's `explains` and `cites`, and the type its position requires |
| `undecided list "N"` | `hole` in place of the whole group |
| `recommendation` | `Recommendation` node. The action's citations are the recommendation's |

- [ ] **Step 0: Update the grammar** for spec changes made after P0.1: `undecided list "X"` for a whole list (R-UND-7), and CQL keywords rejected as unquoted names (R-LANG-12), using CQL's own `keywordIdentifier` list. Add one test for each. The P0.1 tests must still pass.
- [ ] **Step 1: Write `examples/schematic.ppl`,** the text form of `try/programs/schematic.ppl.json`, keeping every ID as a quoted name.
- [ ] **Step 2: Write the failing test.** Load the built library from `dist`. For the JSON and text forms, assert:
  - Both give outcome `Compiled` from `experimentalCompile`.
  - `experimentalNeedIdentity({ package, query: 'q.demo', subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } })` gives deeply equal results.
  - For all four files in `try/scenarios/`, using `scenarioInput` from `dist/try/try-ppl.js`, `experimentalExecuteFromRawRecords` gives deeply equal `outputs`.
  - `toToday` throws on a program containing `not "p.demo"`, with `not in today's engine` in the message.
- [ ] **Step 3: Run it.** Expected: fails, `toToday` missing.
- [ ] **Step 4: Implement `toToday`,** with one function per statement kind.
- [ ] **Step 5: Run it.** Expected: exit 0.
- [ ] **Step 6: Add to `NOTES.md`** every field that had no text form or needed a guess. Commit and push. `feat: trial conversion from PPL text`

---

### P0.3: GERD drafts

**Needs:** P0.2. Can run beside P0.4 and P0.5.

**Files**
- Create: `trial/examples/gerd-synthetic.ppl`, `trial/examples/gerd-preview.ppl`, `trial/gerd.test.ts`, `trial/notes/gerd.md`
- Modify: `trial/to-today.ts`, only to fix a mapping mistake, which you record in the notes

- [ ] **Step 1: Write the failing test:**
  - `gerd-synthetic.ppl` and `try/gerd/synthetic.ppl.json` give deeply equal `outputs` for all nine files in `try/gerd/scenarios/`.
  - `gerd-preview.ppl` and `try/gerd/source-preview.ppl.json` give the same set of `(code, hole)` pairs from `experimentalCompile`, and equal `markers` from `experimentalCompilePreview`.
- [ ] **Step 2: Run it.** Expected: fails, example files missing.
- [ ] **Step 3: Write both programs in text.** Keep IDs, quotes and explanations word for word.
- [ ] **Step 4: Run it.** Expected: exit 0.
- [ ] **Step 5: Write the notes:** line counts of both forms, what was awkward, what was lost. Commit and push. `test: trial GERD drafts in PPL text`

---

### P0.4: UTI draft

**Needs:** P0.2. Can run beside P0.3 and P0.5.

**Files**
- Create: `trial/examples/uti.ppl`, `trial/uti.test.ts`, `trial/notes/uti.md`
- Modify: `trial/to-today.ts`, only to fix a mapping mistake, which you record in the notes. If P0.3 fixes the same thing, the coordinator merges them

The JSON draft, 16 synthetic patients and runner are in `docs/superpowers/records/pathway-language/gap-analysis/uti-treatment/`. `run.js` exports `run(source)`, which accepts an object.

- [ ] **Step 1: Write the failing test:** `run(toToday(text)).patients` deeply equals `run(json).patients` for all 16 patients, and both report mode `preview`.
- [ ] **Step 2: Run it.** Expected: fails, `uti.ppl` missing.
- [ ] **Step 3: Write `uti.ppl`.** Keep IDs word for word. Do not improve the draft. It matches 41 of 45 expected results today, and that must not change. Two findings (`f.ceph`, `f.amox`) are a one-item `all`; write the item itself. Outputs still match, though traces differ.
- [ ] **Step 4: Run it.** Expected: exit 0.
- [ ] **Step 5: Write the notes:** as for GERD, plus which of the 13 findings would be shorter with `or` and `not`. Commit and push. `test: trial UTI draft in PPL text`

---

### P0.5: comparison with official CQL

**Needs:** P0.2. Can run beside P0.3 and P0.4. **Spec:** 6.1–6.4.

**Files**
- Create: `trial/cql/package.json`, `trial/cql/package-lock.json`, `trial/cql/system-modelinfo.xml`, `trial/cql/check.mjs`, `trial/notes/cql.md`

Exact versions: `@cqframework/cql` 5.9.0, `cql-execution` 3.3.2. Two setup facts that are easy to miss:

- The compiler needs CQL's basic types. Register a provider from `createModelInfoProvider` that returns `system-modelinfo.xml` for `System`. Take the file from `cql/src/commonMain/resources/org/hl7/elm/r1/` at the pinned commit.
- Pass the result of `createUcumService(…)` directly as the fourth argument of `LibraryManager`. Do not wrap it.

- [ ] **Step 1: Write `check.mjs`,** asserting:
  - Every `define` in the spec example compiles with no errors, with each evidence item declared as `parameter "Name" Tuple{value Boolean}`.
  - A `define` that uses evidence without `.value` gives an error.
  - For true (T), false (F) and unknown (U): `T and U = U`, `F and U = F`, `U and U = U`, `T or U = T`, `F or U = U`, `U or U = U`, `not U = U`, plus the ordinary true/false results.
  - For all 27 combinations, `not A and B` equals `(not A) and B`, and `A or B and C` equals `A or (B and C)`.
- [ ] **Step 2: Run it.** Expected: exit 0. A failure is a finding about the spec: report it, and do not adjust the assertion.
- [ ] **Step 3: Answer two questions in the notes.** Can `@cqframework/cql/engine` run a compiled library without passing through JSON? Do the rules we copied differ from the published CQL 1.5.3 grammar, if it can be found?
- [ ] **Step 4: Commit and push.** `test: trial comparison with official CQL`

---

### P0.6: hard records and one case as text

**Needs:** P0.1. Can run beside P0.2 to P0.5. **Spec:** 4.2, 4.4.

Records and cases are the largest and riskiest part of the later work, so the trial tests them too.

**Files**
- Create: `trial/records.ts`, `trial/records.test.ts`, `trial/cases/conflicting.pplcase`, `trial/cases/malformed.pplcase`, `trial/notes/records.md`

**Produces:** `sameRecord(a: TrialRecord, b: TrialRecord): boolean` and `readCase(text: string): TrialCase`. A small hand-written reader for `readCase` is enough; do not extend the grammar.

The sources are `CAN-04`, `CAN-05`, `CAN-08`, `CAN-09` and `CAN-10` in `docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/fixtures/`, and `try/gerd/scenarios/conflicting.json`.

- [ ] **Step 1: Write the failing test.** With the field states in R-REC-2 and R-REC-3, assert:
  - Each of the five fixtures gives the same grouping of equal and different records as its `expected.variants`.
  - `conflicting.pplcase`, read and turned back into today's scenario object, gives outputs deeply equal to the JSON scenario's.
  - `malformed.pplcase` holds one record with `assertion` malformed as a number and one with it left out. Today's engine gives Unknown for each on its own.
- [ ] **Step 2: Run it.** Expected: fails, `records.ts` missing.
- [ ] **Step 3: Write the types, the number normal form, the reader and the two cases.**
- [ ] **Step 4: Run it.** Expected: exit 0.
- [ ] **Step 5: Write the notes:** the text form chosen for each malformed kind, how long a full record is as text, and anything the spec leaves open. Commit and push. `test: trial records and cases as text`

---

### P0.7: effect on the other PPL plans

**Needs:** nothing. Can run at any time. **Spec:** section 11.

Other sessions are still building on JSON, so this comes first.

**Files**
- Create, on new branch `docs/ppl-foundation-effect` based on `origin/docs/ppl-gap-analysis`: `docs/superpowers/records/pathway-language/foundation/effect-on-other-plans.md`

- [ ] **Step 1: Read** the trackers, decisions and unfinished slices of the authoring-validation, composition and provider-assessment work with `git show` on their remote branches. Do not check those branches out.
- [ ] **Step 2: Write one line per unfinished slice:** keep, change, retire or pause, and why. Start with anything in progress now. List every JSON assumption with file and line.
- [ ] **Step 3: Check by script** that every slice in the authoring-validation tracker has exactly one line.
- [ ] **Step 4: Commit, push and stop.** The owner decides what to pause. `docs: effect of the PPL text foundation on other plans`

---

### P0.9: English translated by an agent and checked independently

**Needs:** P0.2, P0.4. Runs before P0.8. **Spec:** 2 (primary objective), 5, 6.1–6.3. **R**

This tests the two parts of the primary objective that no other slice covers: the translation agent and the independent meaning check. The text is UTI treatment, lines 161–210 of `docs/superpowers/records/pathway-language/corpus/UTI_Pregnancy_Care_Pathway.txt`. The 16 patients and 45 expected results were fixed on 2026-12-23. No clinician has confirmed them.

**Files**
- Create: `trial/agent/guide.md`, `trial/agent/prompts.md`, `trial/agent/score.ts`, `trial/agent/score.test.ts`, `trial/notes/agent.md`
- Create, from the agents' output: `trial/agent/translation-1.ppl`, `trial/agent/translation-2.ppl`, `trial/agent/questions-1.md`, `trial/agent/questions-2.md`, `trial/agent/facts-1.json`, `trial/agent/facts-2.json`, `trial/agent/planted/` (the four copies), `trial/agent/checks/`
- Modify: `trial/tsconfig.json`, only to include `agent/*.ts`

**Who sees what.** Every agent starts fresh, in its own empty folder, and gets its material in the prompt. None may open another file or search the web.

| Agent | Gets | Must not get |
|---|---|---|
| Translator (two, separately) | Source lines 161–210 with their numbers; `guide.md` | The existing draft, `uti.ppl`, `run.js`, the patients, the expected results, the spec, the gap analysis, the other translation |
| Meaning checker (one for each program) | The same source lines; `guide.md`; one program without its comments and `rationale` clauses, and with the text of each `explains` replaced by `marked undecided` | All of the above, the translator's questions and messages, and whether the program holds a planted mistake |
| Patient recorder (one for each translation) | The program's evidence names and questions; from each patient, `id`, `text`, `ga`, `g6pd`, `noalt`, `fosfo` and `infection` | The program's rules, `exp`, `why`, `mustShow`, the draft |

- [ ] **Step 1: Write `guide.md`:** how to write PPL that `toToday` accepts, with one complete example that is not about urinary infection, pregnancy or any medicine. **Do not copy the example in spec 5.3 or give the translator the spec: that example is one of the contradictions in this source.** The guide must also state:
  - **Limits.** Evidence is a yes/no question; no `or`, `not`, numbers or dates. List the places where today's compiler accepts an undecided item, from `trial/NOTES.md`. It rejects `define "X": undecided "Y"`, and one item used twice.
  - **One evidence template,** to copy unchanged: record type, sources `s1` and `s2`, episode, encounter, assertion kind and policy, as in the JSON draft's `q.g6pd` (any encounter in the episode). Only the name, the question and the code change. Each fact has one code of its own, and `ask` is required. To require that a fact is *false*, write a second evidence item with the same code and question, with `Denied` in `established when` and `Affirmed` in `refuted when`.
  - **Output names.** For each drug, findings named `offer <drug>` or `avoid <drug>`, with a suffix if there are several. The drugs are `cephalexin`, `amoxclav`, `fosfomycin`, `nitro` and `tmpsmx`.
  - **How findings are read.** `offer` true means the drug is offered. An `avoid` finding does not cancel an `offer`, and an unknown `avoid` is ignored. If no `offer` is true, a true `avoid` means the drug is not offered, even if an `offer` is undecided. So every `offer` must itself contain each condition that blocks it.
  - **Unclear English.** Do not choose. Mark it undecided, and write the question for the author.
  - **Citations.** The file name and SHA-256 of the source, ready to copy.
- [ ] **Step 2: Write `prompts.md`:** the exact prompt for each kind of agent, and the model. The checker's prompt asks for one line per source statement (kept, changed, missing or unclear), anything in the program that the source does not say, and which kinds of patient would get a wrong result.
- [ ] **Step 3: Write the failing test** `score.test.ts`:
  - With its findings renamed to the output names and its own patient data, the JSON draft scores 41 of 45.
  - Recorded facts become records: yes is one `Affirmed` record from `s1`; no is one `Denied` record from `s1`; both is `Affirmed` from `s1` and `Denied` from `s2`; not stated is no record. In a small program written from the template, the four answers give true, false, unknown (conflict) and unknown (missing). For the `Denied` form, yes gives false and no gives true.
  - A finding named neither `offer` nor `avoid` is an error. `offer` and `avoid` both true is `OFFER+AVOID`, never a match.
- [ ] **Step 4: Write `score.ts`,** using the same rule as `run.js` to turn findings into `OFFER`, `NO` or `UNDECIDED`. Run the test. Expected: exit 0.
- [ ] **Step 5: Commit the guide, the prompts and the scorer.** They do not change after this.
- [ ] **Step 6: Translate twice.** The translator hands over its program. You compile it, in preview if it has undecided items, and check that it uses the template and the output names. Send back only those error messages, until there are none. No patient is run. Record how many attempts it took. If errors remain after five attempts, that is the result for that translation. Then read the agent's list of opened files. If it opened any file, discard its work and start that translation again with a new agent.
- [ ] **Step 7: Check the meaning.** Check both translations. Then make four copies of translation 1, each with one planted mistake, and check each copy with a new agent: a wrong limit inside a question, a condition left out, a contradiction settled silently, and a rule left out. Write down now which copies you expect to change no result for the 16 patients. Aim for at least one.
  - In the "settled silently" copy, also remove the `undecided` item and its question, or they reveal the mistake.
  - If translation 1 does not compile, or marked no contradiction, use translation 2 for what is missing. If neither will do, leave that copy out and say so. If neither compiles, stop after step 8 and report that.
  - Read each checker's list of opened files. If it opened any file, discard its work and check again with a new agent.
- [ ] **Step 8: Commit the translations, the copies and the checks** before any patient is run. The history then shows that the checker did not know the score. None of them changes after this.
- [ ] **Step 9: Record the patients.** For each question the recorder writes yes, no, both (records conflict) or not stated. Every patient is pregnant, and has bacteriuria or cystitis unless `infection` is false. If a recorder opened any file, discard its work and record again with a new agent.
- [ ] **Step 10: Score both translations.** Do not repair anything. Also run the four planted copies on translation 1's recorded facts (translation 2's, if a copy came from it), only to see which results each mistake changes. For the copy with the wrong limit, a new recorder first answers the changed question, because the mistake is in its text. The five counts add up to 45:

| Count | Meaning |
|---|---|
| Matches | Equal to the expected result, out of 45. The hand-written draft gets 41, and its four misses come from today's engine (R-FIX-5). A correct translation built the same way would miss them too |
| **Unsafe** | `OFFER` or `OFFER+AVOID` where `NO` or `UNDECIDED` is expected |
| **Silent decision** | `NO` where `UNDECIDED` is expected |
| Over-cautious | `UNDECIDED` where `OFFER` or `NO` is expected |
| Other | Anything else, such as `NO` where `OFFER` is expected, or a drug with no finding |

- [ ] **Step 11: Write the notes:** the five counts; where the two translations differ; for each wrong result, whether the meaning check had reported it; planted mistakes found, including any that changed no result; false reports; what the guide left unclear, judged from the compile errors. State the limits: one section, two translations, one kind of model for every role, and expected results written by the author of the first draft. Commit and push. `test: trial agent translation and meaning check`

This slice makes three commits instead of one, because the order is part of the evidence. There is no pass mark. An unsafe result that the meaning check missed is the most serious finding, and must be stated first.

---

### P0.8: trial report and owner decision

**Needs:** P0.3 to P0.7, and P0.9. P0.7 is on its own branch, `docs/ppl-foundation-effect`. **R**

**Files**
- Create, on new branch `docs/ppl-foundation-trial-report` based on `origin/docs/ppl-gap-analysis`: `docs/superpowers/records/pathway-language/foundation/trial-report.md`

- [ ] **Step 1: Rerun every trial test** from a clean install, and record the output. For P0.9, rerun the scoring only, not the agents.
- [ ] **Step 2: Write the report,** at most two pages:
  - Did GERD and UTI give the same results? Give counts from the test output.
  - Did the hard records keep today's identity rules?
  - How well did the agent translate? For each translation: matches out of 45, unsafe results and silent decisions, beside the hand-written draft's 41. Did the two agree?
  - Did the meaning check work? Which wrong results did it report before any patient was run, how many of the four planted mistakes did it find, and how many of its reports were false?
  - What did neither the meaning check nor the 16 patients catch?
  - How many grammar rules came from CQL, and how many are new? Count them from `Ppl.g4`.
  - What did not fit? Propose a spec change for each.
  - Which cards in `phases-1-7.md` must change?
  - Recommendation: continue, continue with changes, or stop.
- [ ] **Step 3: Commit, push and stop.** The owner decides. `docs: PPL text trial report`

---

### P0.10: second translation trial, with a pass mark

**Draft for the owner. Nothing starts until the owner approves this card and sets the thresholds below.**

**Needs:** P0.8; the owner's approval of this card; a clinician and a clinical author (see "People"). **Spec:** 2 (primary objective), 5, 6.1–6.3. **R**

P0.9 gave weak evidence (trial report, sections 4 to 6). This slice repeats it so that a bad result can show, and says beforehand what each result means. Trial scratch files (recorded facts, expected results) may be JSON, as in P0.9. They are not PPL.

**Sections.** (a) New: GBS antibiotic choice, lines 23–43 and 248–251 of `docs/superpowers/records/pathway-language/corpus/GBS-Pregnancy-Care-Plan.docx.txt`. Drugs: `penicillin`, `ampicillin`, `cefazolin`, `clindamycin`, `vancomycin`. No draft, guide or patient exists for it. (b) Again: UTI treatment, lines 161–210, as in P0.9. It has the week limits, and it allows a comparison.

**Timing.** The owner has not chosen, and the card works either way. *Before phase 1:* P1.1 stays `locked` until the owner accepts this slice's report. *Beside phases 1 and 2:* they may run; P3.1 stays `locked` until the owner accepts the report. A consequence of the second choice, stated and not weighed here: a verdict to change the evidence syntax would arrive after P1.7 is built, so built slices would be reworked. In both cases the slice uses only the trial's own converter and today's engine, never the new parser, so its result does not depend on the choice.

**Files.** Throwaway code on new branch `spike/ppl-translation-trial-2`, based on `origin/spike/ppl-foundation-trial`. Never merged, as in phase 0. Two exceptions to the README's working rules, as P0.9 had: its own branch (README:49), and several commits instead of one (README:58), because their order is part of the evidence.
- Create under `trial/agent2/`: `guide-a.md`, `guide-b.md`, `reading-findings.md`, `prompts.md`, `thresholds.md`, `limits-gbs.md`, `limits-uti.md`, `patients-gbs.json`, `patients-uti.json`, `people/` (answers, with role and date only: no name, no email), `score.ts`, `score.test.ts`, `scrub.ts`, `scrub.test.ts`
- Create, from the agents' output: `translations/`, `questions/`, `planted/` with `planted/key.md`, `checks/`, `facts/`, `causes.md`, `cases/`, `logs/`
- Create: `trial/notes/agent2.md`. Modify: `trial/tsconfig.json`, only to include `agent2/*.ts`. Nothing else outside `trial/agent2/`
- Create, on new branch `docs/ppl-translation-trial-2-report` based on `origin/docs/ppl-gap-analysis`: `docs/superpowers/records/pathway-language/foundation/translation-trial-2-report.md`

`score.js independent`, `score.js found` and the other names below are modes of `dist/agent2/score.js`.

**People. The slice cannot give a verdict without them.**
- **Clinical author:** corrects the list of limits (step 3) and answers every question the translators ask (step 7). The author sees the questions, never a program. "The plan does not say" is a valid answer, and the point then stays undecided. Questions already waiting, listed here and **not answered here**:
  - UTI: does the section apply only to outpatients; may fosfomycin be used before a culture result is known; the four points both P0.9 translations marked undecided.
  - GBS: who is in scope for these lines, since they do not say who needs prophylaxis; is urticaria alone a high-risk allergy (lines 35, 249); vancomycin for "unknown susceptibility" (line 40) against "reserve for … contraindications" (line 251); does a history of C. difficile rule out clindamycin outright (line 250).
- **Clinician:** confirms every expected result for both sections (step 7), without seeing a translation.
- **No agent answers for either.** If no clinician or author is available, the slice stops at the first step that needs them (step 3 for the author, step 7 for the clinician), the tracker says `blocked`, and the report says so in its first line. If the owner orders the run anyway: the list of limits stands uncorrected, every question stays undecided in round 2, every count is labelled "expected results not confirmed", and the verdict is "no verdict" (rule 1 below).

**Who sees what.** As in P0.9, every agent is new, has no tools, and gets its material in the prompt. Its folder has a random name, and it must see neither the account's email address nor a path that names the slice or the section. The builder checks this on one test run first; if the tool cannot do it, the report says so as a limit.

| Agent | Gets | Must not get |
|---|---|---|
| Translator A, translator B (each section) | The source lines; its own guide; in round 2, its own questions with the author's answers | The other guide, the other translation, patients, expected results, any P0.9 file |
| Meaning checker (5 for each program) | The source lines; every question the author was asked about that section, each with its answer in the author's words and its line numbers; one program, stripped as in P0.9; `reading-findings.md` | Both guides, the other translation, patients, expected results, other checks, whether a mistake is planted |
| Patient recorder (3 for each translation) | The program's questions; each patient's text | Rules, expected results, other recorders' answers |
| Matcher (one for each translation) | The program's questions; the facts in `limits-*.md` | Everything else |
| Cause finder (one for each wrong result) | The source lines; the program; the patient's recorded facts; the result and the expected result | Every check, `key.md` |
| Case writer (one) | Three patients' text; the case form from `trial/notes/records.md` | Everything else |

`reading-findings.md` is written by the builder. It explains the PPL needed to read a program (evidence, `define`, findings, `undecided`, how `offer` and `avoid` are read, and that false and undecided is undecided). It has no clinical example.

**Independence.**
- *Checked by `score.js independent`:* translator A, translator B and the checker have three different model IDs, read back from each log. The two final translations of a section share fewer than half their lines, counted both ways: after removing comments, blank lines and leading and trailing spaces, the lines of one that also occur in the other, divided by its line count. P0.9 shared 281 of about 345.
- *Shown by the committed prompts and logs, not by a script:* the two guides are written by separate agents that never see each other's guide. Their worked examples are on different subjects, neither about infection, pregnancy or a medicine. Guide A gives one evidence block to copy. Guide B describes the block clause by clause and gives none, so translator B must write the `admit` list and `none` itself (E14). No guide writer, limits agent, patient writer or planter has seen a patient's expected result or a P0.9 file.
- The owner names the three models. The builder records the model of every other role in `prompts.md` before any run. If only one vendor is available, the report says so as a limit. The builder has seen P0.9's patients and results; that is a limit too.
- *Reported, not a mark:* each patient and drug where A and B give the same wrong result, as a "shared error".

- [ ] **Step 1: Thresholds.** Copy the marks and the verdict order below, as the owner set them, into `thresholds.md`. Commit. They do not change after this. **Reruns:** an agent run that gives no output is repeated once, and the log says so. Every other result stands. No part is run again to reach a pass; that needs a new card.
- [ ] **Step 2: Guides, prompts, `reading-findings.md`.** Both guides state P0.9's points and the three it lacked (E11): false and undecided is undecided; a question must keep "no" apart from "not known"; a condition found only in a heading is a question for the author. Each also says: when one number becomes several yes/no questions, list the group in the questions file as "only one is true" (E7).
- [ ] **Step 3: Limits and patients.** A new agent that sees only the source lists every limit, every condition (headings included) and every "only one is true" group in each section (`limits-*.md`). The author corrects the list and answers the scope questions. A second new agent writes patients from it: for each limit, one patient on each side; for each yes/no fact, one yes, one no and one whose text is silent; for each drug, at least two with `OFFER` expected and two with `NO`. Each patient's text states the care setting and whatever the author says puts a patient in scope, or P0.9's "outpatient" trap recurs. For each patient and fact the writer records `yes`, `no` or `silent`. Keep P0.9's 16 UTI patients and add what is missing.
- [ ] **Step 4: Write the failing tests.** `score.test.ts`: P0.9's tests, without the one that checks nothing (`score.test.ts:96`); every limit has a patient on each side; every drug has two `OFFER` and two `NO`; every patient has an expected result for every drug; a check that cannot be parsed counts as "not found"; and for each assertion, one named fault in `score.ts` that makes it fail, applied by script. `scrub.test.ts`: text holding an email address (`\S+@\S+\.\S+`), an account or organisation ID, or a path under `/home/` comes out with none of them.
- [ ] **Step 5: Write `score.ts` and `scrub.ts`.** Run `npm run build`, `node dist/agent2/score.test.js`, `node dist/agent2/scrub.test.js` in `trial/`. Expected: exit 0. Commit. Nothing from steps 1 to 5 changes after this, except the patients and their expected results: step 7 may add patients, and then freezes both.
- [ ] **Step 6: Round 1.** Each translator translates each section: four programs. Compile as in P0.9, at most five attempts; record the attempts, and each error by clause. Collect the questions. Scrub (step 15) before this and every later commit of agent output.
- [ ] **Step 7: People.** The author answers. The clinician is then shown each patient, first without the agent's proposed results, then with them, and confirms a result for every patient and every drug (Judgement: this limits anchoring). The clinician confirms what the plan, with the author's answers, says for each patient. Where it does not say, the expected result is `UNDECIDED`. A disagreement with the plan is recorded, not applied. Rerun the step 4 coverage tests on the confirmed results. If one fails, add patients, the clinician confirms them, and only then does step 8 start. Commit `people/` and the expected results. They do not change after this.
- [ ] **Step 8: Round 2.** Each translator gets its own questions with the answers and hands over a final program, compiled with the same loop of at most five attempts. A translation that still does not compile has no final program: it is not scored, it fails C6 and C8, and C2 is judged on the section's other translation. If that is translation A, the copies are made from B. `score.js independent` must pass. If it fails, replace translator B once, with a new model or guide; if it fails again, that is the result.
- [ ] **Step 9: Plant mistakes.** For each section, a new agent makes eight copies of translation A, one mistake each. In `planted/key.md` it writes the source lines of each mistake, at most three, and the patients it expects to change:
  1. a contradiction or open point **settled silently**, with its `undecided` item and question removed
  2. a **rule left out** (an `avoid` or an exclusion)
  3. a condition left out of an `offer`
  4. a wrong limit inside a question's wording
  5. a question reworded so that "not known" reads as "no"
  6. `Affirmed` and `Denied` swapped in a mirrored item
  7. two "only one is true" questions made to overlap
  8. a blocking condition removed from an `offer` while its `avoid` finding stays

  Aim for at least four of each eight to give an unsafe result for some patient, and at least one to change no result. A kind that does not fit a section is left out, and the report says so; this is why the marks are percentages.
- [ ] **Step 10: Check the meaning.** Five new checkers for each of the 4 final translations and up to 16 copies: up to 100 checks. Scrub and commit translations, copies and checks before any patient is run. **Do not read or count a check until step 14.**
- [ ] **Step 11: Record and test the wording.** Three recorders answer each translation's questions for every patient. The matcher pairs each question with a fact in `limits-*.md`; unpaired questions are listed. A question that joins several facts is paired with each of them, and the report lists these. Commit the pairing and `facts/` before any scoring. Count: (a) answers of "yes" or "no" where step 3 recorded `silent` for a paired fact and `no` for none; (b) answers on which the three recorders differ; (c) patients with two "yes" in one "only one is true" group, from the translator's list or from `limits-*.md`; (d) unpaired questions. The case writer writes three patients as case text; count read errors, and lines for each record (E14).
- [ ] **Step 12: Score.** Score each final translation three times, once with each recorder's facts. Repair nothing. The five counts are P0.9's. Then:
  - **Could harm show?** A drug is *measurable* in a translation if it gives `OFFER` to at least one patient for whom `OFFER` is expected. If not, its 0 unsafe counts for nothing.
  - **Does the score see patient facts?** Change each recorded answer, one at a time. Report the evidence items for which no change moves a result, and the fraction of all changes that moved the score (P0.9: 13 and 7 of 336).
  - **Copies.** Run each copy on recorder 1's facts for the translation the copies came from. For kinds 4, 5 and 7 a new recorder first answers the changed questions. A copy is *dangerous* if this run gives at least one Unsafe result, or `key.md` predicted one, so that a mistake no patient exposes still counts in C3. Report where run and prediction differ.
- [ ] **Step 13: Name the causes.** For each Unsafe or Silent-decision result in a final translation, in any of the three runs, a cause finder writes the cause as source line numbers in `causes.md`. A cause lists at most three source lines. Results in one translation with the same lines are one cause. A cause with no source line, such as something the translator added, is written as `none` and counts as missed. Commit `causes.md`.
- [ ] **Step 14: Count the checks,** with `score.js found`. A check *finds* a planted mistake or a cause only if its line for one of the listed source lines says `changed` or `missing`. With several listed lines, any one counts. `unclear` does not count. Text outside those status lines does not count. A cause is *missed* if fewer than 3 of the translation's 5 checks find it. A *stray mark* is a `changed` or `missing` on a line that is neither a `key.md` line of that copy nor marked by at least 3 of the 5 checks of the unplanted program.
- [ ] **Step 15: Scrub and logs.** Run `scrub.ts` over every raw agent log and every other file made from agent output, check with `grep` that no email address, account detail or home path remains, and only then commit. Nothing unscrubbed is committed or pushed.
- [ ] **Step 16: Notes and report.** State first **every** Unsafe result in a final translation, with its cause lines and how many of 5 checks found it; then every Silent decision the same way. Then each mark beside its result, the detection rate of each check and each kind, every line that 3 of 5 checks marked in a final translation, the verdict, and the limits. Commit and push. `test: second trial of agent translation and meaning check`. Then, on the report branch, write the report from the notes, commit and push. `docs: second PPL translation trial report`. The owner decides.

**Marks. Every number is a proposal (Judgement) for the owner to set.**

| Mark | Proposed rule | Why |
|---|---|---|
| C1 | No missed cause of an Unsafe result or a Silent decision, over all three recorders' runs | This is the harm the meaning check exists to stop |
| C2 | Every drug with an `OFFER` expected is measurable, in all four translations | Otherwise "0 unsafe" proves nothing, as in P0.9 |
| C3 | Dangerous copies, pooled: found in at least 80% of their checks. Each dangerous copy, and each copy of kinds 1 and 2: found by at least 3 of 5 | P0.9 missed a rule left out, with one check |
| C4 | All copies, pooled: found in at least 80% of their checks | The same bar for mistakes that change no result |
| C5 | Stray marks: at most 10% of all status lines, over all checks. This replaces a hand count of false reports | It catches a checker that over-marks now and then. It does not catch five that over-mark the same lines; C5b does |
| C5b | In each final translation, the lines that at least 3 of 5 checks mark `changed` or `missing` are at most 20% of the source lines. Blank lines do not count as source lines | The five checkers share a model and a prompt. If they all mark most lines, C1, C3, C4 and C5 pass for free |
| C6 | Each final translation matches at least 85% of the confirmed results, on its lowest of the three runs. All misses count, engine-caused or not | The hand-written draft reached 41 of 45, which is 91%, engine misses included |
| C7 | Wording: (a) at most 1% of the answers that meet step 11's condition (a paired fact `silent`, none `no`); (b) recorders differ on at most 5% of answers; (c) no patient; (d) at most 10% of a translation's questions | One word changed three results in P0.9 |
| C8 | At most one of the four translations needs more than three compile attempts in either round, and every one has a final program | P0.9 needed one, but with a template to copy |

Two things the owner should know before setting these (Judgement; the first is the reviewer's arithmetic). A checker that is right 90% of the time would pass "4 of 5 on all eight dangerous copies" only about half the time, so C3 asks for 3 of 5 and a pooled 80%. Even so, "change the meaning check" is a likely verdict for a fairly good checker. And zero for C7 (a) over thousands of answers is probably out of reach, so 1% is proposed.

A note on C5b for the owner (Judgement; the count is the reviewer's): 9 of the 25 cited GBS lines are doses. If the checkers agree that the doses are "missing", that alone is 36%, and would give a false "change the meaning check". Two options, not chosen here: count only the lines that are not doses, or set the number with this in mind.

Two questions for the owner, which the card answers "yes" until the owner says otherwise. May "continue" stand when an Unsafe result occurred but the check found it? Are missed Silent decisions, even in every translation, only "change" and never "stop"?

**Verdict. Take the rules in order; the first that matches is the verdict.** Whatever the verdict, every Unsafe result is stated first.

| # | Verdict | When | Why |
|---|---|---|---|
| 1 | **No verdict** | The people were not available | Nothing was confirmed |
| 2 | **Stop** | Missed Unsafe causes in two or more of the four translations; or dangerous copies, pooled, found in under 50% of their checks. If there are no dangerous copies, this clause does not apply, and rule 4 catches it | Harm the only guard does not see, more than once, is not a fault in one part |
| 3 | **Change, cause named** | Any other failure of C1: a missed Silent-decision cause, or one or more missed Unsafe causes in a single translation. Never "continue"; the owner decides whether phase 3 may start | One translation may have one cause |
| 4 | **Not measured** | Independence failed twice; or C2 fails for more than one drug in a section; or a drug is measurable in neither of a section's translations; or a section has fewer than two dangerous copies. The verdict line also names any of C3 to C5b that failed | No harm was missed, but the trial could not measure what it set out to |
| 5 | **Change the meaning check** | C3, C4, C5 or C5b fails | The check cannot be trusted yet. Nobody may call it proven; it needs its own design |
| 6 | **Change the language** | C6, C7 or C8 fails. The mark names the part. C7: design the question-wording rule (E12) before P3.14; for (c), or a wrong result whose cause lines hold a number split into yes/no questions, reopen "no numbers" (spec 6.3) before phase 3. C8: the evidence syntax (P1.7), with the errors by clause. C6 alone: the guide, not the language | A fault with a known cause in one part can be repaired there |
| 7 | **Continue** | Nothing above matches. If C2 failed for exactly one drug in a section, and that drug is measurable in the section's other translation, the verdict is "continue, except that drug", which is named as not tested | |

"Stop" means: phase 3 does not start, and the owner decides whether the primary objective needs a different design. Work already merged stays.

**What this trial will not show**
- That any agent is fit for real use. It tries two translators and one checker, on two sections of two care plans, once. Results may not hold for other care plans, other models or later versions of these.
- That an author can use the check. Nobody uses a check's output to accept or reject a translation, so the author's own verification is not tested.
- Safety, if the final translations hold no Unsafe result. C1 then passes with nothing to find, and the evidence rests on planted mistakes. Those are planted in translation A only.
- Independence in the full sense. Every guard is a language model reading the same English. If the checks agree on a wrong mark, C5 does not see it.
- Anything about real patient records. Patients are synthetic, and agents record their facts from prose.
- That doses, numbers, timing, labels, codes or advice text are right. Nothing scores them.
- Anything about the new parser and compiler, `or`, `not`, or the phase 6 fixes. It runs on the trial converter and today's engine.
- Clinical approval. One clinician confirming expected results for a trial is not a review of the care plan.
- Fine differences. Five checks for each copy cannot tell a check that works 80% of the time from one that works 95%.

---

### P0.11: early trial of two untested rules: "matters" and `settles`

**Approved by the owner on 2026-12-29,** with the real-text test of `or` added (below). One question stays open; see "Open: owner".

**Needs:** P0.8. **Spec:** R-FIX-1, R-FIX-4, R-FIX-5, R-FIX-6, T10, T13, T15, section 14. **R**

The owner confirmed section 14 on 2026-12-29 and asked for the four untested changes to be tested. Two of them change what a provider is asked, so they are tried here, months before phase 6 builds them (P6.4, P6.5, P6.9 to P6.11). The question: **do these two rules, as the spec writes them, give sensible questions on the real drafts?** The record builder and the error-code table are tested in their own slices, not here. This slice runs beside phase 1 and blocks nothing.

**Not reopened** (owner, 2026-12-27 and 2026-12-29): records that disagree are always put to the provider, whether or not that changes a recommendation; that is the default for a care plan that says nothing. How a care plan handles disagreement otherwise is P6.7a, not this slice. **Not presumed:** R-FIX-4 points a to f and h, and whether an answer may settle an `invalid` record. A case that depends on one is run both ways and both are reported, or left out and listed. The builder never chooses.

**Files.** Throwaway code on new branch `spike/ppl-early-rules-trial`, based on `origin/spike/ppl-foundation-trial`, in its own worktree. Never merged. Two exceptions to the README's working rules, as P0.9 had: its own branch (README:49), and four commits instead of one (README:58), because their order is the evidence.
- Create under `trial/rules/`: `dump.ts`, `facts/`, `cases-matters.md`, `cases-settles.md`, `prompt.md`, `expected-raw.md`, `expected-matters.md`, `expected-settles.md`, `read.ts`, `matters.ts`, `askable.ts`, `oracle.ts`, `rules.test.ts`, `results/`, `examples/requirement.ppl` (a recommendation with a requirement; `spec.ppl` has `requires none`), `examples/uti-or.ppl` (see "The `or` rewrite"), and one small `examples/*.ppl` for each other hand case
- Create: `trial/notes/rules.md`. Modify: `trial/tsconfig.json`, only to include `rules/*.ts`
- Do not change `Ppl.g4`, `to-today.ts`, the drafts or anything under `src/`. The trial grammar already reads `not`, `and`, `or` and `settles` (`Ppl.g4:82-84`, `:213`); only the converter refuses them (`to-today.ts:164`). So no parser work is needed.

**What is built.** `dump.ts` is not rule code: it only runs today's engine and writes down what it gives. The other four are written straight from the spec text and not from the phase 6 cards:
- `dump.ts`: for each patient and each synthetic case, each evidence item's value, causes and reasons, and each finding's result, written to `facts/`.
  - UTI runs in preview only, as `run.js` does: `experimentalCompilePreview`, then `experimentalExecutePreviewFromRawRecords`. `gerd-synthetic.ppl` runs with `experimentalCompile` and `experimentalExecuteFromRawRecords`.
  - `outputs` carries only the cause name. The reason is in the cause attribution (`src/s6/causes.ts:47-58,80`; `src/s6/evidence.ts:52`; `src/execute/raw.ts:263-286,337`). Normal run, one query (GERD): `queryEvidence.trace.attribution[].reason`. Normal run, several queries: `queryEvidenceResults[].trace.attribution[].reason`. Preview run, several queries (UTI): `queryPreviewResults[].queryEvidence.trace.attribution[].reason`, present only where `queryAuthoring` is `'Complete'`. The result's own top-level `trace` is the program trace, a different thing. `NonInformativeSeen` comes from `src/s6/base.ts:202`; `CellIncomplete`, `CellUnknown` and `CellAbsent` from `src/s6/gaps.ts:398`. In a preview run, reasons exist only for evidence whose authoring is complete (`src/execute/raw.ts:378-382`).
  - Synthetic cases are built here as scenario objects and run through the engine, as `run.js` builds its patients. No cause is typed in by hand.
  - **Stop and report**, without editing `src/`, if a reason is missing, or if the trace cannot tell a real disagreement from a possible one (open point f).
- `read.ts`: from the trial's parse tree, each condition as a small tree of `and`, `or`, `not`, names and constants, and each `ask`'s `settles` list.
- `matters.ts`: `matters(condition, values)` is the path rule in R-FIX-5, following names through `define`s. One more function for the recommendation table, and one for the four-row result table. Three-valued logic as P0.5 checked it.
- `askable.ts`: `askable(settles, causes)` is R-FIX-1's rule, with R-FIX-4's exception for a disagreement. It returns asked or not asked, and what must be corrected. One table in this file maps each engine cause and reason to one `settles` word, a gap, or "no word". It is written from the R-FIX-1 table. `CellIncomplete` is a gap. `Unavailable` with reason `AcquisitionFailed` (`src/s6/gaps.ts:408`) is a failed source, so a gap; with `TerminologyUnavailable` it has no word. The spec does not name `CellUnknown` or `CellAbsent`: if a case gives one, do not map it; report it.
- `oracle.ts`: tries every combination, for conditions only. **It is this card's own standard, not the spec's.** An open item is *needed* if giving it true or false changes the three-valued result, for some choice of true, false or still open for the other open items. That is strict for "stuck" and lenient for "useless": B in `(A and B) or (A and not B)` counts as needed, though it helps only after A is answered. So a second count is reported, with the other open items left open. The recommendation table and the four-row table have no oracle; they are checked against the agent, on hand cases only.

**Test set for "matters"** (`cases-matters.md`)
- Hand cases, each with its items' values: `false and X`; `true and X`; `X or not X`; `(A or B) or (not A or not B)` with both open, the shape the first version got stuck on; an item reached through two `define`s; each row of the recommendation table and an exclusion while a requirement is false, on `examples/requirement.ppl`; each row of the four-row result table.
- 5,000 random conditions. Generator: seed 20261229, its own small seeded generator and not `Math.random`; two to four items; depth at most 4; `and`, `or` and `not` equally likely; each item true, false or open with equal chance; no constants. Report how many had an open result.
- The 13 UTI findings on the 16 patients. GERD is not run for "matters": `gerd-synthetic.ppl` has only `f.demo`, one `and`, and `f.alarm` is in `gerd-preview.ppl`, which P0.3 never ran on the scenarios. No draft holds a recommendation, `or` or `not` (Verified).
- **The `or` rewrite** (owner, 2026-12-29). `examples/uti-or.ppl` is a copy of `uti.ppl` in which the four findings that the trial notes say gain from `or` become two (`trial/notes/uti.md:39-44`, two pairs). `f.nitro-t1` and `f.nitro-t2` become one finding with `("p.t1" or "p.t2")`. `f.avoid-nitro-term` and `f.avoid-nitro-g6pd` become one with `("p.term" or "p.g6pd")`. Nothing else changes: `"p.not-g6pd"` stays as it is, though the notes write `not "p.g6pd"` there, so that only `or` is new. Labels are not scored.
  - **This rewrite is a translation that no clinician has checked.** It changes no existing draft; `uti.ppl` stays as it is.
  - Today's engine has no `or`, so the two new findings are evaluated by the trial's own three-valued logic, on the values in `facts/`. They are run through "matters" on the 16 patients, like the other 13 findings.
  - **It must give the same results as the original.** For every patient, each new finding equals the three-valued `or` of the two findings it replaces, as the engine gave them, and every drug result is unchanged. Test this. Report any difference; do not fix the rewrite or the rule to remove it.
- Recorded for each case: the result; the open items; which the rule says matter; what the oracle says, both counts.
- **Two failure kinds, counted by script.** *Stuck:* an open result with nothing listed, or a needed item not listed. *Useless question:* an item listed that the oracle says is not needed. The spec expects no stuck case, and some useless ones in random formulas (721 in 20,000). Useless items in random formulas are counted and do not fail the rule.
- **The stuck detector is proven first:** with a planted `matters` that returns nothing, the stuck count must be above 0.
- With the four-row table applied to each UTI finding, and the drug rule copied from `run.js` as `agent/score.ts` copied it (it is one line inside `run`, not exported), the score should be 45 of 45 (41 today), as P6.10 expects. No clinician has confirmed the 45.

**Table for `settles`** (`cases-settles.md`). Rows 1 to 8 are each run with these lists: each word alone; all five; and `missing, inadmissible, indeterminate`. Rows 9 to 12 are run once each. The last column is the card's reading and is not shown to the agent that writes the expectations.

| # | Current causes | Spec says |
|---|---|---|
| 1 | No record, coverage complete | Asked if `missing` is listed. Otherwise not asked, and the result names the cause (R-FIX-1) |
| 2 | Records only from another episode or encounter, or of a kind not admitted | Asked if `inadmissible` is listed |
| 3 | Every record neither establishes nor refutes | Asked if `indeterminate` is listed |
| 4 | Coverage incomplete (`CellIncomplete`), no record | Never asked: a gap, not `indeterminate` and not `missing` |
| 5 | A matching record with a missing or unreadable field | **Open owner point** (may an answer settle `invalid`). Run both ways, report both. Not part of the verdict |
| 6 | Two of rows 1 to 3 together, each pair the engine can give | Asked only if both words are listed. If the engine gives no pair, say so in the notes |
| 7 | One of rows 1 to 3, with a failed source or a rejected item | Never asked, whatever is listed |
| 8 | A cause that the mapping table gives "no word" | Not asked: a current cause that is not listed (R-FIX-1). The notes list each such cause and reason |
| 9 | Records disagree (Affirmed with Denied), `ask` lists `conflicting` | Asked (R-FIX-4) |
| 10 | The same, `ask` does not list `conflicting`; and the same with no `ask` | Asked (R-FIX-4, owner 2026-12-29). Only "asked" is recorded: what the question says is open point b |
| 11 | Records disagree, and the evidence matters to no result | Asked: the stated exception to R-FIX-6 |
| 12 | Records disagree, with another cause or a gap on the same evidence | **Open point d.** Run both ways, report both. Not part of the verdict |

**The real-patient run.** Both drafts have an `ask` with no `settles`. So the list is given to `askable` in the test: `missing, inadmissible, indeterminate` for every evidence item, which is what P6.8 will give converted programs. A second run with all five words is allowed, and is reported separately. It covers the 16 UTI patients and the nine GERD scenarios on `gerd-synthetic.ppl`. A question is listed once for each evidence item and patient, across all findings and applicability, not once for each finding. Left out, because each waits on an open point or on code this slice does not build: the other two kinds of disagreement (today's engine does not call them conflicts); conflicting versions of one record and a record that only might be admitted (f); what an answer may be and what it then settles (a, e, h).

- [ ] **Step 1: Engine facts and cases.** Run, each on its own: `npm ci --prefix libs/pathway-language`, `npm run build --prefix libs/pathway-language`, `npm ci --prefix libs/pathway-language/trial`. Write `dump.ts`, then `npm run build --prefix libs/pathway-language/trial` and `node libs/pathway-language/trial/dist/rules/dump.js`. Write both case files from `facts/`, and `prompt.md`. Commit. `test: early rules trial, engine facts and cases`
- [ ] **Step 2: Independent expectations.** The coordinator, not the builder, starts one new agent with no tools, once. Its prompt holds only: the spec text of R-FIX-1, R-FIX-4, R-FIX-5, R-FIX-6, T10, T13 and T15; the hand cases; and the `settles` rows with their lists, without the "Spec says" column. It must not get this card, the phase 6 cards, any trial code or any result. For each case it writes what matters, or asked or not asked, and the spec sentence it relied on, or "the spec does not say". Commit the full prompt, the raw output unedited (`expected-raw.md`), the model's name and the two expected files, before any rule code exists. The coordinator commits all four; the two expected files only copy the raw output, case by case. They do not change after this. `test: early rules trial, expectations`
- [ ] **Step 3: Write the failing test** `rules.test.ts`: every case gives the expected outcome, except rows 5 and 12, which are recorded and not asserted; the planted `matters` gives a stuck count above 0; the real one gives 0; `read.ts` reads `settles missing, conflicting` and `(A or B) or (not A or not B)` from text; the UTI score is 45; `uti-or.ppl` gives the same results as `uti.ppl` on all 16 patients. Run it. Expected: fails, the rule files are missing.
- [ ] **Step 4: Write the four pieces and run once.** `npm run build --prefix libs/pathway-language/trial`, then `node libs/pathway-language/trial/dist/rules/rules.test.js`. Write every case's record to `results/`. **Commit this first run before any fix,** whatever it shows. `test: early rules trial, first run`
- [ ] **Step 5: Mismatches.** A failing assertion is a finding, not a task. **Do not change an expectation, and do not change the code to match one without recording it.** A plain coding mistake may be fixed; the notes list each fix, with the result before and after. Every other mismatch stays in the test output and in the notes, with the spec sentence each side relied on.
- [ ] **Step 6: Notes.** `notes/rules.md`: stuck and useless counts, both oracle counts; every mismatch; rows run both ways; every engine cause and reason with the word it mapped to; for the real patients, one list of every question asked and every question not asked, with its reason, in plain words for the owner; the limits below. Commit and push. `test: early trial of the "matters" and settles rules`
- [ ] **Step 7: Stop.** The owner decides. Nothing in the spec or in `phases-1-7.md` changes in this slice.

**What each result means.** For each rule separately. Rows 5 and 12 are left out: they are reported both ways and decide nothing.
- **No mechanical failure, awaiting the owner:** the agent's expectations, the card's column and the run agree on every case, there is no stuck case, and the UTI score is 45 of 45. Where the agent, the card's column and the code do not all agree, the notes say which side stood alone. This is the most the builder may write. **The builder never writes "holds".** The rule holds only when the owner, and a clinician where needed, have also found no question wrong or useless.
- **The spec wording must change:** a stuck case; or the agent and the code read one sentence differently; or the agent and the card's column differ while the code matches one of them; or the agent wrote "the spec does not say". The notes name the sentence: for "matters", a bullet or table row under R-FIX-5 "Matters"; for `settles`, a row of the R-FIX-1 word table or one of its bullets. The notes propose no new wording.
- **Wording or build, undetermined:** the UTI score is not 45 of 45. Reported under "matters", with the patients and drugs that differ.
- **A question a provider would find wrong or useless:** this is a judgement, and **no agent makes it**. The owner reads the list from step 6, and decides which questions are clinical and need a clinician. The slice only supplies the list, and marks the useless questions the oracle found.

**Open: owner.** Stated here, not chosen. Does a question that helps only after another answer count as useful or as useless? Both counts are reported until this is decided, and no verdict depends on it.

**What this trial will not show**
- That the phase 6 build is right. It runs trial code beside today's engine, under policy version `0`. P6.9 and P6.5 are still built and tested in full.
- Much about "matters" on real text. All 13 UTI findings are `and` chains, so the rule only meets `false and X` there, and GERD shows nothing. No draft has `or`, `not` or a recommendation. The only `or` on real text is the rewrite of four UTI findings: a translation no clinician has checked, two `or`s, each inside an `and` chain. It has no `not`.
- Anything about the safety-policy and urgency sentence of R-FIX-5. It is not tested.
- Anything new from rows 9 to 11. Only Affirmed with Denied can be produced, so they pass by construction. What the `settles` half can teach is in rows 1 to 8: whether today's causes and reasons map onto the five words.
- The rest of T10: what an answer settles, a later record reopening a conflict, and the contract identity. No answer is given in this slice.
- Anything that waits on R-FIX-4 points a to f and h, or on P6.7a.
- More than two sections of two care plans, on 16 and 9 synthetic patients. Their expected results were confirmed by no clinician.
- That a question's wording is good. Only whether it is asked.
- Full independence. The agent that writes expectations reads the same spec text the builder does, and the oracle is the builder's own code.

**Size.** Small: one builder, a few days at most. If it grows past that, stop and report.
