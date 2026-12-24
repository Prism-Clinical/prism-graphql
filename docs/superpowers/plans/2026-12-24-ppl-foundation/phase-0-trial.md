# Phase 0: trial

Throwaway code on branch `spike/ppl-foundation-trial`, never merged. It answers one question: **does the approved design fit two real drafts?**

Everything lives in `libs/pathway-language/trial/`; paths below are relative to `libs/pathway-language`. Do not edit any file under `src/`. Tests here are small scripts using `node:assert`; a script that exits 0 passes. Keep the code short, because phases 1 and 2 rebuild it properly.

If something does not fit, **write it down, do not work around it**. Those notes are the point of the trial.

Every slice ends with one commit and a push. If any of P0.2 to P0.6 run at the same time, each uses its own worktree and branch (`spike/ppl-foundation-trial-p0-3`, and so on), and the coordinator merges them.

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

### P0.8: trial report and owner decision

**Needs:** P0.3 to P0.7. P0.7 is on its own branch, `docs/ppl-foundation-effect`. **R**

**Files**
- Create, on new branch `docs/ppl-foundation-trial-report` based on `origin/docs/ppl-gap-analysis`: `docs/superpowers/records/pathway-language/foundation/trial-report.md`

- [ ] **Step 1: Rerun every trial test** from a clean install, and record the output.
- [ ] **Step 2: Write the report,** at most two pages:
  - Did GERD and UTI give the same results? Give counts from the test output.
  - Did the hard records keep today's identity rules?
  - How many grammar rules came from CQL, and how many are new? Count them from `Ppl.g4`.
  - What did not fit? Propose a spec change for each.
  - Which cards in `phases-1-7.md` must change?
  - Recommendation: continue, continue with changes, or stop.
- [ ] **Step 3: Commit, push and stop.** The owner decides. `docs: PPL text trial report`
