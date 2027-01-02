## Quick start

**Needs:** Node and npm, plus network access to the npm registry for `npm ci`. Nothing else: no database, Docker stack, Epic connection, Prism service or credentials. The package depends only on `canonicalize@2.1.0` at runtime, and `src/` imports nothing outside Node built-ins and that library.

**Versions.** The package declares no `engines` field.
- **Verified on 2026-12-14:** Node 20.20.0 (npm 10.8.2), Node 22.24.0 (npm 10.9.9) and Node 24.24.0 (npm 11.21.3). Every command below gave the same results on all three, from a clean clone.
- **CI:** [PPL CI](../../../../.github/workflows/ppl-ci.yml) tests Node 22 and 24.
- **Recommended for local work:** Node 24. It matches CI's validator and audit jobs, and the canonicalization cross-check needs Node ≥ 22 ([Testing and CI](testing-and-ci.md#testing-and-ci)).
- Node 18 has not been verified.

**Run everything below from `libs/pathway-language`** (from the repository root: `cd libs/pathway-language`).

| Step | Command | What to expect |
|---|---|---|
| Install | `npm ci` | Installs the locked dependencies (about 281 packages, all but one development-only) |
| Typecheck | `npm run typecheck` | `tsc --noEmit`, no output, exit 0 |
| Build | `npm run build` | Compiles `src/` to `dist/` (gitignored), exit 0. Needed only for code that `require`s `dist/` directly; `try:ppl` builds by itself |
| Test | `npm test` | The complete Jest suite, exit 0. At base `6d46757`: 43 suites, 1,795 tests, about 10 s. Counts grow as tests are added |

**Evaluate a complete program from raw records.** `try:ppl` rebuilds the package (about 2 s) and then runs it, so the output is never stale. `-s` hides npm's banner.

```bash
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/established.pplcase
```

The program is text and the scenario is a case; a JSON scenario is no longer read (card P5.8).

Expected (exit 0), excerpt:

```text
Compile:  Compiled, 0 diagnostics
Authoring: complete (no holes)

Findings
  f.demo  True: the Finding is established by this scenario
    supporting: s1/r1@1

Queries
  q.demo  Known(true)  supporting: s1/r1@1

Records, for each evidence item (every record sent is listed once)
  q.demo
    used: s1/r1@1
```

Swap the scenario to see the other outcomes. Each one exits 0, because an Unknown result is a valid evaluation, not an error.

| Scenario | `f.demo` | Why |
|---|---|---|
| `try/scenarios/refuted.pplcase` | `False` | One current Denied record: an explicit refutation |
| `try/scenarios/missing.pplcase` | `Unknown(Missing)` | No record. Complete coverage still does not turn absence into False |
| `try/scenarios/conflicting.pplcase` | `Unknown(Conflicting)` | Affirmed in `s1`, Denied in `s2`, both admissible. Both are listed as candidates |

**Preview an incomplete program.** `schematic-preview.ppl` adds a second evidence rule, `q.alt`, whose `established when` is the undecided item `H-ALT-EST`. A case names its program, so the refuted patient has its own case for this program.

```bash
npm run -s try:ppl -- --program try/programs/schematic-preview.ppl --scenario try/scenarios/preview-refuted.pplcase --preview
```

The result is exit 0: `f.demo False` (it does not read `q.alt`) and `f.both Marker[H-ALT-EST]`. For `q.alt`, stages S1–S5 ran but no S6 result was produced. **The same command without `--preview` exits 1, and this is intentional.** Compilation is refused with `UNDECIDED_ITEM` and nothing runs.

**Get structured output.** Add `--json` to any `try:ppl` command. The result is one JSON object with `runner`, `program`, `scenario`, `mode`, `compile` and `execution`. For example, `execution.outputs["f.demo"]` is `{"status":{"value":"True"},"supportingEvidenceIds":[{"revision":{"source":"s1","localId":"r1","revision":"1"}}]}`.

**Runner exit codes:**
- **0:** evaluated, including Unknown results and previews with markers.
- **1:** the compiler refused the program.
- **2:** usage or file error, a scenario that is no `.pplcase` file, a case file with an error, or a case of another program.
- **3:** the engine rejected the runtime input (a configuration error, never patient uncertainty). One case is known to reach it: a case that states when the episode started, which no stage reads yet. A number that 64 bits do not hold is evaluated as a malformed statement (card P4.6). The exit is tested with that case and with a stubbed engine refusal.
- **70:** internal defect.

[try/README.md](../../try/README.md) has the scenario format, every option and guided exercises.

**Use it from code** (after `npm run build`, from `libs/pathway-language`). This calls the same functions the runner uses:

```js
const fs = require('node:fs');
const ppl = require('./dist');

const program = 'try/programs/schematic.ppl';
const compiled = ppl.compileText(fs.readFileSync(program, 'utf8'), program);
if (compiled.outcome !== 'Compiled') throw new Error(JSON.stringify(compiled.diagnostics));

// The case reader is not yet part of the public API, so this names its built files.
const { parseCases } = require('./dist/case/parse');
const { runPatient } = require('./dist/case/run');
const file = 'try/scenarios/established.pplcase';
const { expects, ...patient } = parseCases(fs.readFileSync(file, 'utf8'), file).tree.cases[0];
const result = runPatient(patient, compiled.package);
console.log(JSON.stringify(result.outputs['f.demo'])); // same value as the --json example above
```

