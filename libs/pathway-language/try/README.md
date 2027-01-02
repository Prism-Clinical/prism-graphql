# Try PPL

**Experimental and nonclinical.** These files are a fictional schematic program and fictional records. Running them evaluates nothing about a real patient, and a result is never a clinical recommendation.

`try:ppl` is a small developer command. It compiles an editable PPL program, evaluates it against an editable scenario, and prints the result. It adds no language behaviour of its own.

**Provider-assessment loop.** To issue a synthetic request, answer it and see the before/after evaluation, see [assess/README.md](assess/README.md) (`try:ppl request` and `try:ppl respond`).

## Setup

You need Node and npm. The five commands under "Run it" were verified on Node 20.20.0, 22.24.0 and 24.24.0 on 2026-12-14 (after `npm ci`); CI tests Node 22 and 24, and Node 24 is recommended. (This line previously said "Node 18 or later; tested on Node 20.20.0". Node 18 has not been verified.) Run every command from the package directory:

```bash
cd libs/pathway-language     # from the prism-graphql checkout
npm install                  # once
```

That's all. Each run of `npm run try:ppl` rebuilds the package (about 2 seconds) and then runs it, so the output never comes from a stale build.

## Run it

```bash
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/established.pplcase
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/refuted.pplcase
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/missing.pplcase
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/conflicting.pplcase --full
npm run -s try:ppl -- --program try/programs/schematic-preview.ppl --scenario try/scenarios/preview-refuted.pplcase --preview
```

`-s` hides npm's own banner. File paths are relative to `libs/pathway-language`.

The program and the patient are text (cards P3.17 and P5.8): `schematic.ppl` is the program, and each `scenarios/*.pplcase` file is one patient, a case, with the results the case expects.

- A case names the program it is written for on its `program` line. A case of another program is not run. So `preview-refuted.pplcase` is the refuted patient written for the preview program.
- A file with more than one case needs `--case "name"`.
- After the results, the command says how many of the case's `expect` lines the program gave, and shows each one that differs with its line. This does not change the exit code. A case with no `expect` line is run and nothing is compared.
- `--full` also prints the chain behind each result, the dates of each record and the program trace.
- An error in either file is printed as `file:line:column CODE message`, with the source line under it. Files are read as UTF-8, and a file that is not UTF-8 is an input error.
- Above the results, the command prints what blocks publication of the program (card P6.16): `Publication: blocked by N item(s)` with each error, undecided item and unchecked citation, or a line saying the list is empty. An empty list is not an approval. It is not printed with `--json`.
- `--documents <folder>` checks the program's citations against the files directly in that folder, each under its file name (card P6.15). A citation that fails refuses the program (exit 1). Warnings are printed above the results and the program still runs. Without it no citation is checked, and each is named on the publication list as not checked.

```bash
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/refuted.pplcase --documents try/programs
```

