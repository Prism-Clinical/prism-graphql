# P0.5: comparison with official CQL

**Result when the slice was written: `check.mjs` exited 1, with 22 of 23 checks passing. The one failure was a finding about the spec.**

**Update, 2026-12-27:** the owner decided that PPL refuses a `define` that names evidence without `.value`, with `TYPE_MISMATCH` (spec R-CQL-3). The check now records that official CQL accepts it, as a known difference. `check.mjs` exits 0 with 23 of 23.

To run: `npm ci` then `npm run check`, both in `trial/cql/`. Versions: `@cqframework/cql` 5.9.0 (compiler), `cql-execution` 3.3.2 (engine). `system-modelinfo.xml` is an unchanged copy from `cqframework/clinical_quality_language` (Apache 2.0), commit `c2b72cf8`, SHA-256 `358032d7…2ae7d6a`.

## The failure: CQL accepts evidence without `.value`

| Text | Official compiler |
|---|---|
| `define "X": "Reported GERD"` | **Accepted, no error or warning.** `X` is then a tuple, not a Boolean |
| `define "X": not "Reported GERD"` | Error: no `Not` for a tuple |
| `define "X": "Reported GERD" and "Alarm symptom".value` | Error: no `And` for a tuple |
| `define "X": "Reported GERD" or "Alarm symptom".value` | Error: no `Or` for a tuple |

A CQL `define` may have any type. A PPL `define` must be a condition. Nothing in the spec says so, and R-CQL-3 reads as if CQL enforced it.

**Proposed spec change:** add to R-CQL-3: "A `define` must be Boolean. CQL allows other types, so PPL checks this itself and reports `TYPE_MISMATCH`." This rejects some valid CQL and changes no meaning, so it fits R-CQL-2. Today's compiler already has the check (`decisionField` in `src/compile/compile.ts`). P1.5 or P2.4 must keep it, and P2.11 must not expect CQL to report it.

## What passed

- Both `define` statements in the spec example compile with no errors.
- `and` and `or` on all pairs of true, false and unknown, in both orders, and `not` on all three: the results the spec states.
- For all 27 combinations, `not A and B` equals `(not A) and B`, and `A or B and C` equals `A or (B and C)`. The script also checks that the other grouping gives a different result somewhere, so these two checks can fail.

Unknown was given as evidence whose `value` is null. This compares official CQL with the spec, not with PPL's engine, which has no `or` or `not` yet (P2.3).

## Question 1: can `@cqframework/cql/engine` run a library without JSON?

**Yes.** Tried in a separate script that is not committed. Both ways gave the expected `and`, `or` and `not` results for all 9 pairs. The package carries its own JSON library, so Node's coverage report was used to check it: neither way ran any JSON building or reading function, while `toJson()`, run as a control, did.

1. **From source text.** Register `createLibrarySourceProvider` on the `LibraryManager`, then `new CqlEngine(new Environment(libraryManager)).evaluate(…)`. The engine compiles the text itself. This is the simpler way.
2. **From a compiled library.** Put `translator.translatedLibrary` in `libraryManager.compiledLibraries` under its identifier. This failed with "Could not resolve expression reference" when the definitions were not in name order, and worked when they were. Avoid it.

Parameters are `Tuple` and `Boolean` objects from the engine, not plain JavaScript values. `cql-execution` does need JSON, and `check.mjs` uses it. P2.11 could use the first way and drop both `cql-execution` and JSON. The package is in beta.

## Question 2: do the copied rules differ from published CQL 1.5.3?

**One word differs.** The published grammar was found at `https://cql.hl7.org/N1A/cql/cql.g4`, and is byte for byte the file at tag `v1.5.3` in `HL7/cql` (SHA-256 `e99dd845…b18e12`). `https://cql.hl7.org/` itself now serves version 2.0.

A script compared all 31 rules marked as copied, ignoring comments and labels:

- 30 are the same in the pinned grammar and in 1.5.3. The 10 reduced ones were compared in their full CQL form.
- `keywordIdentifier` has one extra word in the pinned grammar: `timezone`, marked there as "1.3 compatibility level only". So PPL rejects `define timezone: true`, which 1.5.3 allows. The official compiler rejects it too. PPL is only stricter here, so nothing needs to change.
- `fhirpath.g4` is identical in both.
- The other differences are in rules PPL does not copy: `using … called`, the `fluent` modifier, `externalConstant`, and `timezone` in four more lists.

## Points for the spec and the plan

1. Say that a `define` must be Boolean (above).
2. R-LANG-12 says "CQL keywords" without naming a version. The pinned list has one more than 1.5.3. Version 2.0 adds 13, including `label`, `identifier`, `key`, `path` and `type`. Name the pinned list.
3. Section 6 should link to the `N1A` address, because the main address is no longer 1.5.3.
4. The official compiler accepts `"A".value = true`. The section 6.2 ledger rejects it, so PPL's own check must do so.
5. R-UND-4 holds: the official compiler rejects `undecided "Q"`, alone and after `and`.
