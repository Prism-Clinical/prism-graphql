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