Every diagnostic code is listed in the [library README](../README.md#diagnostic-codes).

A `.json` scenario or program is not read, and `try/` holds none (card P5.10).

| Option | Effect |
|---|---|
| `--preview` | Compiles for preview, so authoring holes become markers and publication stays blocked. Without it, normal compilation refuses any program that has a hole. The command never switches modes by itself. |
| `--json` | Prints the compile outcome and the engine's result unchanged, structured record references included, instead of the readable summary. |

## The files to edit

| File | What it is |
|---|---|
| `programs/schematic.ppl` | A complete program: one evidence rule `q.demo`, which reads fictional `DemoAssessment` records, a definition `p.demo`, and the Finding `f.demo`. |
| `programs/schematic-preview.ppl` | The same program plus a second evidence rule `q.alt`, whose `established when` is the undecided item `H-ALT-EST`. `f.demo` reads only `q.demo`; `f.both` reads both. This is the PPL-08a program. |
| `scenarios/*.pplcase` | One patient context and its records, as a case. Each scenario copies the input of a conformance fixture (EA-001, EA-002, EA-005 and EA-007). |

In the program file, `established when` and `refuted when` are the rules that make a record count for or against the Finding. `admit` decides which records may be used at all: the same episode, the same encounter and an allowed kind.

**A case.** A case states, in this order: the program it is written for, the subject with the episode and the encounter (each known, or `unknown because` with its causes), the snapshot, the records, the retractions, the coverage, failure and rejected statements, and the results it expects. Write `none` where there are none, as the shipped cases do. Nothing is defaulted.

## Expected outcomes

| Command | `f.demo` | Why |
|---|---|---|
| `schematic` + `established` | **True**: the Finding is established | One current Affirmed record (`s1/r1@1`), admissible, with complete coverage |
| `schematic` + `refuted` | **False**: the Finding is refuted | One current Denied record (`s1/r2@1`). False means only that this Finding is refuted; it does not mean the patient is fine |
| `schematic` + `missing` | **Unknown(Missing)** | No record. Complete coverage still does not make absence a negative |
| `schematic` + `conflicting` | **Unknown(Conflicting)** | Affirmed in `s1` and Denied in `s2`, both admissible. The candidate records are listed |
| `schematic-preview` + `preview-refuted`, `--preview` | `f.demo` **False**; `f.both` **Marker[H-ALT-EST]** | The program has an unfinished rule, but `f.demo` doesn't depend on it |
| `schematic-preview` + `preview-refuted`, no `--preview` | Not run | Compilation is refused with `UNDECIDED_ITEM`, and nothing is executed |

What the four status words mean:

- **True**: the Finding is established by this scenario.
- **False**: the Finding is refuted by this scenario.
- **Unknown(causes)**: the available evidence does not resolve it. The causes are patient-evidence causes, such as `Missing` or `Conflicting`.
- **Marker[hole]**: the rule it depends on is unfinished. This is an authoring state, not patient uncertainty.

## Sample output

```text
PPL trial runner (experimental, nonclinical: not for patient care)
Program:  try/programs/schematic.ppl  (package schematic.demo-finding)
Scenario: try/scenarios/conflicting.pplcase  (case "conflicting")
Mode:     normal
Compile:  Compiled, 0 diagnostics
Authoring: complete (no holes)
Snapshot: snap-1

Findings
  f.demo  Unknown(Conflicting): the available evidence does not resolve it
    label: "Schematic finding: demonstration item affirmed (nonclinical)"
    candidates: s1/r1@1, s2/r2@1

Queries
  q.demo  Unresolved(Conflicting)  candidates: s1/r1@1, s2/r2@1
    causes, as attributed by S6:
      Conflicting from S6: AssertionConflict  [query]

Records, for each evidence item (every record sent is listed once)
  q.demo
    contributed to unknown: s1/r1@1, s2/r2@1
```

The last section says what happened to every record that was sent (card P6.2). Under each evidence item a record is on one line: `used`, `contributed to unknown`, or `set aside` with the reason. A record sent more than once says how many times. A record that could not be identified is named by its place in the input, and it is never read as a "no". Every withdrawal that was sent is listed with what it did, so a refused one is seen (card P6.2a). For an evidence item with an undecided part, a record that no stage set aside is `not judged`. Rejected items are printed from the result, and one stated for another snapshot says so. When the case states rejected items (what the source sent and no record could be made of), a section `Rejected items` follows and lists each with its reason, whether or not an evidence item needed it.

For a program under policy version '1' the default output also has the section `Questions for the provider who runs the care plan` (card P6.5). Every disagreement gives one question there: the care plan's own when its `ask` lists `conflicting` in `settles`, and otherwise the default, "The records disagree about: <evidence name>" with the answers Yes, No and Cannot tell. When the records only may disagree, the text says "may disagree". The records are listed earliest first and none is said to be right. A record that only might count is marked with the reason. Under the question, or in its place, the section says what no answer can settle and so must be corrected: the causes `settles` does not list, and the gaps. Answering is not built yet.

A program whose evidence is written with `policy 'explicit-assertion' version '1'` treats records of more than one class as a disagreement (card P6.3): the item is `Unresolved(Conflicting)`, and under the cause the command prints the kind (`established-refuted`, `established-indeterminate` or `refuted-indeterminate`) and every record with its class and date, earliest first. A record with no full date is listed last. No record is said to be right. Under version `'0'` nothing changes.

With `--full` three more sections follow.

- `Chains` gives, for each finding and recommendation, the route and steps that recommend it (each step with the author's rationale and citations), then its rules, its evidence, the records of that evidence, and every citation on the way.
- `Record dates` gives each record's own date, or `no date`. When the source entered the record and when Prism stored it are shown after it under their own names, and they never stand in for the record's own date.
- `Program trace` comes last. Each line gives an output, the place in the program file that produced it (`file:line:column`), its result, and the engine's explanation. Then the command says how many of the case's expected results the program gave.

## Exercises

Copy a file before editing it, or reset it afterwards with `git checkout -- try/`.

1. **Change an assertion.** In `scenarios/established.pplcase`, change `assertion: 'Affirmed'` to `'Denied'` and rerun. `f.demo` becomes **False**, supported by `s1/r1@1`. The command also shows that the case's `expect` lines now differ; that is the comparison working, and the exit code stays 0.
2. **Change the authored criterion.** In `programs/schematic.ppl`, swap the two values, so that the lines read `established when assertion = 'Denied'` and `refuted when assertion = 'Affirmed'`. Rerun with `established`: `f.demo` is **False**.
   - Now make `refuted when` the same as `established when`. The compiler refuses the program with `EXCLUSIVE_BRANCH_OVERLAP`, because the two criteria must be disjoint, and nothing runs.
   - A variant: on the `admit` line, leave only `kind 'PatientReport'`. The ClinicianDocumented record is then not admissible, and `f.demo` is **Unknown(Inadmissible)**.
3. **Remove evidence.** Delete the `record` line in `scenarios/established.pplcase`. `f.demo` becomes **Unknown(Missing)**, never False.
4. **Preview an undecided item.** In `programs/schematic.ppl`, add these two lines above `applicability`, and change the criterion to `refuted when undecided "H-REFUTES"`:
   ```
   undecided "H-REFUTES": Boolean
     explains 'refutes not decided yet'
   ```
   - Without `--preview`, compilation is refused with `UNDECIDED_ITEM`.
   - With `--preview`, `f.demo` is **Marker[H-REFUTES]**. The query section shows what still runs: stages S1–S5, and for each record `establishes True, refutes Marker[H-REFUTES]`. No S6 runs and no `Evidence<Boolean>` is produced.
   - Compare with `schematic-preview.ppl`, where the undecided item is in a different evidence rule and `f.demo` stays determinate.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Evaluated. This includes Unknown evidence and a preview with markers |
| 1 | The compiler refused the program. Diagnostics are printed with their place in the file, and nothing runs |
| 2 | Usage or file error, a scenario that is no `.pplcase` file, a case file with an error, or a case written for another program |
| 3 | The engine rejected the runtime input. The one case known to reach it states when the episode started (`episode 'E1' started @2026-05-01`), which no stage reads yet |
| 70 | Unexpected internal error, an engine or runner defect. The stack trace is printed. This is never reported as patient uncertainty |

## What it shows, and what it cannot explain yet

**Shown:**
- the compile outcome and its diagnostics;
- authoring holes and the publication state;
- each Finding's status with its supporting or candidate records;
- its label, heading and cites;
- each query's evidence, and for unresolved evidence, the causes as S6 attributed them;
- for a holed query, the stages that ran and each record's criterion values;
- the program trace, with source pointers.

**Not shown, because the engine doesn't return it:**
- **Per-record criterion values for a complete query.** Its trace holds S6 summaries and attributions only. `--json` gives the full S6 trace, which includes the earlier S6 steps.
- **Needs, obligations, acquisition and conflict resolution.** None are run here. Program-level Need materiality isn't implemented.
- **Some S1 history causes.** The S1 fork-fallback limitation (EA-083/EA-092) still applies, so these causes are for inspection only.

**Language limits:**
- A program has one applicability condition, `explicit-assertion` version `0` evidence rules, conditions with `and`, `or` and `not`, findings, and `education` recommendations.
- There is one fictional record model, `demo-model/DemoAssessment@0.1`, and one correction-authority rule.
- There is no clock or recency, and no other policy.

## First care-plan trial

The [GERD progressive-dysphagia trial](gerd/README.md) pairs the source-faithful clinical preview (unresolved meaning stays as holes) with a separate synthetic assessment exercise, nine scenarios and two controlled rule changes.
